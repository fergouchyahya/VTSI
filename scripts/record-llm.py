"""Enregistre exclusivement la réponse d'une véritable inférence locale."""

import json
import urllib.request
from pathlib import Path


def post(path, payload):
    request = urllib.request.Request(
        "http://127.0.0.1:8000" + path,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=85) as response:
        return json.load(response)


post("/api/prepare", {"act": 2})
result = post("/api/run", {"method": "ai"})
if result.get("provenance", {}).get("raw_response", {}).get("done"):
    path = (
        Path(__file__).resolve().parents[1] / "demo/backend/fixtures/recorded-llm.json"
    )
    path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print("Capture réelle enregistrée :", path)
print(
    json.dumps(
        {k: v for k, v in result.items() if k != "provenance"},
        ensure_ascii=False,
        indent=2,
    )
)
if not result.get("schema_valid"):
    raise SystemExit(1)
