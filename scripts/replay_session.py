"""
Replay a folder of photos through a running server the same way the app does.

Example:
    python scripts/replay_session.py path/to/photos --folder MyRoot/subfolder --name mydoc
"""
import argparse
import re
import sys
import uuid
from pathlib import Path

import requests


def natural_key(path):
    return [int(part) if part.isdigit() else part.lower() for part in re.split(r"(\d+)", path.name)]


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("photo_dir", type=Path)
    parser.add_argument("--server", default="http://localhost:5000")
    parser.add_argument("--folder", required=True, help='Destination as the app sends it, starting with the root folder name, e.g. "DocumentHarborTestRoot/replays"')
    parser.add_argument("--name", required=True, help="Session/document name")
    parser.add_argument("--method", default="MERGE_PDFS", choices=["LEAVE_AS_IMAGES", "CREATE_PDFS", "MERGE_PDFS"])
    args = parser.parse_args()

    photos = sorted((p for p in args.photo_dir.iterdir() if p.suffix.lower() in (".jpg", ".jpeg")), key=natural_key)
    if not photos:
        sys.exit(f"No .jpg photos found in {args.photo_dir}")

    unique_id = uuid.uuid4().hex
    for index, photo in enumerate(photos, start=1):
        photo_name = f"{args.folder}/{args.name}_{index}.jpg"
        response = requests.post(
            f"{args.server}/uploadImage",
            data={"photoName": photo_name, "uniqueId": unique_id},
            files={"file": ("photo.jpg", photo.read_bytes(), "image/*")},
        )
        response.raise_for_status()
        print(f"uploaded {photo.name} -> {photo_name}")

    response = requests.post(
        f"{args.server}/sendEndSignal",
        json={"identifier": f"{args.folder}/{args.name}", "uniqueId": unique_id, "processingMethod": args.method},
    )
    response.raise_for_status()
    print(f"end signal sent ({args.method}), session id {unique_id}")


if __name__ == "__main__":
    main()
