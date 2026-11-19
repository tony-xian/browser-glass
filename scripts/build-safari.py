#!/usr/bin/env python3
"""Build a Safari extension containing Browser Glass's redirect rules only."""

import json
from pathlib import Path
import shutil


ROOT = Path(__file__).resolve().parents[1]


def build(output=None):
    output = Path(output) if output is not None else ROOT / "build" / "safari"
    source = json.loads((ROOT / "manifest.json").read_text())
    manifest = {
        "manifest_version": 3,
        "name": "Browser Glass Redirect",
        "version": source["version"],
        "description": "Redirect the YouTube homepage to HackerTube while preserving video and other YouTube links.",
        "permissions": ["declarativeNetRequestWithHostAccess"],
        "host_permissions": source["host_permissions"],
        "declarative_net_request": source["declarative_net_request"],
        "icons": source["icons"],
    }
    output.mkdir(parents=True, exist_ok=True)
    for resource in manifest["declarative_net_request"]["rule_resources"]:
        destination = output / resource["path"]
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / resource["path"], destination)
    for icon in set(manifest["icons"].values()):
        destination = output / icon
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / icon, destination)
    (output / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    return output


if __name__ == "__main__":
    print(build())
