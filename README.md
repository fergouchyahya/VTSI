# THE BEBOP PROTOCOL

**Scraping assisté par IA & détection des bots** — Yahya FERGOUCH et Matthieu MULLER, Polytech Grenoble INFO5, Veille Technologique.

Une présentation Reveal.js et un laboratoire local racontent le même dossier : **CASE FILE 042 — THE VANISHING INDEX**. Une lecture réussit, le document change, puis le défenseur régule l’accès. Univers fictif, données synthétiques, requêtes de démo exclusivement locales.

Pour comprendre l’objectif, ce que les expériences permettent de conclure, les clics à essayer et le rôle de chaque slide : [guide de compréhension](demo/guide-comprendre.md).

## Démarrage

Prérequis : Linux, Node ≥22.12, npm, Python ≥3.12 et son module venv. Chromium est utilisé pour tests/PDF ; FFmpeg est facultatif pour le MP4. Ollama et un modèle local sont facultatifs pour I/III et pour le secours authentique de II.

```bash
cd bebop-protocol
make setup
make demo
```

Ouvrir **http://127.0.0.1:8000/**, puis « Démarrer l’enquête ».

| Adresse | Contenu |
|---|---|
| /presentation/ | 14 contenus + titre + 2 pages de références ; flèches, espace, S, D |
| /control | Console principale des trois actes |
| /archive | Archive fictive traversant le middleware |
| /reports | Mesures et export JSON de la session |
| /presentation/scripts.html | Discours complet imprimable et copiable |
| /api/docs | Contrats API interactifs |

Un seul serveur sert API, cible, interface compilée et présentation. **Ctrl+C l’arrête.** Les tests et exports lancent au besoin leur propre serveur et le nettoient. Les ports 8011 et 8012 sont réservés respectivement aux tests et à la capture, 8041/8042 au contrôle d’isolation ; chaque serveur temporaire dispose de sa propre base SQLite. `make presentation` lance le même serveur avec les mêmes assets, sans second processus frontend.

## Commandes reproductibles

| Commande | Effet réel |
|---|---|
| `make setup` | npm ci, environnement Python verrouillé, vérification/installation Chromium, compilation |
| `make demo` | Compile et démarre le laboratoire sur 127.0.0.1 |
| `make presentation` | Compile et sert aussi les diapositives |
| `make test` | Ruff, pytest, TypeScript, build et parcours navigateur complet |
| `make check` | Tests, PDF, validation des livrables, pages/taille, sources et synthèses synchronisées |
| `make pdf` | Export Chromium avec styles Reveal.js, sans notes ; limite de taille contrôlée |
| `make prepare-ai` | Véritable inférence locale avec délai long, capture et provenance actualisées |
| `make record-demo` | Cinq minutes de capture navigateur 1080p, Acte II explicitement enregistré ; MP4 via FFmpeg |
| `make synthesis` | Conversion déterministe Markdown vers MediaWiki |
| `make clean` | Supprime uniquement dist, output et exports générés connus ; conserve les sources et la capture IA |

Sans uv, setup utilise `python3 -m venv` et `pip --require-hashes` avec requirements.lock. Le verrou Python complet est `demo/backend/uv.lock`, celui de Node `package-lock.json`. Pour réexporter le verrou pip après une évolution voulue : `uv export --project demo/backend --frozen --format requirements.txt --no-emit-project --output-file demo/backend/requirements.lock`.

## Actes et clics

1. `Réinitialiser`, `Acte I`, `Lancer le scraper classique` : cinq annonces exactes sur v1.
2. `Acte II`, `Tester les anciens sélecteurs` : aucune annonce sur v2. Puis `Lancer l’IA locale`, ou annoncer et choisir `Mode secours`. L’IA traite les cinq mêmes annonces ; résultat, délai et erreurs viennent de l’exécution. `Source et réponse brutes` expose la provenance.
3. `Acte III`, `Activer la protection`, puis `Lecteur ordinaire`, `Moniteur déclaré`, `Scraper rapide`, `Montrer un faux positif`. Observer les vrais HTTP 200/429 et la politique restaurée.

Le dialogue complet et ses horaires sont dans [demo/scenario-script.md](demo/scenario-script.md). Une inférence verrouille les mutations jusqu’à son résultat ou son timeout ; une seconde opération reçoit 409. L’aperçu iframe émet lui aussi des requêtes : les compteurs peuvent donc dépasser ceux d’un scénario isolé.

## Modèle local et secours

Copier `.env.example` en `.env` si nécessaire. Configuration par défaut : `qwen2.5-coder:3b-instruct`, Ollama sur 127.0.0.1:11434, délai direct 65 s. Les modèles trouvés lors de l’inspection sont consignés dans [exports/verification.md](exports/verification.md). Aucun modèle n’est téléchargé automatiquement ; `ollama list` permet de choisir un modèle déjà disponible et OLLAMA_MODEL de le configurer.

`make prepare-ai` tolère 240 s et conserve exclusivement une vraie réponse dans `demo/backend/fixtures/recorded-llm.json`. Cette capture comprend entrée, prompt, réponse, modèle, empreintes et durée. Le secours vérifie l’entrée actuelle et réévalue la sortie ; il affiche **MODE SECOURS : EXÉCUTION ENREGISTRÉE**. Sans modèle ni capture compatible, l’interface annonce une impossibilité, sans extraction fictive. Les deux méthodes traitent les cinq mêmes annonces. La capture locale actuelle a retrouvé **5/5 annonces exactes en 63 143 ms** ; ce résultat ponctuel ne prédit pas le prochain essai. Le direct est limité à 65 s et peut dépasser ce délai selon la charge. Pour découvrir rapidement la démo, utiliser le mode secours annoncé. L’historique des mesures figure dans [le rapport de vérification](exports/verification.md).

## Architecture et limites

FastAPI/Pydantic/httpx, Beautiful Soup, SQLite ; frontend Vite/TypeScript sans framework ; Reveal.js et polices locales. Les deux balisages utilisent la même fixture. Le modèle reçoit le texte nettoyé et un schéma, jamais la vérité terrain ; il ne choisit aucune URL et n’a aucun outil. Validation structurelle et exactitude sont séparées.

Gatekeeper est un **moteur à règles**, pas un modèle entraîné : fenêtre glissante de 2 s, seuil normal 5, agressif 1. Le score n’est pas une probabilité. X-Demo-Client et les intentions sont simulés. L’exception du moniteur ne prouve pas une identité. Les empreintes/IP sont seulement évoquées dans les schémas. Pas de collecte publique, proxy, évasion ou CAPTCHA.

Le service est destiné à un utilisateur local. Configuration en mémoire ; événements/runs SQLite de session. Commencer chaque séance par `Réinitialiser`, exporter le rapport avant de la quitter. Aucun benchmark des produits du panorama ni garantie générale de robustesse n’est avancé. Le détail est dans [notes/technical-deep-dive.md](notes/technical-deep-dive.md).

## Plan pédagogique étendu

Les 14 contenus incluent deux ajouts demandés : « Explorer les pages, extraire les champs » (02) et « Un outil pour chaque couche » (04). La première distingue crawling et scraping avec un exemple ; la seconde situe HTTPX, Beautiful Soup, Scrapy, Playwright, Ollama et Crawl4AI. Les scripts ont été resserrés pour conserver 20 minutes. Scrapy est documenté dans le panorama, sans nouvelle dépendance dans la démo.

## Oral et documents

- Présentation **20:00**, Yahya **9:50**, Matthieu **10:10** (slide 13 partagée), démo **5:00**, questions **5:00**.
- [notes/yahya.md](notes/yahya.md), [notes/matthieu.md](notes/matthieu.md), [notes/rehearsal.md](notes/rehearsal.md) et [notes/qa-prep.md](notes/qa-prep.md).
- [research/source-registry.csv](research/source-registry.csv) : 23 sources avec dates connues et limites ; claims.md relie les affirmations aux preuves. État de l’art, comparaison, droit, bibliographie annotée et BibTeX fournis.
- [synthesis/synthesis.mediawiki](synthesis/synthesis.mediawiki) et [synthesis/synthesis.md](synthesis/synthesis.md) : résumés bilingues, synthèse analytique et références annotées synchronisées.
- [exports/presentation.pdf](exports/presentation.pdf), PDF vectoriel 16:9, 17 pages, moins de 2 000 000 octets ; chiffres exacts dans exports/validation.json.
- Identité visuelle originale : bureau lavande quadrillé, panneaux navy, typographie condensée, détails pixel et cité orbitale jazz-noir. Inventaire : [assets/LICENSES.md](assets/LICENSES.md).

## Dépannage

| Symptôme | Action |
|---|---|
| Port 8000 occupé | Ctrl+C sur le serveur de ce projet ou `BEBOP_PORT=8001 make demo` |
| Chromium introuvable | `npx playwright install chromium` ; au besoin `CHROMIUM_PATH=/chemin/vers/chrome make test` |
| Bibliothèques Linux du navigateur manquantes | Installer les dépendances système indiquées par Playwright ; cette opération système peut nécessiter un administrateur |
| Interface non compilée / 503 | `npm ci && npm run build`, puis relancer |
| Vue S bloquée | Autoriser les popups ; alternative /presentation/scripts.html |
| Modèle lent ou absent | Préparer avant la scène ; annoncer le secours, voir demo/backup-rehearsal.md |
| PDF trop lourd | `make pdf` échoue explicitement ; vérifier assets et polices, ne pas masquer le contrôle |
| Origine refusée | Utiliser une adresse cohérente (127.0.0.1 partout) et le serveur local |

Pour tester un autre port, les exports réutilisent 8000 ou lancent un serveur temporaire ; la configuration de la cible interne suit le serveur lancé. Toutes les ressources d’affichage sont locales après setup. Les liens bibliographiques ne sont pas requis pour dérouler l’oral.

## Checklist avant dépôt

- [ ] **TODO auteurs : renseigner vos coordonnées et courriels réels** dans la dernière section des deux synthèses (éditer Markdown, puis `make synthesis`). Ils n’ont pas été fournis.
- [ ] Faire une répétition humaine à deux au chronomètre, avec projecteur et secours ; aucun test automatique ne remplace cette répétition.
- [ ] Publier la synthèse sur Wiki AIR et remettre le PDF selon les modalités du cours. Aucune publication ni aucun envoi n’a été effectué automatiquement.
- [ ] Exécuter `bash scripts/check-submission.sh`, vérifier les artefacts et lire exports/verification.md.
