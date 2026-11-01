# THE BEBOP PROTOCOL

**Scraping assisté par IA & détection des bots** — Yahya FERGOUCH et Matthieu MULLER, Polytech Grenoble INFO5, Veille Technologique.

Une présentation Reveal.js et un laboratoire local racontent le même dossier : **CASE FILE 042 — THE VANISHING INDEX**. Une lecture réussit, le document change, puis le défenseur régule l’accès. Univers NEON, données synthétiques, requêtes de démo exclusivement locales.

Pour comprendre l’objectif, ce que les expériences permettent de conclure, les clics à essayer et le rôle de chaque slide : [guide de compréhension](demo/guide-comprendre.md).

## Équipe — préparer le 2 novembre 2026

Yahya et Matthieu : commencer par la [checklist complète avant séance](notes/before-session-2026-11-02.md).

| À faire | Documents et résultat attendu |
|---|---|
| Lire chacun sa partie | [Script de Yahya](notes/yahya.md) et [script de Matthieu](notes/matthieu.md) ; préparer les transitions |
| Comprendre ensemble la démo | [Guide](demo/guide-comprendre.md), [scénario](demo/scenario-script.md), [secours](demo/backup-rehearsal.md) et [questions](notes/qa-prep.md) |
| Répéter à deux | [Conducteur](notes/rehearsal.md) : 20 min d’exposé + 5 min de démo + 5 min de questions ; confirmer le découpage du créneau de 30–40 min |
| Valider avant envoi | Relire la [synthèse](synthesis/synthesis.md) et le [PDF final](exports/presentation.pdf), vérifier les contacts et les sources ; lancer `make check` |
| Envoyer avant la séance | **[Synthèse MediaWiki](synthesis/synthesis.mediawiki)** et **[présentation PDF < 2 Mo](exports/presentation.pdf)** aux **enseignants et camarades**, via le canal du cours |
| Publier et garder le secours | Publier ou vérifier la synthèse sur Wiki AIR ; garder le PDF et la [vidéo de secours](exports/demo-backup.mp4) en local |

Le [guide avant séance](notes/before-session-2026-11-02.md#4-quoi-envoyer-avant-la-séance) contient un message d’envoi prêt à copier. L’heure limite, le canal et les destinataires exacts restent à confirmer ; aucun envoi de fichiers ni aucune publication Wiki AIR n’a été effectué par ce dépôt. Suivre et cocher les tâches dans les [issue de préparation #1](https://github.com/fergouchyahya/VTSI/issues/1).

## Démarrage

Prérequis : Linux, Node ≥22.12, npm, Python ≥3.12 et son module venv. Chromium est utilisé pour tests/PDF ; FFmpeg est facultatif pour le MP4. Ollama et un modèle local sont facultatifs pour I/III et pour le secours authentique de II.

```bash
cd bebop-protocol
make setup
make demo
```

Ouvrir **http://127.0.0.1:8000/**. Le parcours est manuel, dans le même onglet : **accueil en attente → présentation → NEON ARCHIVE → expérience**. Le bouton « Commencer la présentation » lance les slides ; leur dernier contenu mène à l’archive, puis « Commencer l’expérience » prépare l’étape 1.

| Adresse | Contenu |
|---|---|
| /presentation/ | 14 contenus + titre + 2 pages de références ; flèches, espace, S ; D mène à l’archive |
| /control | Une étape et ses résultats à la fois ; Précédent, Suivant et choix direct |
| /archive | Archive NEON traversant le middleware |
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
| `node scripts/check-live-ai.mjs` | Vérifie une véritable inférence progressive dans Chromium ; nécessite Ollama, peut prendre deux minutes, conserve la preuve JSON |
| `make record-demo` | Cinq minutes de capture navigateur 1080p, Acte II explicitement enregistré ; MP4 via FFmpeg |
| `make notes` | Régénère les six supports oraux depuis les scripts structurés |
| `make synthesis` | Conversion déterministe Markdown vers MediaWiki |
| `make clean` | Supprime uniquement dist, output et exports générés connus ; conserve les sources et la capture IA |

Sans uv, setup utilise `python3 -m venv` et `pip --require-hashes` avec requirements.lock. Le verrou Python complet est `demo/backend/uv.lock`, celui de Node `package-lock.json`. Pour réexporter le verrou pip après une évolution voulue : `uv export --project demo/backend --frozen --format requirements.txt --no-emit-project --output-file demo/backend/requirements.lock`.

## Actes et clics

1. Depuis l’archive, **Commencer l’expérience**, puis **Lancer le scraper classique** : cinq annonces exactes sur v1. La sortie JSON réelle s’ouvre automatiquement ; **Tableaux et mesures** retrouve précision, durée, validation et tableau.
2. **Changer la structure →** montre d’abord le HTML v1/v2 et explique le changement. **J’ai compris, tester →**, puis **Tester les anciens sélecteurs** : aucune annonce sur v2. **Lancer l’IA locale**, ou annoncer **Mode secours**. Les deux résultats restent côte à côte, sur les cinq mêmes annonces.
3. **Réguler les accès →**, puis **Activer la protection**. Choisir un trafic dans **Trafic à tester** et cliquer **Lancer cet essai**. Lecteur, moniteur, rafale et faux positif sont mesurés séparément ; la politique temporaire est restaurée.

**Sortie brute en direct** montre le JSON du parseur, les fragments réellement reçus d’Ollama ou les réponses HTTP du trafic. Le journal horodaté suit l’opération ; le verdict arrive après validation. **Tableaux et mesures** retrouve la vue synthétique, et **JSON brut ↗** relit la sortie de chaque extracteur après comparaison. Le texte partiel de l’IA peut être un JSON incomplet ; le secours est chargé en une fois, sans animation de génération.

**Détails · source, réponse et mesures** expose la provenance et les données techniques. Le HTML et son iframe ne sont chargés qu’après ouverture de **Voir le HTML et la page source**. Les visites de cette source sont exclues des métriques d’un essai de trafic grâce à son identifiant propre. Le menu **Parcours** permet de revenir aux pages précédentes ; **Rapports** conserve l’historique cumulé des requêtes entre étapes. **Réinitialiser** ou **Commencer l’expérience** démarre une nouvelle session et efface cet historique.

Le dialogue et ses horaires sont dans [demo/scenario-script.md](demo/scenario-script.md). Une opération verrouille la navigation et les mutations jusqu’à son résultat ou son timeout ; le serveur renvoie 409 en cas de concurrence. Les animations signalent l’attente et l’arrivée de résultats réels, sans pourcentage de progression estimé. Le réglage système de mouvement réduit les désactive.

## Film explicatif en français

Un essai animé d’environ une minute raconte les trois actes avec une voix neuronale française locale et des sous-titres : [voir le MP4](exports/bebop-explainer-fr.mp4). Après `make demo`, le lecteur avec pause et navigation est à **http://127.0.0.1:8000/presentation/animation.html**. C’est une reconstitution explicative ; la vidéo de secours de cinq minutes reste une capture réelle du laboratoire.

Recherche des méthodes, script, crédits et retours à donner : [video/README.md](video/README.md). Pour régénérer : `make setup-animation`, puis `make animation-fr`. L’environnement Piper et la voix téléchargée sont optionnels, séparés des dépendances du laboratoire.

## Modèle local et secours

Copier `.env.example` en `.env` si nécessaire. Configuration par défaut : `qwen2.5-coder:3b-instruct`, Ollama sur 127.0.0.1:11434, délai direct 120 s. Les modèles trouvés lors de l’inspection sont consignés dans [exports/verification.md](exports/verification.md). Aucun modèle n’est téléchargé automatiquement ; `ollama list` permet de choisir un modèle déjà disponible et OLLAMA_MODEL de le configurer.

`make prepare-ai` tolère 240 s et conserve exclusivement une vraie réponse dans `demo/backend/fixtures/recorded-llm.json`. Cette capture comprend entrée, prompt, réponse, modèle, empreintes et durée. Le secours vérifie l’entrée actuelle et réévalue la sortie ; il affiche **MODE SECOURS : EXÉCUTION ENREGISTRÉE**. Sans modèle ni capture compatible, l’interface annonce une impossibilité, sans extraction fabriquée. Les deux méthodes traitent les cinq mêmes annonces. La capture locale actuelle a retrouvé **5/5 annonces exactes en 78 343 ms** ; ce résultat ponctuel ne prédit pas le prochain essai. Une nouvelle exécution directe avec flux réel a retrouvé **5/5 en 86 041 ms** ; 322 fragments ont été conservés et leur arrivée partielle observée dans Chromium. Le direct est limité à 120 s par défaut et peut expirer selon la charge. Pour découvrir rapidement la démo, utiliser le mode secours annoncé. L’historique des mesures figure dans [le rapport de vérification](exports/verification.md).

## Architecture et limites

FastAPI/Pydantic/httpx, Beautiful Soup, SQLite ; frontend Vite/TypeScript sans framework ; Reveal.js et polices locales. Les deux balisages utilisent la même fixture. Le modèle reçoit le texte nettoyé et un schéma, jamais la vérité terrain ; il ne choisit aucune URL et n’a aucun outil. Validation structurelle et exactitude sont séparées.

**Observer** journalise les dépassements mais sert toujours la page (HTTP 200). **Protéger** limite les accès au-delà du seuil (HTTP 429). Gatekeeper est un **moteur à règles**, pas un modèle entraîné : fenêtre glissante de 2 s, seuil normal 5, agressif 1. Le score n’est pas une probabilité. X-Demo-Client et les intentions sont simulés. L’exception du moniteur ne prouve pas une identité. Les empreintes/IP sont seulement évoquées dans les schémas. Pas de collecte publique, proxy, évasion ou CAPTCHA.

Le service est destiné à un utilisateur local. Configuration et dernier essai en mémoire ; événements/runs SQLite de session. Le JSON des annonces utilise `montant` (entier). Le bouton d’entrée depuis l’archive prépare un état neuf ; `/control` permet de reprendre la séance. Réinitialiser une ancienne session après mise à jour du schéma, et exporter le rapport avant de quitter. Aucun benchmark des produits du panorama ni garantie générale de robustesse n’est avancé. Le détail est dans [notes/technical-deep-dive.md](notes/technical-deep-dive.md).

## Plan pédagogique étendu

Les 14 contenus incluent deux ajouts demandés : « Explorer les pages, extraire les champs » (02) et « Un outil pour chaque couche » (04). La première distingue crawling et scraping avec un exemple ; la seconde situe HTTPX, Beautiful Soup, Scrapy, Playwright, Ollama et Crawl4AI. Les scripts ont été resserrés pour conserver 20 minutes. Scrapy est documenté dans le panorama, sans nouvelle dépendance dans la démo.

## Oral et documents

- Séance : **2 novembre 2026**. Les courriels des deux auteurs figurent dans les synthèses.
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

## Versions et retour arrière

Dépôt Git local dans `bebop-protocol`, branche livrée `guided-demo-redesign`. Le commit `26e4761`, tagué `baseline-before-guided-ui`, contient le projet avant refonte, y compris les PDF, vidéo et anciennes preuves IA. Les anciennes mesures JSON à trois annonces sont conservées dans ce tag, hors des livrables actuels. Distant `origin` : `git@github.com:fergouchyahya/VTSI.git` ([GitHub](https://github.com/fergouchyahya/VTSI)).

Pour examiner l’ancienne version sur une branche séparée, avec un arbre de travail propre :

```bash
git switch -c inspect-baseline baseline-before-guided-ui
make demo
```

Le tag `guided-demo-v1` conserve la première interface guidée ; `live-output-v1` repère l’ajout des sorties en direct et des explications de code. Pour annuler uniquement cet ajout : `git revert live-output-v1`, puis `make demo`. Pour l’examiner sans changer de branche : `git show live-output-v1 --stat`.

Pour revenir à la version guidée : `git switch guided-demo-redesign`, puis `make demo` pour recompiler. Pour annuler le commit de refonte en conservant l’historique : `git revert guided-demo-v1`, puis recompiler. `git status` permet de vérifier ses propres modifications avant de changer de version.

Les dépendances, fichiers `.env`, caches et bases de session ne sont pas versionnés. La configuration locale et les mesures temporaires ne suivent donc pas un changement de branche ; commencer une nouvelle expérience depuis l’archive.

## Checklist avant dépôt

- [x] Courriels réels de Yahya FERGOUCH et Matthieu MULLER intégrés et date corrigée au 2 novembre 2026.
- [ ] Faire une répétition humaine à deux au chronomètre, avec projecteur et secours ; aucun test automatique ne remplace cette répétition.
- [ ] Envoyer **synthesis/synthesis.mediawiki** et **exports/presentation.pdf** (<2 Mo) **aux enseignants et aux camarades avant la séance du 2 novembre**. Publier aussi la synthèse sur Wiki AIR conformément au PDF de cours. Aucune publication ni aucun envoi n’a été effectué automatiquement.
- [ ] Exécuter `bash scripts/check-submission.sh`, vérifier les artefacts et lire exports/verification.md.

Préparation précise : [quoi lire, répéter, valider et envoyer](notes/before-session-2026-11-02.md).

### Animation crawling et scraping

Après `make demo`, ouvrir **http://127.0.0.1:8000/presentation/#/2** (contenu 02). **Lancer** déroule sept étapes ; **Pause**, **Étape suivante** et **Rejouer** permettent de commenter à son rythme. En mouvement réduit, la lecture automatique est désactivée : utiliser les étapes manuelles. Quitter la slide arrête la lecture.

Une file d’URL et un ensemble de visites parcourent trois pages HTML en mémoire. Les liens sont dédoublonnés ; les sélecteurs `h2` et `.amount` produisent deux lignes, avec code surligné et source affichée. Cette trace pédagogique ne fait aucune requête réseau et ne fournit pas de benchmark. Le PDF conserve le graphe final et les deux résultats ; les boutons n’y figurent pas. Le script oral reste dans le créneau existant de 1:20.
