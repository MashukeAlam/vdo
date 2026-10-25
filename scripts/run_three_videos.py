import os
import sys

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

from batch_build_and_upload import process_single_video

NEW_VIDEOS = [
    "projects/xz_utils_backdoor_cve2024.json",
    "projects/figma_multiplayer_webassembly.json",
    "projects/llm_training_silent_data_corruption.json",
]

def main():
    print("=" * 70)
    print("🚀 PROCESSING & PUBLISHING 3 NEW VIRAL SHORTS")
    print("=" * 70)

    for idx, proj in enumerate(NEW_VIDEOS, 1):
        print(f"\n[Video {idx}/{len(NEW_VIDEOS)}] {proj}")
        success = process_single_video(proj, upload=True, privacy="public")
        if not success:
            print(f"⚠️ Warning: Video {proj} failed during render/upload.")

    print("\n" + "=" * 70)
    print("🏁 Batch Processing Finished!")
    print("=" * 70)

if __name__ == "__main__":
    main()
