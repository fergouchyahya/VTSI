# Rapport de vérification — 28 octobre 2026

**Complément du 31 octobre :** les courriels ont été fournis et intégrés, la date corrigée au 2 novembre et le contenu 02 enrichi d’une trace animée. Les mesures ci-dessous décrivent la livraison du 28 octobre ; voir la [vérification actualisée avant séance](verification-before-session-2026-11-02.md) et la [checklist de préparation](../notes/before-session-2026-11-02.md) pour l’état courant.

## Résultat livré

Le parcours principal suit accueil en attente → présentation → NEON ARCHIVE → expérience, dans le même onglet. Les transitions restent manuelles. Les trois expériences partagent une navigation Précédent/Suivant et un choix direct d’étape ; une seule vue est montée. L’étape II ouvre d’abord une explication avec les vrais HTML avant/après, le code Python du parseur et le texte nettoyé envoyé au modèle. Les deux résultats d’extraction restent visibles ensemble dans la vue tableaux de comparaison. Une seconde vue affiche les sorties brutes réelles de chaque expérience, avec journal horodaté ; les fragments Ollama arrivent progressivement et les verdicts sont différés jusqu’à validation. La protection expose uniquement les mesures du trafic sélectionné.

- Présentation : 14 contenus, titre et deux références, soit 17 pages. Durée déclarée 1200 s : Yahya 9:50, Matthieu 10:10. Les deux ajouts pédagogiques sont explicitement demandés ; le cadrage est documenté dans research/course-requirements.md.
- Scripts : 2205 mots de discours, notes Reveal et supports imprimables. Une répétition humaine à deux reste nécessaire.
- PDF : 1 738 968 octets, 17 pages paysage, texte extractible et notes privées exclues. La navigation interactive est absente du PDF. La couverture et la slide 01 corrigées ont été rendues depuis le PDF et inspectées ; les 17 slides sont capturées dans Chromium, avec contrôle des limites et des références.
- Recherche : 23 sources, registre, affirmations, comparaison, bibliographie commentée et BibTeX. Les pages fournisseurs servent à documenter des fonctions, sans classement de performances inventé. Les documentations primaires de Reveal.js ont été consultées pour les événements et l’impression.
- Synthèse : 1486 mots de corps analytique, résumés bilingues et références. Markdown/MediaWiki synchronisés. Les coordonnées réelles des auteurs restent à compléter avant dépôt.

## Environnement et versions

Node 24.20.0, npm 11.19.0, Python 3.12.3, Chromium 155.0.8059.12, uv, Ollama 0.33.3 et FFmpeg 6.1.1 ont été observés sur cette machine. Le modèle réellement utilisé est qwen2.5-coder:3b-instruct. Les verrous npm/Python sont conservés ; aucune dépendance d’exécution n’a été ajoutée pour la refonte. Le film explicatif utilise séparément un environnement optionnel Piper 1.8.0 et sa voix française. L’audit npm de l’installation initiale ne signalait aucune vulnérabilité ; il n’a pas été répété pour cette modification sans changement de dépendances.

## Extraction réelle et provenance

| Essai | Résultat observé | Preuve |
|---|---|---|
| Sélecteurs classiques, page v1 | 5/5 annonces exactes | Tests backend et E2E |
| Anciens sélecteurs, page v2 | 0/5 ; les cinq annonces restent publiées | Tests backend et E2E |
| Préparation Ollama actuelle, délai 240 s | 5/5 exactes, schéma valide, 78 343 ms | demo/backend/fixtures/recorded-llm.json |
| Nouvelle inférence directe avec flux | 5/5 exactes, schéma valide, 86 041 ms ; 322 fragments ; sortie partielle observée dans Chromium | exports/live-ai-check.json et exports/live-output-check.json |
| Rejeu de cette capture | Entrée vérifiée par empreinte, sortie revalidée, exactitude recalculée | API réelle et E2E |
| Modèle indisponible, réponse invalide ou capture incompatible | Échec annoncé, sans succès fabriqué | Tests backend ; erreur réseau et déverrouillage également testés dans Chromium |

La clé du montant est désormais `montant` dans les fixtures, le parser, le schéma, le prompt et l’interface. Une nouvelle inférence a été exécutée après cette modification. La réponse historique n’a pas été retouchée pour changer son schéma ; les anciennes preuves restent dans le tag Git de référence.

La capture actuelle contient 703 tokens d’entrée et 322 de sortie selon Ollama. Temps total serveur : environ 77,96 s ; durée de chaîne mesurée : 78,343 s. Le modèle n’a reçu ni la vérité terrain ni un outil de navigation. Texte source, messages, empreintes, réponse brute, modèle et horodatage sont inspectables. Ce sont des mesures ponctuelles sur CPU, pas un benchmark général. Le délai direct par défaut a été relevé à 120 s et borne l’ensemble du flux, pas seulement l’intervalle entre fragments. Une nouvelle inférence directe a été exécutée via l’interface : 86 041 ms, 5/5 exactes, 322 fragments NDJSON conservés. Les échantillons de statut attestent la sortie encore partielle pendant le calcul ; le test vérifie que raw_output correspond exactement à la concaténation des message.content originaux. Le secours reste recommandé pour un créneau strict : sa réponse est chargée d’un coup, sans fausse génération progressive.

## Mesures de protection et état

- Une fenêtre glissante par couple essai/client conserve les requêtes pendant deux secondes. Seuil normal cinq, seuil agressif un. Le score reste une règle, sans apprentissage.
- Chaque scénario porte un run_id unique ; les vrais événements du middleware sont corrélés via X-Demo-Run. Une visite concurrente de l’archive utilise une autre fenêtre et ne modifie pas les métriques du scénario.
- Lecteur et moniteur : 3 requêtes, 3 réponses 200. Rafale : 9 requêtes, 5 réponses 200, 4 réponses 429. Faux positif : 3 requêtes, 1 réponse 200, 2 réponses 429 ; politique précédente restaurée.
- Sélectionner un autre trafic masque les résultats jusqu’au prochain essai. Modifier la politique efface aussi le dernier résultat. Préparer une étape efface son affichage et ses fenêtres, en conservant l’historique des requêtes. Réinitialiser, ou entrer dans une nouvelle expérience depuis l’archive, efface aussi cet historique. Chaque événement indique l’acte et le balisage concernés.
- Le dernier scénario est disponible dans status/export et retrouvé après rechargement de la page. Configuration et dernier scénario restent en mémoire : après redémarrage serveur, recharger et préparer une nouvelle expérience.
- Les détails sont repliés et l’iframe n’est monté qu’à l’ouverture de la source. Une opération verrouille les contrôles d’étape et les liens de navigation ; une opération concurrente reçoit 409.

## Contrôles exécutés

`make check` passe : Ruff, **35 tests pytest**, TypeScript, compilation Vite, isolation de deux serveurs réels, parcours Chromium, PDF et validation de livrables. Les tests couvrent notamment l’isolation des essais et de l’historique ; quatre tests supplémentaires vérifient une sortie partielle visible pendant une opération bloquée, la conservation d’un JSON invalide, l’assemblage NDJSON avec refus d’un flux incomplet, et les extraits de code réels. L’indisponibilité du modèle est testée sans inventer une réponse.

Le navigateur vérifie le parcours dans un onglet, la vue S, les deux résultats en comparaison, les contrôles inactifs absents, le chargement tardif de la source, l’attente/erreur réseau, reset/rechargement, faux positif et restauration de politique. À 1366×768 et 1920×1080, actions et résultats sont visibles sans défilement horizontal ; le JSON et les extraits de code ont leur propre défilement. Le navigateur vérifie l’identité entre sortie brute affichée et sortie API, ainsi que la consultation du JSON vide du classique après l’extraction IA. Le schéma Runner/Archive/Gatekeeper est centré ; le texte SECTEUR 042 est contenu dans son cartouche. Les captures du flux réel, du code et de la comparaison ont été inspectées. Aucun asset externe ni erreur JavaScript n’a été observé pendant ce parcours.

La ville en attente possède une animation lente ; les apparitions d’étape et de résultat sont brèves, avec retour visuel des boutons. Une vérification distincte contrôle que l’animation de transition se termine et que le mouvement réduit désactive l’animation. Aucun pourcentage d’inférence ni compteur de succès ne simule une mesure.

Les scripts Python modifiés de génération/validation passent Ruff et son contrôle de formatage. Un contrôle global de scripts/ signale trois erreurs de style E701/E702 déjà présentes dans scripts/check-lifecycle.py ; ce fichier inchangé reste à formater. Ce contrôle global ne fait pas partie de make check. make notes régénère les six supports ; Markdown/MediaWiki sont synchronisés. scripts/check-lifecycle.py a vérifié lancement, routes et arrêt propre de make demo et make presentation. make setup et make clean avaient été vérifiés avant cette refonte ; ils n’ont pas été réexécutés ici.

Le validateur contrôle les numéros, titres, durées, intervenants et sources, les cinq annonces enregistrées, les empreintes source/prompt, les liens documentaires, la taille PDF et l’absence de l’ancien qualificatif dans les fichiers actuels. Les entrées originales et l’historique Git restent préservés.

## Vidéo de secours

Capture finale réelle en 1920×1080, avec les transitions normales ; Acte II explicitement en mode enregistré. FFprobe confirme un MP4 H.264 sans audio, durée 300,90 s, taille 4 563 585 octets. Les étapes horodatées et les événements sont dans exports/demo-recording.json. Le cumul contient 21 requêtes : trois acquisitions pour les extractions et 18 requêtes de trafic, soit 15 HTTP 200 et 6 HTTP 429. Les actes 1, 2 et 3 sont présents dans l’historique. Le dernier essai ne montre que ses propres trois requêtes, une acceptée et deux limitées ; la politique normale est restaurée. Les images extraites à 100 s, 140 s et 261 s montrent le changement HTML, la comparaison 0/5 et 5/5 avec bandeau de secours, puis le faux positif isolé ; elles ont été inspectées. Le JSON réel est également montré entre les tableaux. La narration française est fournie dans demo/scenario-script.md.

## Film explicatif français

Essai distinct de la capture de secours : six scènes animées, narration française synthétisée localement avec Piper 1.8.0 / fr_FR-siwis-medium, et 14 sous-titres. Le MP4 final dure **62,083333 s**, pèse **2 425 296 octets**, en 1920×1080 à 24 images/s, H.264 avec audio AAC. Les images de chaque scène et deux images extraites du MP4 final ont été inspectées. Le bandeau « film explicatif · reconstitution » distingue cette animation d’une exécution du laboratoire. La scène IA cite le vrai résultat direct de 86,0 secondes ; le film n’attend pas cette durée et ne prétend pas effectuer une nouvelle inférence.

Les contrôles navigateur vérifient les six scènes, les 14 sous-titres, la lecture et la pause au clavier, le déplacement à la souris dans la chronologie, le mouvement réduit et l’absence d’erreurs JavaScript. FFmpeg décode entièrement le fichier sans erreur. Niveau audio moyen : −19,4 dB ; crête : −2,5 dB, sous la saturation. Ces contrôles ne remplacent pas une écoute humaine pour le naturel, la prononciation et le rythme. Le compte rendu est dans exports/animation-verification.json ; sources primaires, crédits et commandes sont dans video/README.md.

`make setup-animation` a été exécuté et a vérifié la voix par SHA-256. La synthèse locale et le rendu ont été exécutés séparément ; `make animation-fr` les enchaîne. Les sept paquets sont verrouillés dans video/requirements.txt, hors des dépendances du laboratoire. Aucun service cloud de génération, compte payant ou téléversement du projet n’a été utilisé. Le modèle téléchargé et son environnement restent hors Git.

## Versioning et retour arrière

Dépôt local créé dans bebop-protocol. Baseline : commit **26e4761**, tag **baseline-before-guided-ui**. Refonte sur **guided-demo-redesign** ; la première livraison guidée est repérée par **guided-demo-v1**, et l’ajout des sorties en direct par **live-output-v1**. L’essai animé français est repéré par **animation-fr-v1**. Les sources, documents, captures IA, PDF et vidéo sont versionnés ; dépendances, caches, secrets et bases de session sont exclus. Les commandes de consultation et de retour arrière sont dans README.md. Aucun distant, publication ou message externe n’a été créé.

## Actions humaines restantes

- Répéter à deux, vérifier le projecteur et préparer le secours selon la latence de la machine.
- Renseigner les coordonnées réelles des auteurs, régénérer MediaWiki puis remettre les documents selon les modalités du cours.
- Publier la synthèse sur Wiki AIR si demandé par le cours. Aucune publication automatique n’a été effectuée.
