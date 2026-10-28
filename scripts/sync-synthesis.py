"""Conversion du sous-ensemble Markdown utilisé ici, sans dépendance externe."""

import argparse
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
text = (root / "synthesis/synthesis.md").read_text()
text = re.sub(r"^### (.+)$", r"=== \1 ===", text, flags=re.M)
text = re.sub(r"^## (.+)$", r"== \1 ==", text, flags=re.M)
text = re.sub(r"^# (.+)$", r"= \1 =", text, flags=re.M)
text = re.sub(r"\*\*(.+?)\*\*", r"'''\1'''", text)
text = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r"[\2 \1]", text)
text = re.sub(r"^- ", r"* ", text, flags=re.M)
path = root / "synthesis/synthesis.mediawiki"
parser = argparse.ArgumentParser()
parser.add_argument("--check", action="store_true")
args = parser.parse_args()
if args.check:
    if path.read_text() != text:
        raise SystemExit("Synthèses désynchronisées : lancer make synthesis")
    print("Markdown / MediaWiki synchronisés.")
else:
    path.write_text(text)
    print("MediaWiki généré depuis le Markdown, titres/listes/liens convertis.")
