"""Préparation hors scène : vraie inférence, délai long, aucun substitut heuristique."""

import asyncio
import json
import os
import sys
import time
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "demo/backend"))


async def main():
    # Configurer le délai avant que l’extracteur importe ses paramètres.
    load_dotenv(ROOT / ".env")
    os.environ["OLLAMA_TIMEOUT"] = "240"
    from app.archive import RECORDS, render_archive
    from app.main import evaluate
    from scraper.ai_extractor import extract

    start = time.perf_counter()
    parsed, provenance = await extract(render_archive("v2"))
    result = dict(
        method="ai",
        mode="direct",
        layout="v2",
        synthetic=True,
        schema_valid=True,
        duration_ms=round((time.perf_counter() - start) * 1000),
        provenance=provenance,
        **evaluate(parsed, RECORDS),
    )
    destination = ROOT / "demo/backend/fixtures/recorded-llm.json"
    destination.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(
        json.dumps(
            {k: v for k, v in result.items() if k != "provenance"},
            ensure_ascii=False,
            indent=2,
        )
    )


asyncio.run(main())
