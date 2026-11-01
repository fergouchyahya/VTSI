"""Contrôles livrables : contenu, provenance, synchronisation et PDF réel."""

import csv
import hashlib
import json
import re
import os
from pathlib import Path
from bs4 import BeautifulSoup
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
required = [
    "README.md",
    "Makefile",
    ".env.example",
    "package-lock.json",
    "assets/LICENSES.md",
    "research/source-registry.csv",
    "research/claims.md",
    "research/state-of-the-art.md",
    "research/comparison.md",
    "research/ethics-legal.md",
    "research/annotated-bibliography.md",
    "research/references.bib",
    "presentation/index.html",
    "presentation/theme.css",
    "presentation/scripts.html",
    "notes/yahya.md",
    "notes/matthieu.md",
    "notes/technical-deep-dive.md",
    "notes/qa-prep.md",
    "notes/rehearsal.md",
    "demo/README.md",
    "demo/scenario-script.md",
    "demo/backup-rehearsal.md",
    "demo/backend/uv.lock",
    "demo/backend/requirements.lock",
    "synthesis/synthesis.md",
    "synthesis/synthesis.mediawiki",
    "exports/presentation.pdf",
    "exports/verification.md",
]
for relative in required:
    assert (ROOT / relative).is_file(), f"Livrable absent : {relative}"
registry = list(csv.DictReader((ROOT / "research/source-registry.csv").open()))
ids = {s["id"] for s in registry}
assert len(ids) >= 15
for s in registry:
    assert s["URL"].startswith("https://") and s["accessed-date"] == "2026-10-28"
    assert all(
        s.get(k)
        for k in ["title", "author", "publisher", "what-it-supports", "quality-note"]
    )
html = BeautifulSoup((ROOT / "presentation/index.html").read_text(), "html.parser")
sections = html.select(".slides>section")
contents = html.select('section[data-kind="content"]')
assert len(contents) == 14 and len(sections) == 17
assert sum(int(s["data-seconds"]) for s in contents) == 1200
assert "02 NOVEMBRE 2026" in html.select_one(".title-meta").get_text()
trace = html.select_one('section[data-number="2"] .crawl-trace')
assert trace and len(trace.select("[data-record-id]")) == 2
assert len(list((ROOT / "presentation/assets/diagrams").glob("*.svg"))) >= 3
for slide in contents:
    assert slide.select_one("aside.notes").get_text(strip=True)
    cited = set(slide["data-sources"].split(","))
    assert cited <= ids
    assert all(
        source in slide.select_one(".slide-footer").get_text() for source in cited
    )
    assert slide.get("data-speaker")
    for node in slide.select(".slide-inner img"):
        assert node.get("alt")
# Les ressources de rendu doivent être locales, les liens de recherche restent des liens cliquables.
for node in html.select("script[src],link[href],img[src]"):
    url = node.get("src") or node.get("href")
    assert not url.startswith(("https://", "http://")), f"Asset distant : {url}"
    if url.startswith("/vendor/reveal/"):
        target = ROOT / "node_modules/reveal.js" / url.removeprefix("/vendor/reveal/")
    elif url.startswith("/assets/"):
        target = ROOT / url.lstrip("/")
    else:
        target = ROOT / "presentation" / url
    assert target.exists(), f"Lien local cassé : {url}"
# Les 14 contenus ont des scripts complets et une explication dédiée.
scripts = json.loads((ROOT / "presentation/src/scripts.json").read_text())
assert len(scripts) == 14


def words(text):
    return len(re.findall(r"\b[\wÀ-ÿ]+(?:[’'-][\wÀ-ÿ]+)*\b", text))


manifest = json.loads((ROOT / "presentation/src/manifest.json").read_text())
assert manifest == [
    {key: s[key] for key in ["number", "title", "seconds", "speaker", "sources"]}
    for s in scripts
]
assert [int(s["data-number"]) for s in contents] == list(range(1, 15))
assert all(
    s["title"] == c.get("aria-label").split(". ", 1)[1]
    and str(s["seconds"]) == c["data-seconds"]
    and s["speaker"] == c["data-speaker"]
    for s, c in zip(scripts, contents)
)
script_words = sum(words(s["script"]) for s in scripts)
assert script_words >= 2200, f"Scripts trop courts : {script_words}"
for s in scripts:
    assert s["technical"] and s["question"] and words(s["script"]) >= 100
synthesis = (ROOT / "synthesis/synthesis.md").read_text()
body = synthesis.split("## Synthèse")[1].split("## Références")[0]
body = re.sub(r"^### .*", "", body, flags=re.M)
body_words = words(body)
assert 1400 <= body_words <= 1600, body_words
for start, end in [("## Résumé", "**Mots-clés"), ("## Abstract", "**Keywords")]:
    count = words(synthesis.split(start)[1].split(end)[0])
    assert 85 <= count <= 115, count
wiki = (ROOT / "synthesis/synthesis.mediawiki").read_text()
assert "= THE BEBOP PROTOCOL" in wiki and "== Résumé ==" in wiki
assert not re.search(r"^#{1,3} ", wiki, re.M)
assert all(f"'''{source}'''" in wiki for source in ids)
for address in [
    "Yahya.Fergouch@etu.univ-grenoble-alpes.fr",
    "Matthieu.Muller@etu.univ-grenoble-alpes.fr",
]:
    assert address in synthesis and address in wiki, f"Contact absent : {address}"
assert "TODO auteurs" not in synthesis and "TODO auteurs" not in wiki
recording = ROOT / "demo/backend/fixtures/recorded-llm.json"
if recording.exists():
    capture = json.loads(recording.read_text())
    prov = capture["provenance"]
    assert prov["raw_response"].get("done") is True
    assert prov["model"] != "test-stub"
    assert (
        hashlib.sha256(prov["source_text"].encode()).hexdigest()
        == prov["source_sha256"]
    )
    assert capture["mode"] == "direct"
    assert capture["success"] and capture["correct"] == capture["expected"] == 5
    assert capture["records"] == json.loads(
        (ROOT / "demo/backend/fixtures/records.json").read_text()
    )
    assert (
        hashlib.sha256(
            json.dumps(prov["messages"], ensure_ascii=False).encode()
        ).hexdigest()
        == prov["prompt_sha256"]
    )
pdf = ROOT / "exports/presentation.pdf"
reader = PdfReader(pdf)
assert pdf.stat().st_size < 2_000_000, pdf.stat().st_size
assert len(reader.pages) == 17, len(reader.pages)
assert all(float(p.mediabox.width) > float(p.mediabox.height) for p in reader.pages)
assert all((p.extract_text() or "").strip() for p in reader.pages)
assert not any("Texte intégral" in (p.extract_text() or "") for p in reader.pages)
assert not any("Parcours ☰" in (p.extract_text() or "") for p in reader.pages)
pdf_text = "\n".join(p.extract_text() or "" for p in reader.pages)
assert "02 NOVEMBRE 2026" in pdf_text
assert "Balise météo" in (reader.pages[2].extract_text() or "")
assert "Rejouer" not in (reader.pages[2].extract_text() or "")
# Vérifie aussi les sources, notes et réponses brutes livrées ; l’historique Git reste intact.
removed_term = re.compile(r"\bfic(?:tifs?|tives?)\b|\bmontant_fic(?:tif)\b", re.I)
for directory, folders, filenames in os.walk(ROOT):
    folders[:] = [
        name
        for name in folders
        if name
        not in {
            ".git",
            "node_modules",
            ".venv",
            "output",
            "dist",
            "__pycache__",
            ".pytest_cache",
            ".ruff_cache",
        }
    ]
    for filename in filenames:
        if filename.startswith(".env"):
            continue
        path = Path(directory) / filename
        if path.suffix == ".pdf":
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        else:
            try:
                text = path.read_text()
            except UnicodeDecodeError:
                continue
        assert not removed_term.search(text), (
            f"Ancien terme restant : {path.relative_to(ROOT)}"
        )
# Liens relatifs des documents livrés, contrôlés sans réseau.
for folder in [
    ROOT,
    ROOT / "research",
    ROOT / "notes",
    ROOT / "synthesis",
    ROOT / "demo",
    ROOT / "video",
]:
    for document in folder.glob("*.md"):
        for _, url in re.findall(r"\[([^\]]+)\]\(([^)]+)\)", document.read_text()):
            if not url.startswith(("http:", "https:", "/", "#", "mailto:")):
                assert (document.parent / url.split("#")[0]).exists(), (
                    f"Lien cassé dans {document.name} : {url}"
                )

result = dict(
    content_slides=14,
    audience_pages=17,
    talk_seconds=1200,
    script_words=script_words,
    synthesis_words=body_words,
    pdf_bytes=pdf.stat().st_size,
    sources=len(ids),
    recording_present=recording.exists(),
)
print(json.dumps(result, ensure_ascii=False, indent=2))
(ROOT / "exports/validation.json").write_text(
    json.dumps(result, ensure_ascii=False, indent=2) + "\n"
)
