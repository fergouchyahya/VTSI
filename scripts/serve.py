"""Serveur unique : interface, cible, API et présentation hors ligne."""

import argparse
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
import uvicorn

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "demo/backend"))
load_dotenv(ROOT / ".env")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="NEON ARCHIVE : laboratoire sur boucle locale"
    )
    parser.add_argument(
        "--demo-mode",
        action="store_true",
        help="Confirmer le mode laboratoire synthétique",
    )
    parser.add_argument(
        "--port", type=int, default=int(os.getenv("BEBOP_PORT", "8000"))
    )
    args = parser.parse_args()
    os.environ["BEBOP_PORT"] = str(args.port)
    print(
        f"NEON/OS · http://127.0.0.1:{args.port}/control · CTRL+C pour arrêter le serveur unique.",
        flush=True,
    )
    uvicorn.run("app.main:app", host="127.0.0.1", port=args.port, log_level="warning")
