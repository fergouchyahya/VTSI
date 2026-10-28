"""Supprime uniquement les artefacts générés connus, jamais les fixtures ou sources."""

from pathlib import Path
import shutil

root = Path(__file__).resolve().parents[1]
for relative in ("demo/frontend/dist", "output"):
    path = root / relative
    if path.exists():
        shutil.rmtree(path)
for name in (
    "presentation.pdf",
    "demo-backup.mp4",
    "demo-backup.webm",
    "demo-recording.json",
):
    (root / "exports" / name).unlink(missing_ok=True)
print(
    "Artefacts générés supprimés. Sources, notes, recherche et capture IA conservées."
)
