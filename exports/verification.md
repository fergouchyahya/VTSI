# Rapport de vérification — 28 octobre 2026

## Livrables contrôlés

- **Présentation :** 14 contenus, titre et 2 pages de références, soit 17 pages 16:9. Les deux ajouts pédagogiques sont explicitement demandés par l’utilisateur ; le cadrage initial de 12 contenus est documenté dans research/course-requirements.md. Durées déclarées : 1 200 s ; Yahya 9:50, Matthieu 10:10. 2 206 mots de scripts, notes Reveal et alternative HTML imprimable. Une répétition humaine à deux reste nécessaire.
- **PDF :** 1 747 534 octets, 17 pages paysage, texte extractible, sans notes privées. Les 17 slides ont été capturées dans Chromium ; les deux nouveaux contenus et le pipeline corrigé ont été examinés à grande taille. Les nouvelles pages pédagogiques et les deux pages de références ont aussi été rendues depuis le PDF et inspectées. Les fonds et le positionnement d’impression Reveal.js sont conservés.
- **Recherche :** 23 sources identifiées, dont références de 2024, 2025 et 2026 ; registre, affirmations, limites, comparaison et bibliographie commentée. Les ajouts sur les bases s’appuient sur les documentations officielles Scrapy, HTTPX et MDN. Les prix et performances de marché n’ont pas été inventés. EUR-Lex a bloqué la consultation automatique ; CNIL et Légifrance sont les textes effectivement utilisés.
- **Synthèse :** 1 486 mots de corps analytique selon le compteur du validateur, hors titres ; résumé français 104 mots, abstract anglais 105 mots. Markdown et MediaWiki synchronisés, titres/listes/liens examinés. Coordonnées des auteurs non fournies : TODO explicite avant dépôt.

## Environnement observé

Node 24.20.0, npm 11.19.0, Python 3.12.3, Chromium 155.0.8059.12, uv, Ollama 0.33.3 et FFmpeg 6.1.1 disponibles. Trois modèles installés : qwen3:8b, qwen2.5-coder:7b-instruct et qwen2.5-coder:3b-instruct. Le 3B est configuré pour l’extraction. Les versions effectives des dépendances sont verrouillées dans package-lock.json et demo/backend/uv.lock ; requirements.lock fournit l’alternative pip avec empreintes.

## Extractions réellement exécutées

| Essai | Résultat observé | Preuve |
|---|---|---|
| Classique sur v1 | 5/5 annonces exactes, cinq champs chacune | Tests backend et E2E |
| Même sélecteur sur v2 | 0/5, échec de complétude | Tests backend et E2E |
| Ollama, première tentative à froid | Timeout au-delà de 65 s, pas de succès affiché | Observé pendant la préparation ; erreur initiale ensuite rendue plus explicite |
| Préparation Ollama actuelle, délai 240 s, cinq annonces | 5/5 exactes, schéma valide, 63 143 ms de chaîne | demo/backend/fixtures/recorded-llm.json, réponse brute et entrée conservées |
| API historique pendant l’encodage vidéo, ancienne version à trois annonces | Timeout à 65 929 ms | exports/live-ai-timeout.json ; ne vérifie pas la version actuelle |
| API historique après l’encodage, ancienne version à trois annonces | 3/3 exactes, schéma valide, 28 056 ms | exports/live-ai-check.json ; ne vérifie pas la version actuelle |
| Rejeu de la capture actuelle | Cinq annonces ; empreinte source vérifiée, JSON revalidé, résultat recalculé, bandeau explicite | E2E ; même page de cinq annonces acquise par HTTP |

La capture actuelle contient 725 tokens d’entrée et 337 de sortie selon Ollama. Son temps total serveur est d’environ 62,65 s ; le délai utilisateur mesuré diffère légèrement. Le modèle reçoit désormais les cinq mêmes annonces que le parser, sans sous-échantillonnage propre à l’IA. Ce sont des mesures ponctuelles sur CPU, pas une garantie de latence, un benchmark général ou une précision représentative. L’inférence actuelle a été exécutée par make prepare-ai ; son acquisition HTTP et son rejeu sont vérifiés par l’E2E. L’API actuelle n’a pas été chronométrée avec une nouvelle inférence directe. Son délai reste 65 s ; répéter puis choisir explicitement le secours si nécessaire.

## Défense et interface

- Fenêtre glissante réelle : cinq requêtes / deux secondes, seuil agressif une / deux secondes. Rafale : premiers HTTP 200 puis HTTP 429. Lecteur et moniteur : accès acceptés sous leur politique. Faux positif potentiel : 200/429/429, politique restaurée.
- SQLite fournit les compteurs, événements et résultats ; aucune réussite codée en dur. Identités, annonces et intentions sont synthétiques ; le score est une règle sans apprentissage.
- Scénarios exécutés dans Chromium à 1366×768 et 1920×1080 ; captures dans output/playwright. Commandes de scène visibles sans défilement horizontal, logs consultables, source brute ouvrable.
- Navigation, réinitialisation, rechargement, remise à zéro depuis une autre fenêtre, archive et rapports vérifiés. Clavier des slides et popup S avec aperçu/chrono vérifiés. Aucun appel externe requis pour les assets, aucune erreur JavaScript durant le parcours.
- Le test d’isolation a reproduit puis corrigé une interférence SQLite entre serveurs de test/capture. Chaque port utilise désormais son propre fichier. Test de non-régression sur deux serveurs réels inclus dans make test.

## Commandes et résultats

`make setup` exécuté avec les verrous ; audit npm : aucune vulnérabilité signalée à cette exécution. Ruff et TypeScript passent. **28 tests pytest passent.** `make check` passe avec le parcours navigateur, le test d’isolation, l’export PDF et la validation des sources, durées, notes et synthèses. Le test IA réel est séparé de make check pour que les contrôles déterministes ne dépendent pas du matériel ou du modèle.

`make clean` a été vérifié sur une copie isolée : artefacts supprimés, sources et capture IA préservées. Les commandes interactives sont contrôlées par scripts/check-lifecycle.py : lancement, routes et arrêt sans serveur résiduel. Les scripts d’export/capture arrêtent leurs processus temporaires.

`make notes` régénère les six supports oraux depuis presentation/src/scripts.json ; une seconde génération produit les six mêmes empreintes. Les trois scripts Python modifiés passent aussi Ruff et son contrôle de formatage. Le validateur vérifie maintenant la cohérence des numéros, titres, intervenants, durées et sources entre manifest, scripts et HTML.

## Vidéo de secours

Capture navigateur réelle en 1920×1080, sans audio ; Acte II explicitement en mode enregistré. La vidéo a été régénérée avec les nouvelles consignes et les cinq annonces de la capture IA actuelle. Les étapes horodatées et l’état final sont dans exports/demo-recording.json. MP4 H.264 vérifié avec ffprobe : 1920×1080, durée 300,90 s, 6 514 331 octets. État final contrôlé : 19 requêtes, 13 HTTP 200 et 6 HTTP 429 ; aucun résultat d’extraction hérité dans l’acte III. Deux images extraites à 155 s et 260 s ont été inspectées : résultat 5/5 et bandeau de secours, puis faux positif et traces 200/429. La capture est sans narration audio ; le dialogue est fourni dans demo/scenario-script.md.

## Limites et actions humaines

- Ajouter les coordonnées et courriels réels des deux auteurs, puis regénérer MediaWiki.
- Répéter à deux, vérifier le projecteur et choisir le mode IA selon la latence constatée le jour même.
- Publier sur Wiki AIR et remettre les fichiers selon le cours : aucune publication ni aucun message n’a été envoyé.
- Pas de benchmark des fournisseurs, de défense industrielle, de fingerprint réel ni de garantie contre l’injection. Le corpus et le moteur restent volontairement bornés.
- Aucun dépôt Git exploitable au départ : pas de commit ou diff Git revendiqué ; travail créé dans bebop-protocol, documents fournis conservés dans bebop_codex_starter.

## Retouches de compréhension et de mise en page

Mentions décorative et introductive demandées retirées de l’interface. L’ancienne diapositive 05, désormais 07, conserve les libellés corrigés du pipeline ; leurs limites sont vérifiées à l’intérieur de chaque boîte SVG. Les contenus 02 et 04 distinguent crawling/scraping et les couches HTTP, parsing, orchestration, navigateur et LLM. Scrapy est expliqué, sans prétendre qu’il est installé ou exécuté dans la démo. Les consignes des actes donnent un ordre de clics, et demo/guide-comprendre.md explique l’objectif et les 14 contenus. PDF, scripts français, références et synthèses sont actualisés.
