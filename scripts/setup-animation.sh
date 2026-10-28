#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if command -v uv >/dev/null 2>&1; then
  uv venv --allow-existing output/animation-venv
  uv pip install --python output/animation-venv/bin/python -r video/requirements.txt
else
  python3 -m venv output/animation-venv
  output/animation-venv/bin/python -m pip install -r video/requirements.txt
fi
output/animation-venv/bin/python scripts/narrate-animation.py --download-voice
