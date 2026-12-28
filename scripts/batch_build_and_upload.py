import asyncio
import json
import os
import subprocess
import sys

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET_PROJECT_FILE = os.path.join(ROOT_DIR, "src", "defaultProject.json")

import progress
from generate_audio import process_project
from tracker import load_all_records, normalize_project_path, record_video

# Ordered list of all 16 new projects
BATCH_PROJECTS = [
    "projects/cpu_cache_l1_l2_l3.json",
    "projects/two_phase_commit_distributed.json",
    "projects/why_multiplayer_games_use_udp.json",
    "projects/how_dns_works_root_servers.json",
    "projects/why_git_stores_snapshots_not_diffs.json",
    "projects/gpu_vs_cpu_matrix_math.json",
    "projects/why_kubernetes_uses_etcd.json",
    "projects/rope_rotary_position_embeddings.json",
    "projects/nodejs_event_loop_epoll.json",
    "projects/cap_theorem_explained.json",
    "projects/virtual_memory_paging_mmu.json",
    "projects/llm_tokenization_bpe.json",
    "projects/database_sharding_patterns.json",
    "projects/tls13_zero_rtt_handshake.json",
    "projects/uber_microservices_to_doma.json",
    "projects/how_bittorrent_works.json",
]

def is_already_uploaded(project_rel_path: str) -> bool:
    records = load_all_records()
    norm_p = normalize_project_path(project_rel_path).lower()
    for r in records:
        r_proj = r.get("Project File", "").lower()
        if r_proj == norm_p and "uploaded" in r.get("Status", "").lower() and r.get("Video ID"):
            return True
    return False

def process_single_video(project_rel_path: str, upload: bool = True, privacy: str = "public"):
    input_file = os.path.join(ROOT_DIR, project_rel_path)
    base_name = os.path.splitext(os.path.basename(input_file))[0]
    out_path = os.path.join(ROOT_DIR, "out", f"{base_name}_shorts.mp4")

    print("\n" + "=" * 70)
    print(f"🎬 Processing: {project_rel_path}")
    print("=" * 70)

    # Check if already uploaded
    if upload and is_already_uploaded(project_rel_path):
        print(f"⏭️ Skipping {project_rel_path} — already uploaded to YouTube!")
        return True

    with open(input_file, "r", encoding="utf-8") as f:
        title = json.load(f).get("title", base_name)
    progress.start(project_rel_path, title, ["voice", "render"] + (["upload"] if upload else []))

    # 1. Voiceover Synthesis & Timestamps
    print("\n🔊 Step 1: Synthesizing voiceover with Kokoro-82M TTS...")
    asyncio.run(process_project(input_file, TARGET_PROJECT_FILE))

    # 2. Render MP4
    if not os.path.exists(out_path):
        print(f"\n🎥 Step 2: Rendering Shorts MP4 to {out_path}...")
        try:
            progress.render_video("Shorts", out_path)
        except subprocess.CalledProcessError as e:
            progress.fail(e)
            print(f"❌ Remotion render failed for {input_file}")
            return False
        print(f"🎉 Video rendered successfully: {out_path}")
    else:
        print(f"✅ Rendered video already exists: {out_path}")

    # 3. Upload to YouTube
    if upload:
        print("\n🚀 Step 3: Uploading video to YouTube...")
        progress.update("upload", "Uploading")
        up_cmd = [
            sys.executable,
            os.path.join(ROOT_DIR, "scripts", "youtube_uploader.py"),
            "--video", out_path,
            "--project", input_file,
            "--short",
            "--privacy", privacy,
        ]
        res = subprocess.run(up_cmd)
        if res.returncode != 0:
            progress.fail("Upload failed or quota exceeded")
            print(f"⚠️ Upload failed or quota exceeded for {project_rel_path}. Saved locally at {out_path}.")
            # Mark in tracker as Rendered (Ready to Upload)
            try:
                record_video(
                    topic=base_name.replace("_", " ").title(),
                    project_file=project_rel_path,
                    video_format="Shorts",
                    status="Rendered (Ready to Upload)",
                )
            except Exception:
                pass
            return False

    progress.finish(os.path.relpath(out_path, ROOT_DIR).replace("\\", "/"))
    return True

def main():
    print("=" * 70)
    print("🚀 BATCH VIDEO CREATOR & UPLOADER (16 VIDEOS)")
    print("=" * 70)

    success_count = 0
    quota_reached = False

    for idx, proj in enumerate(BATCH_PROJECTS, 1):
        print(f"\n[Video {idx}/{len(BATCH_PROJECTS)}]")
        should_upload = not quota_reached

        ok = process_single_video(proj, upload=should_upload, privacy="public")
        if ok:
            success_count += 1
        elif should_upload:
            # Check if upload failure was quota-related
            print("⚠️ Upload was unsuccessful. Switching subsequent videos to render-only mode to prevent quota errors.")
            quota_reached = True
            # Re-attempt in render-only mode if not rendered
            base_name = os.path.splitext(os.path.basename(proj))[0]
            out_path = os.path.join(ROOT_DIR, "out", f"{base_name}_shorts.mp4")
            if os.path.exists(out_path):
                success_count += 1

    print("\n" + "=" * 70)
    print(f"🏁 Batch Processing Complete! {success_count}/{len(BATCH_PROJECTS)} videos processed.")
    print("=" * 70)

if __name__ == "__main__":
    main()
