"""Local page showing where the current video build is. Run: python scripts/dashboard.py"""
import argparse
import json
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from progress import PROGRESS_PATH

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Video build</title>
<style>
  :root { color-scheme: dark; --line: #2a3140; --muted: #9aa4b5; --accent: #fde047; }
  body { margin: 0; background: #0d1017; color: #f4f6fa; font: 16px/1.5 system-ui, sans-serif; }
  main { max-width: 640px; margin: 0 auto; padding: 56px 24px; }
  h1 { font-size: 30px; line-height: 1.2; margin: 0 0 6px; text-wrap: balance; }
  .muted { color: var(--muted); overflow-wrap: anywhere; }
  #status { font-weight: 600; margin: 0 0 20px; }
  #status.bad { color: #ff8a8a; } #status.good { color: #7ee2a0; }
  ol { list-style: none; margin: 36px 0 0; padding: 0; }
  li { padding: 18px 0; border-top: 1px solid var(--line); }
  li .row { display: flex; justify-content: space-between; gap: 16px; }
  li b { font-weight: 600; } li.todo b { color: var(--muted); font-weight: 400; }
  progress { width: 100%; height: 10px; margin-top: 12px; accent-color: var(--accent); }
  .num { font-variant-numeric: tabular-nums; }
</style>
</head>
<body>
<main>
  <p id="status" role="status">Connecting</p>
  <h1 id="title"></h1>
  <div id="project" class="muted"></div>
  <ol id="stages"></ol>
</main>
<script>
const NAMES = { voice: 'Voiceover', render: 'Render', upload: 'YouTube upload' };
const STALL_SECONDS = 120;
const $ = (id) => document.getElementById(id);
const time = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

function setStatus(text, cls = '') {
  if ($('status').textContent !== text) $('status').textContent = text;
  $('status').className = cls;
}

function draw(s) {
  if (!s.stage) {
    setStatus('No build has run yet');
    return;
  }
  const done = s.stage === 'done', failed = s.stage === 'failed';
  const quiet = s.now - s.updatedAt;
  if (done) setStatus('Finished in ' + time(s.updatedAt - s.startedAt), 'good');
  else if (failed) setStatus('Failed: ' + s.detail, 'bad');
  else if (quiet > STALL_SECONDS) setStatus('No progress for ' + time(quiet) + '. The build may have stopped.', 'bad');
  else setStatus('Building');

  $('title').textContent = s.title;
  $('project').textContent = done && s.detail ? s.detail : s.project;

  const at = done ? s.stages.length : s.stages.indexOf(failed ? s.failedStage : s.stage);
  $('stages').replaceChildren(...s.stages.map((name, i) => {
    const li = document.createElement('li'), row = document.createElement('div');
    const label = document.createElement('b'), info = document.createElement('span');
    row.className = 'row'; info.className = 'muted num';
    label.textContent = NAMES[name] || name;
    info.textContent = i < at ? 'Done' : i > at ? 'Waiting' : failed ? 'Failed' : s.detail;
    if (i > at) li.className = 'todo';
    row.append(label, info); li.append(row);
    if (i === at && !failed) {
      const bar = document.createElement('progress');
      bar.setAttribute('aria-label', label.textContent);
      if (s.total) {
        bar.max = s.total; bar.value = s.current;
        const pct = Math.floor(100 * s.current / s.total);
        info.textContent = `${s.detail} ${s.current}/${s.total} (${pct}%)`;
      }
      li.append(bar);
    }
    return li;
  }));
}

async function poll() {
  try {
    draw(await (await fetch('/api/progress')).json());
  } catch {
    setStatus('Dashboard server is not running', 'bad');
  }
  setTimeout(poll, 1000);
}
poll();
</script>
</body>
</html>
"""

def read_progress() -> dict:
    try:
        with open(PROGRESS_PATH, "r", encoding="utf-8") as f:
            state = json.load(f)
    except FileNotFoundError:
        state = {}
    return {**state, "now": time.time()}

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/":
            self.reply("text/html; charset=utf-8", PAGE)
        elif self.path == "/api/progress":
            self.reply("application/json", json.dumps(read_progress()))
        else:
            self.send_error(404)

    def reply(self, content_type: str, text: str):
        body = text.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass  # one request per second would flood the terminal

def main():
    parser = argparse.ArgumentParser(description="Show live video build progress in the browser")
    parser.add_argument("--port", type=int, default=4747)
    args = parser.parse_args()
    server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    print(f"Dashboard: http://localhost:{args.port}  (Ctrl+C to stop)", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        sys.exit(0)

if __name__ == "__main__":
    main()
