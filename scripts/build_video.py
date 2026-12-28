import argparse
import asyncio
import json
import os
import subprocess
import sys

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

import progress
from generate_audio import process_project
from tracker import normalize_project_path

def main():
    parser = argparse.ArgumentParser(description="AI Video Creator pipeline")
    parser.add_argument("--input", "-i", required=True, help="Path to project JSON definition")
    parser.add_argument("--format", "-f", choices=["Shorts", "Landscape"], default="Shorts", help="Video composition format")
    parser.add_argument("--render", "-r", action="store_true", help="Render full MP4 video")
    parser.add_argument("--concurrency", "-c", default="50%", help="Remotion render concurrency")
    parser.add_argument("--preview", "-p", action="store_true", help="Open Remotion Studio preview")
    parser.add_argument("--out", "-o", default=None, help="Output MP4 file path")
    parser.add_argument("--upload", "-u", action="store_true", help="Upload rendered video to YouTube")
    parser.add_argument("--privacy", choices=["private", "unlisted", "public"], default="private", help="YouTube privacy status (default: private)")
    args = parser.parse_args()

    input_file = os.path.abspath(args.input)
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    target_project_file = os.path.join(root_dir, "src", "defaultProject.json")

    print("=" * 60)
    print(f"🎬 Processing Educational Video: {os.path.basename(input_file)}")
    print(f"📐 Format: {args.format}")
    print("=" * 60)

    will_render = args.render or args.upload
    with open(input_file, "r", encoding="utf-8") as f:
        title = json.load(f).get("title", os.path.basename(input_file))
    stages = ["voice"] + (["render"] if will_render else []) + (["upload"] if args.upload else [])
    progress.start(normalize_project_path(input_file), title, stages)
    try:
        run_pipeline(args, input_file, root_dir, target_project_file, will_render)
    except BaseException as e:
        progress.fail(str(e) or type(e).__name__)
        raise

def run_pipeline(args, input_file, root_dir, target_project_file, will_render):
    # 1. Generate Voiceover Audio & Word Timestamps
    print("\n🔊 Step 1: Synthesizing voiceover and calculating timestamps...")
    asyncio.run(process_project(input_file, target_project_file))

    # 2. Render or Preview
    out_path = args.out or os.path.join(root_dir, "out", f"{os.path.splitext(os.path.basename(input_file))[0]}_{args.format.lower()}.mp4")
    if will_render:
        print(f"\n🎥 Step 2: Rendering MP4 ({args.format}) to {out_path}...")
        progress.render_video(args.format, out_path, args.concurrency)
        print(f"\n🎉 Video rendered successfully: {out_path}")

        # 3. Optional Upload
        if args.upload:
            print("\n🚀 Step 3: Triggering YouTube Upload...")
            progress.update("upload", "Uploading")
            # Run uploader CLI
            up_cmd = [
                sys.executable,
                os.path.join(root_dir, "scripts", "youtube_uploader.py"),
                "--video", out_path,
                "--project", input_file,
                "--privacy", args.privacy,
            ]
            if args.format == "Shorts":
                up_cmd.append("--short")
            subprocess.run(up_cmd, check=True)
        progress.finish(normalize_project_path(out_path))

    elif args.preview:
        progress.finish()
        print("\n🌐 Launching Remotion Studio for live playback...")
        subprocess.run(["npm", "run", "dev"], cwd=root_dir, shell=True)
    else:
        progress.finish()
        print("\n✅ Project prepared in src/defaultProject.json! Ready to preview or render.")

if __name__ == "__main__":
    main()
