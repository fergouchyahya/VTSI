# Script de Yahya

Support de répétition à approprier. Le discours, les pauses et les passages de parole doivent tenir dans les créneaux.

## 01. Qui a les clés du Web ?

**Intervenant : Yahya. Durée : 0:50. Sources : S01, S02.**

### Script intégral

Nous voulons récupérer les annonces d’un site. Le programme sait les lire aujourd’hui, mais la page peut changer demain. Le service peut aussi décider que nos requêtes deviennent trop nombreuses. Ce sont les deux problèmes qui vont guider notre présentation.

THE RUNNER désigne le collecteur. THE GATEKEEPER désigne la protection du site. Nous suivrons la même archive pendant trois expériences : extraction classique, adaptation au nouveau HTML, puis limitation du débit.

Notre objectif est de comprendre où l’IA peut aider, comment vérifier son résultat et pourquoi elle ne décide pas des permissions. Commençons par distinguer les opérations souvent regroupées sous le mot scraping.

### Transition

Introduire la différence entre parcourir des pages et en extraire des champs.

### Gestes et déclenchements

Pointer les deux flèches ; pause de 3 secondes sur la question. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

Accès HTTP, autorisation et réutilisation sont trois niveaux distincts. Un 200 décrit une réponse technique, pas une licence.

### Question probable

Si le site est public, pourquoi limiter ? — Capacité, politique et droits peuvent limiter une lecture automatisée.

## 02. Explorer les pages, extraire les champs.

**Intervenant : Yahya. Durée : 1:20. Sources : S01, S03, S21.**

### Script intégral

Un site peut publier des centaines de fiches. Le crawling commence par une adresse : regardez la file d’URL et le code surligné. Nous visitons l’index, découvrons trois liens, puis gardons seulement deux adresses distinctes. Le doublon ne crée pas une troisième fiche à visiter. La première adresse sort de la file et sa page devient la page en lecture.

Le scraping commence lorsque cette fiche est disponible. Les sélecteurs h2 et .amount lisent le titre et le montant dans le HTML. Ces valeurs deviennent une ligne du tableau. Nous visitons ensuite la seconde fiche et ajoutons sa ligne : trois pages ont été visitées, mais seulement deux fiches ont produit des données. Parcourir les liens et extraire les champs sont donc deux responsabilités différentes.

Cette trace exécute un mini-site en mémoire, sans requête réseau. Elle explique les étapes ; elle ne mesure pas notre laboratoire principal, qui connaît déjà son adresse cible. Des outils comme Scrapy peuvent réunir ces responsabilités, tout en conservant une politique de périmètre et de rythme.

### Transition

Suivre maintenant une des fiches découvertes : comment la transformer en données ?

### Gestes et déclenchements

Lancer la trace sur la diapositive 02, puis commenter la file, le lien dupliqué écarté, les pages visitées et les deux lignes extraites. Utiliser Étape suivante pour ralentir, Pause pour arrêter ou Rejouer pour recommencer. En mouvement réduit, utiliser les étapes manuelles. La flèche droite quitte la slide et interrompt la lecture. Passer à la slide suivante après la trace ; quitter la slide interrompt sa lecture.

### Explication technique et nuances

Le JavaScript manipule réellement une file, un ensemble de visites et trois pages HTML en mémoire. DOMParser lit le HTML, les liens sont dédoublonnés, puis h2 et .amount produisent les deux lignes. Aucun appel réseau ni mesure de performance n’est simulé. Dans Scrapy, le scheduler, le downloader et le spider organisent ces responsabilités [S21]. L’export PDF montre le graphe entièrement visité et les deux résultats, sans commandes interactives.

### Question probable

Peut-on scraper sans crawler ? — Oui : si les pages sont connues, il suffit de les acquérir puis d’en extraire les champs.

## 03. Du document aux données.

**Intervenant : Yahya. Durée : 1:10. Sources : S01, S03, S04, S23.**

### Script intégral

Suivons maintenant une fiche. Le programme envoie une requête HTTP et reçoit une réponse. Elle peut contenir du HTML ou directement des données si une API adaptée existe. Une API documentée est une option à examiner en premier.

Si le contenu utile apparaît seulement après exécution de JavaScript, il peut être nécessaire de rendre la page dans un navigateur. Cette étape n’est pas systématique.

Ensuite, l’extracteur retrouve les champs demandés et les transforme en données structurées. Ici, nous voulons un identifiant, un titre, un secteur, un montant et une date. Le dernier bloc vérifie que le résultat correspond au besoin.

Une réponse reçue ne signifie donc pas une extraction réussie. Et un résultat non vide ne garantit pas son exactitude. Matthieu va situer les technologies qui interviennent dans cette chaîne.

### Transition

Passer la parole à Matthieu pour situer les outils par fonction.

### Gestes et déclenchements

Suivre de gauche à droite ; définir crawling avant scraping. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

Crawler : ordonnancement de visites. Renderer : exécution navigateur. Parser : arbre HTML. Extracteur : projection sur un schéma métier. RAG : recherche de contexte pour génération.

### Question probable

Pourquoi ne pas utiliser une API ? — C’est une option prioritaire si elle existe et répond au besoin.

## 05. Un changement de DOM suffit.

**Intervenant : Yahya. Durée : 1:05. Sources : S03.**

### Script intégral

À gauche, notre annonce appartient à un élément article portant la classe listing. Le titre porte la classe title. Le scraper suit ces indications comme une adresse dans le document.

À droite, les annonces sont identiques, mais le HTML utilise une section dispatch, un en-tête et une liste de définitions. Le chemin attendu n’existe plus. Notre sélection retourne donc une liste vide, alors que les annonces sont toujours publiées.

Cette fragilité concerne le sélecteur choisi. Un développeur pourrait le corriger, employer des attributs stables ou exploiter une API. Nous avons volontairement choisi un contrat cassant pour rendre le problème visible.

La question devient alors : peut-on retrouver le sens d’un champ sans connaître sa classe CSS ? Matthieu va expliquer le rôle précis du modèle.

### Transition

Passer la parole à Matthieu pour expliquer ce que le sens apporte à l’extraction.

### Gestes et déclenchements

Pointer listing et title, puis leur absence à droite. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

Le sélecteur article.listing .title dépend de classes et du type de nœud. La fixture v2 garde les valeurs mais remplace ces marqueurs ; aucun changement des cinq enregistrements.

### Question probable

La démonstration est-elle biaisée ? — Oui, le sélecteur cassant est intentionnel et annoncé ; ce n’est pas une comparaison avec les meilleurs extracteurs classiques.

## 09. Détecter, c’est croiser les indices.

**Intervenant : Yahya. Durée : 1:30. Sources : S02, S07, S08.**

### Script intégral

Partons de la requête. Le premier indice est le rythme : combien de requêtes arrivent dans une fenêtre et à quels intervalles ? C’est ce que notre middleware mesure réellement. Une fréquence élevée peut menacer une capacité, mais un lecteur qui recharge une page peut aussi produire une rafale.

Le parcours donne du contexte : quels chemins, dans quel ordre, avec quelle continuité de session ? Une régularité peut révéler une automatisation utile ; une irrégularité ne prouve pas l’humanité.

Des solutions industrielles utilisent aussi des caractéristiques de navigateur et de réseau. Une empreinte décrit des propriétés techniques ; la réputation exploite des observations antérieures. Ces signaux peuvent être partagés ou imités, et leur collecte pose des questions de vie privée.

Cloudflare et AWS documentent plusieurs familles de signaux. Notre moteur ne les reproduit pas : les identités du simulateur sont des étiquettes déclaratives, sans fingerprint réel.

Nous devons donc connaître la provenance des observations et évaluer leurs erreurs. La décision d’accès reste une politique appliquée à des indices imparfaits.

### Transition

Faire suivre les signaux par les réponses possibles.

### Gestes et déclenchements

Pointer les deux familles réellement observables puis les deux conceptuelles. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

La fréquence est calculée sur une fenêtre glissante monotone de 2 s. Aucun signal IP, TLS ou canvas n’est capturé. Les autres familles du diagramme sont conceptuelles.

### Question probable

Pourquoi ne pas utiliser seulement une IP ? — Elle peut être partagée, changer et ne prouve pas une intention.

## 10. La réponse peut être graduée.

**Intervenant : Yahya. Durée : 1:25. Sources : S02, S08.**

### Script intégral

Une fois un comportement observé, plusieurs réponses sont possibles. Autoriser accepte un accès jugé adapté. Observer permet de tester une règle avant de gêner les utilisateurs.

Limiter protège une capacité. Notre serveur refuse temporairement l’excès avec HTTP 429 et indique un délai de réessai. Cela ne qualifie pas la personne de malveillante ; cela signifie que son budget de requêtes est dépassé.

Une vérification peut aider à lever une ambiguïté, mais ajoute une friction et peut poser des problèmes d’accessibilité. Nous la présentons comme option conceptuelle, sans implémenter de challenge. Bloquer constitue une réponse plus contraignante à un risque jugé inacceptable.

Notre mode observation signale les dépassements sans les refuser. Le seuil normal du laboratoire est cinq requêtes dans deux secondes. Cette valeur rend l’expérience lisible ; elle ne dimensionne pas un service réel. Nous montrerons ensuite comment une règle plus sévère peut gêner un lecteur légitime.

### Transition

Relier le seuil aux erreurs de décision.

### Gestes et déclenchements

Parcourir les cinq niveaux ; rappeler que challenge est conceptuel. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

HTTP 429 signifie Too Many Requests. Retry-After renseigne un délai de réessai ; le client respectueux doit adapter son rythme. Les requêtes refusées restent dans la fenêtre du laboratoire.

### Question probable

Pourquoi compter les requêtes bloquées ? — Pour continuer à observer une rafale ; cela influence la reprise et doit être explicité.

## 11. Un score n’est pas un verdict.

**Intervenant : Yahya. Durée : 1:30. Sources : S02, S07, S08.**

### Script intégral

L’IA défensive peut apprendre des relations entre caractéristiques de requêtes et étiquettes de trafic. Cloudflare décrit une approche supervisée ; AWS propose une analyse apprise dans certaines protections ciblées. Ce rôle diffère du LLM qui extrait nos annonces.

Un score doit être interprété selon sa définition. Notre score local est une formule à règles, sans entraînement et sans calibration probabiliste.

La matrice distingue quatre cas. Un abus limité est un vrai positif ; un abus autorisé est un faux négatif. Un accès légitime limité est un faux positif. Autoriser ce lecteur est le résultat souhaité dans l’autre catégorie. Le schéma est conceptuel, sans chiffres prétendument représentatifs.

Déplacer le seuil modifie les erreurs acceptées. Une politique sévère peut gêner davantage de lecteurs utiles. Il faut donc mesurer ce coût sur une population réaliste.

Nous illustrons un seul faux positif potentiel : l’intention du lecteur est légitime par construction, mais son rythme dépasse le seuil agressif. C’est un exemple de compromis, pas une estimation de la précision industrielle.

### Transition

Passer la parole à Matthieu pour le panorama des solutions.

### Gestes et déclenchements

Pointer la case faux positif ; tracer mentalement un déplacement de seuil. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

Faux positif : accès légitime limité ; faux négatif : abus autorisé. Précision = VP/(VP+FP), rappel = VP/(VP+FN), dénominateurs à vérifier. Notre score = min(100, arrondi(50×compte/limite)), sans calibration.

### Question probable

Le score local est-il du machine learning ? — Non. Aucun jeu d’entraînement ni modèle défensif appris n’est utilisé.

## 13. Trois exigences à tenir ensemble.

**Intervenant : Yahya / Matthieu. Durée : 2:00. Sources : S01, S11, S12, S14, S15, S16.**

### Script intégral

[Yahya, première minute] Nous devons tenir ensemble trois exigences. L’exactitude demande de contrôler ce qui a été extrait et ce qui a été oublié. La vie privée demande de limiter les signaux collectés, leur conservation et leur usage. L’accès utile demande de ne pas traiter tous les visiteurs atypiques comme des adversaires.

Ces objectifs peuvent entrer en tension. Ajouter des caractéristiques de navigateur peut enrichir une détection tout en augmentant la collecte. Durcir une règle peut réduire une charge tout en excluant un lecteur. Et confier le texte à un modèle peut introduire des erreurs ou une injection. Notre choix local réduit certaines conséquences, sans démontrer une protection universelle. Matthieu, comment poser la limite juridique ?

[Matthieu, deuxième minute] Il faut séparer accès technique et droit de réutilisation. robots.txt n’est ni un dispositif d’authentification ni une licence générale. Les conditions du site, les droits sur les contenus et la situation concrète restent à examiner.

Pour des données personnelles, le RGPD impose notamment une finalité, une base légale et la minimisation. Le consentement n’est pas la seule base possible. La CNIL précise des garanties de moissonnage dans le contexte du développement d’IA. Les droits du producteur de base peuvent aussi concerner des extractions substantielles. Nous présentons ces principes, sans qualifier un cas litigieux. Ici, toutes les annonces sont synthétiques et aucune cible publique n’est interrogée.

### Transition

Matthieu conclut après la minute juridique partagée.

### Gestes et déclenchements

Pointer les trois sommets ; handoff oral après une minute. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

Injection de prompt : la page mêle données et instructions adverses. RGPD art. 5 et 6 : principes et bases légales. CPI L342-1 : extraction/réutilisation substantielle, sans résumer toutes exceptions.

### Question probable

Tout scraping est-il illégal ? — Aucune réponse universelle ; examiner finalité, données, droits, contrats et exceptions.

Diapositive partagée : Yahya prononce la première minute, Matthieu la seconde.
