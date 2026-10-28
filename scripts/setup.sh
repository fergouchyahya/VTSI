#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci
if command -v uv >/dev/null 2>&1; then
  uv sync --project demo/backend --locked
else
  python3 -m venv demo/backend/.venv
  demo/backend/.venv/bin/python -m pip install --require-hashes -r demo/backend/requirements.lock
fi
if ! node --input-type=module -e 'import {browser} from "./scripts/browser.mjs"; const b=await browser(); await b.close()'; then
  npx playwright install chromium
fi
npm run build
printf '%s\n' 'Installation terminée. make demo puis http://127.0.0.1:8000/control'
