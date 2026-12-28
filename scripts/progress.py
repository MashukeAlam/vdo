"""Build progress shared between the pipeline (writer) and scripts/dashboard.py (reader)."""
import json
import os
import re
import subprocess
import time

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROGRESS_PATH = os.path.join(ROOT_DIR, "out", "progress.json")

_state = {}

def start(project: str, title: str, stages: list):
    """Begin tracking a build that will pass through `stages`, e.g. ["voice", "render"]."""
    _state.clear()
    _state.update(project=project, title=title, stages=stages, startedAt=time.time())
    update(stages[0])

def update(stage: str, detail: str = "", current: int = 0, total: int = 0, **extra):
    if not _state:
        return  # caller is not running under a tracked build
    if stage != _state.get("stage"):
        _state["stageStartedAt"] = time.time()
    _state.update(stage=stage, detail=detail, current=current, total=total, updatedAt=time.time(), **extra)
    # Reporting must never break a build, e.g. if the reader has the file open.
    try:
        os.makedirs(os.path.dirname(PROGRESS_PATH), exist_ok=True)
        tmp = PROGRESS_PATH + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(_state, f)
        os.replace(tmp, PROGRESS_PATH)
    except OSError:
        pass

def finish(detail: str = ""):
    update("done", detail)

def fail(error):
    update("failed", str(error), failedStage=_state.get("stage"))

def render_video(composition: str, out_path: str, concurrency: str = "50%"):
    """Run the Remotion render, echoing its output and publishing frame counts."""
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    update("render", "Bundling")
    cmd = ["npx", "remotion", "render", composition, os.path.abspath(out_path), f"--concurrency={concurrency}"]
    with subprocess.Popen(
        cmd, cwd=ROOT_DIR, shell=os.name == "nt", stdin=subprocess.DEVNULL,
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace",
    ) as proc:
        for line in proc.stdout:
            print(line, end="", flush=True)
            m = re.search(r"(Rendered|Encoded) (\d+)/(\d+)", line)
            if m:
                label = "Rendering frames" if m[1] == "Rendered" else "Encoding video"
                update("render", label, int(m[2]), int(m[3]))
    if proc.returncode != 0:
        raise subprocess.CalledProcessError(proc.returncode, cmd)
