# Film explicatif français — essai 01

Objectif : faire comprendre la logique des trois actes en une minute, avant de manipuler le laboratoire. La voix française est synthétisée localement ; le graphisme et les mouvements sont créés en HTML/SVG avec assistance IA, puis rendus image par image. Ce fichier est une **reconstitution explicative**, pas une nouvelle exécution des expériences. Le bandeau le précise pendant tout le film.

## Regarder et donner un retour

- Vidéo avec voix et sous-titres incrustés : [bebop-explainer-fr.mp4](../exports/bebop-explainer-fr.mp4).
- Sous-titres séparés, modifiables : [bebop-explainer-fr.srt](../exports/bebop-explainer-fr.srt).
- Après `make demo`, lecteur animé local : **http://127.0.0.1:8000/presentation/animation.html**. Cliquer Lire ; pause et déplacement dans la chronologie sont disponibles. Le réglage de mouvement réduit est respecté dans ce lecteur.
- Script français : [storyboard-fr.json](storyboard-fr.json). Les six scènes sont introduction, extraction stable, mutation HTML, adaptation IA, protection, conclusion.

Pour améliorer cet essai, les retours les plus utiles sont : la voix semble-t-elle naturelle, le débit permet-il de comprendre, la rupture des sélecteurs est-elle claire, et quelle scène mérite plus ou moins de temps ? Donner le moment précis dans la vidéo et la modification souhaitée. L’écoute humaine reste nécessaire pour juger la prononciation et le confort de la voix ; les contrôles automatiques vérifient la présence et les niveaux du signal audio.

## Méthodes recherchées

Sources primaires consultées le 28 octobre 2026. Elles documentent des workflows possibles ; nous n’avons pas acheté ou testé les services cloud.

| Méthode | Fonctionnement documenté | Décision pour cet essai |
|---|---|---|
| [Synthesia](https://docs.synthesia.io/docs/video-creation) | Script ou prompt, découpage en scènes, génération des visuels et de la narration | Étudié ; aucun compte, achat, téléversement ou rendu effectué |
| [Remotion avec IA](https://www.remotion.dev/docs/ai/) | Un agent produit des compositions animées par code ; le workflow peut réunir script, images et voix | Approche étudiée ; pas d’ajout de React/Remotion à ce projet |
| HTML/SVG existants + [Piper](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/API_PYTHON.md) + Chromium + FFmpeg | Scènes modifiables, voix neuronale locale, chronologie fondée sur la durée des WAV, rendu déterministe des images et montage MP4 | Méthode effectivement exécutée ici ; reprend les actifs et outils déjà utilisés, avec un environnement optionnel pour la voix |

L’assistance IA concerne l’écriture, la composition et la synthèse vocale. Le mouvement est programmé ; aucun moteur de génération vidéo par diffusion n’a été utilisé. Le clip ne remplace ni la démo interactive ni la vidéo de secours de cinq minutes.

## Régénérer

Prérequis du projet, FFmpeg et accès réseau pour la première installation seulement :

```bash
make setup-animation
make animation-fr
```

Le premier installe les versions de [requirements.txt](requirements.txt) dans `output/animation-venv` et télécharge la voix française dans `output/animation-voices` (modèle d’environ 61 Mo). Les fichiers de voix sont vérifiés par SHA-256 selon [voice-manifest.json](voice-manifest.json). Ils restent hors Git. La dépendance Piper est optionnelle : `make demo` et les tests du laboratoire n’en ont pas besoin. Après installation, synthèse et rendu fonctionnent sans service cloud.

`make animation-fr` génère le MP3, la chronologie JSON et les sous-titres, puis encode le film en 1920×1080, 24 images/s, H.264 + AAC. La preuve réelle de l’essai IA (`exports/live-ai-check.json`) fournit les cinq annonces et sa durée affichée de 86,0 secondes ; ce chiffre n’est pas la durée de l’animation de cette scène. Le flux accéléré est explicatif. Les fragments d’une nouvelle inférence restent visibles dans le laboratoire.

Le contrôle visuel sans nouveau rendu complet :

```bash
node scripts/render-animation.mjs --check-only
# Après export : codecs, décodage intégral et niveaux audio
node scripts/render-animation.mjs --verify-export
```

Ce contrôle ouvre les six scènes, vérifie leurs limites, l’identité des sous-titres et le mouvement réduit. Les captures sont dans `output/playwright/animation-*.png`, le compte rendu du rendu dans [animation-verification.json](../exports/animation-verification.json). Une nouvelle synthèse peut varier légèrement ; la chronologie est recalculée à partir de l’audio obtenu. `make clean` retire l’environnement et la voix téléchargée ; le film explicatif livré, ses sources et sa narration sont conservés afin de rester consultables sans réinstaller la voix.

## Attribution de la voix et des actifs

Voix : [fr_FR-siwis-medium, Rhasspy/Piper](https://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/siwis/medium/MODEL_CARD), français, une voix, 22 050 Hz. La fiche du modèle indique CC BY 4.0 pour son jeu de données et un affinage depuis lessac-medium. Données : Junichi Yamagishi, Pierre-Edouard Honnet, Philip Garner et Alexandros Lazaridis, *The SIWIS French Speech Synthesis Database*, 2016, publié en 2017, University of Edinburgh/CSTR, [DOI 10.7488/ds/1705](https://doi.org/10.7488/ds/1705), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). La narration est un nouvel audio de synthèse produit à partir du texte du projet. Piper 1.8.0 : The Home Assistant Authors, moteur GPL-3.0-or-later ; moteur et modèle ne sont pas redistribués dans Git.

Ville, palette, icônes et polices : [inventaire existant](../assets/LICENSES.md). Aucun personnage, dessin ou morceau officiel de Cowboy Bebop. Pas de musique ajoutée. Voix de synthèse signalée dans le film ; aucune imitation des voix des intervenants.

## Version

Le tag Git `animation-fr-v1` repère cet essai. Pour retirer uniquement cet ajout en conservant l’historique : `git revert animation-fr-v1`. La démo avec sorties en direct reste repérée par `live-output-v1`. Vérifier ses propres modifications avec `git status` avant toute opération de retour arrière.
