"""Dérive les supports oraux du script structuré après une évolution du plan."""

import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
scripts = json.loads((ROOT / "presentation/src/scripts.json").read_text())
blocks = []
by_speaker = {"Yahya": [], "Matthieu": []}
for slide in scripts:
    number = slide["number"]
    seconds = slide["seconds"]
    advance = (
        "Passer à la slide suivante après la trace ; quitter la slide interrompt sa lecture."
        if number == 2
        else "Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire."
    )
    block = f"""## {number:02}. {slide["title"]}

**Intervenant : {slide["speaker"]}. Durée : {seconds // 60}:{seconds % 60:02}. Sources : {", ".join(slide["sources"])}.**

### Script intégral

{slide["script"]}

### Transition

{slide["transition"]}

### Gestes et déclenchements

{slide["gesture"]} {advance}

### Explication technique et nuances

{slide["technical"]}

### Question probable

{slide["question"]}
"""
    blocks.append(block)
    for speaker in by_speaker:
        if speaker in slide["speaker"]:
            by_speaker[speaker].append(
                block
                + (
                    "\nDiapositive partagée : Yahya prononce la première minute, Matthieu la seconde.\n"
                    if "/" in slide["speaker"]
                    else ""
                )
            )
(ROOT / "notes/full-script.md").write_text(
    "# Script complet — 20 minutes\n\n" + "\n".join(blocks)
)
for speaker, content in by_speaker.items():
    (ROOT / f"notes/{speaker.lower()}.md").write_text(
        f"# Script de {speaker}\n\nSupport de répétition à approprier. Le discours, les pauses et les passages de parole doivent tenir dans les créneaux.\n\n"
        + "\n".join(content)
    )
parts = []
for slide in scripts:
    parts.append(
        f'<article id="{slide["number"]}"><h2>{slide["number"]:02}. {html.escape(slide["title"])}</h2><p><strong>{slide["speaker"]} · {slide["seconds"] // 60}:{slide["seconds"] % 60:02}</strong></p>'
        + "".join(
            "<p>" + html.escape(p) + "</p>" for p in slide["script"].split("\n\n")
        )
        + "<p>Sources : "
        + ", ".join(slide["sources"])
        + "</p></article>"
    )
(ROOT / "presentation/scripts.html").write_text(
    """<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Scripts oraux imprimables</title><style>body{font:18px/1.7 system-ui;max-width:900px;margin:40px auto;padding:20px;color:#191a28}h1,h2{line-height:1.2}article{margin-bottom:60px}a{color:#23456a}@media print{article{break-before:page}nav{display:none}}</style></head><body><h1>THE BEBOP PROTOCOL — Scripts oraux</h1><nav><a href="/presentation/">Diapositives</a> · <a href="/control">Démo</a> · Imprimer avec Ctrl+P</nav><p>14 contenus, 20 minutes. Yahya 9:50, Matthieu 10:10.</p>"""
    + "".join(parts)
    + "</body></html>"
)
lines = [
    "# Répétition et conduite — déroulé prévu de 30 minutes",
    "",
    "| Contenu | Durée | Fin cumulée | Intervenant |",
    "|---|---:|---:|---|",
]
elapsed = 0
for slide in scripts:
    sec = slide["seconds"]
    elapsed += sec
    lines.append(
        f"| {slide['number']:02} {slide['title']} | {sec // 60}:{sec % 60:02} | {elapsed // 60:02}:{elapsed % 60:02} | {slide['speaker']} |"
    )
lines += [
    "",
    "**Total : 20:00 ; Yahya 9:50, Matthieu 10:10.** Démo 20:00–25:00, questions 25:00–30:00. La diapositive 13 est partagée une minute chacun. Titre et références n’ajoutent pas de discours.",
    "",
    "Le complément de consignes annonce 30–40 minutes selon la séance, sans ventilation. Le plan ci-dessus suppose que démo et questions font partie du créneau ; confirmer cette répartition pour le 2 novembre. Inclure les transitions et la trace animée dans la répétition réelle.",
    "",
    "Le choix de 14 contenus a été demandé pour ajouter les bases. Le cours suggère environ 10–12 transparents ; les deux ajouts remplacent du temps pris ailleurs et ne prolongent pas l’oral.",
    "",
    "## Installation et répétition",
    "",
    "1. Lancer `make demo`, ouvrir / : accueil, présentation, NEON ARCHIVE puis expérience, dans un seul onglet. S ouvre notes, aperçu et chronomètre ; autoriser la fenêtre. Alternative : /presentation/scripts.html.",
    "2. Vérifier le plein écran à 1366×768 ou 1920×1080. Une étape à la fois ; Suivant et Précédent contrôlent le rythme. Un seul opérateur clique à la fois.",
    "3. Faire un passage humain chronométré. Repères : bases à 04:40, fin du bloc IA à 10:05, fin du bloc défense à 14:30, conclusion à 20:00.",
    "4. La comparaison porte sur les cinq mêmes annonces. Préparer le vrai modèle avant la scène ; choisir le secours si le direct ne tient pas dans le créneau.",
    "5. Répéter le scénario de cinq minutes avec état neuf, y compris indisponibilité du modèle et faux positif.",
    "",
    "Les temps sont des créneaux de conduite, pas une répétition humaine automatiquement vérifiée. Voir demo/scenario-script.md et notes/qa-prep.md.",
]
(ROOT / "notes/rehearsal.md").write_text("\n".join(lines) + "\n")
(ROOT / "presentation/slides.md").write_text(
    "# Source des diapositives\n\n17 sections HTML explicites : titre, 14 contenus et 2 références. Le plan étendu ajoute les bases demandées en conservant 20 minutes de discours.\n\n"
    + "\n".join(
        f"{s['number']}. {s['title']} — {s['seconds'] // 60}:{s['seconds'] % 60:02} — {s['speaker']}"
        for s in scripts
    )
    + "\n\nSource visuelle : index.html. Scripts structurés : src/scripts.json ; `python scripts/sync-notes.py` régénère les supports oraux.\n"
)
print("Supports oraux synchronisés :", len(scripts), "contenus,", elapsed, "secondes.")
