import json
from html import escape
from pathlib import Path
from app.schemas import Record

FIXTURES = Path(__file__).resolve().parents[1] / "fixtures"
RECORDS = [
    Record.model_validate(r).model_dump(mode="json")
    for r in json.loads((FIXTURES / "records.json").read_text())
]


def render_archive(layout: str) -> str:
    records = RECORDS
    cards = []
    for r in records:
        r = {k: escape(str(v)) for k, v in r.items()}
        if layout == "v1":
            cards.append(
                f'<article class="listing" data-id="{r["id"]}"><small>{r["id"]}</small><h2 class="title">{r["titre"]}</h2><p class="sector">{r["secteur"]}</p><p><span class="amount">{r["montant"]}</span> crédits</p><time>{r["date"]}</time></article>'
            )
        else:
            cards.append(
                f'<section class="dispatch"><header><span>Référence : {r["id"]}</span><h2><em>{r["titre"]}</em></h2></header><dl><dt>Zone de destination</dt><dd>{r["secteur"]}</dd><dt>Rétribution en crédits</dt><dd>{r["montant"]}</dd><dt>Échéance ISO</dt><dd>{r["date"]}</dd></dl></section>'
            )
    return (
        '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>NEON ARCHIVE · Données synthétiques</title><link rel="stylesheet" href="/assets/design.css"><link rel="stylesheet" href="/assets/archive.css"></head><body><nav class="archive-nav"><a href="/presentation/#/14">← Présentation</a><span>03 / NEON ARCHIVE</span><details class="journey-menu"><summary>Parcours</summary><a href="/">Accueil</a><a href="/presentation/">Présentation</a><a href="/control">Expérience</a><a href="/reports">Rapports</a></details></nav><main class="archive-page"><p class="eyebrow">NEON CITY / REGISTRE 2071 / '
        + layout.upper()
        + '</p><h1>LES AFFAIRES<br>DE LA CITÉ.</h1><p>Contrats, avis et petites annonces.</p><nav class="archive-handoff" aria-label="Passer à l’expérience"><p>Voici la page que nous allons lire, transformer et protéger.</p><a class="journey-cta" href="/control?start=1">Commencer l’expérience <span aria-hidden="true">→</span></a></nav><div class="archive-grid">'
        + "".join(cards)
        + "</div><footer>Données synthétiques · Les requêtes vers /lab/archive traversent le middleware Gatekeeper.</footer></main></body></html>"
    )
