# État de l’art : extraire, agir et réguler

Veille arrêtée au **28 octobre 2026**. Priorité aux normes, autorités publiques, documentations officielles et articles de recherche. Les documents fournisseurs décrivent des fonctions, pas une efficacité indépendante. Les articles sont lus pour leur méthode ; leurs résultats historiques ne servent pas à classer les produits actuels.

## A. Acquisition et extraction

Le crawling choisit et parcourt des liens. Le scraping transforme des pages en champs exploitables. Une API documentée peut donner directement ces champs. Beautiful Soup intervient après acquisition du HTML [S03]. Playwright rend et pilote un navigateur lorsque le contenu ou l’interaction l’exige [S04]. Les couches peuvent se combiner : un navigateur n’est ni un crawler complet ni un extracteur sémantique.

Dans une architecture de crawler comme Scrapy, un ordonnanceur entretient les prochaines requêtes ; les réponses sont traitées par un spider, qui produit des éléments et de nouvelles visites [S21]. HTTPX assure la couche requête/réponse [S22], selon le modèle client-serveur de HTTP [S23]. Notre démonstration utilise une adresse connue et n’exécute pas de parcours multi-pages.

## B. Où l’IA intervient

Un LLM peut associer des expressions différentes à un schéma, classer des passages ou synthétiser des textes. Crawl4AI expose une stratégie d’extraction LLM [S05]. Firecrawl documente extraction et évolution vers un agent [S06]. Le terme « agent » ajoute une boucle d’observation, de décision et d’action ; notre modèle local ne dispose d’aucun outil et ne choisit aucune URL. La collecte pour RAG alimente ensuite un index de recherche ; elle ne se confond pas avec la génération de réponse.

## C. Fiabilité et coûts

Un sélecteur est explicite, facile à inspecter, mais dépend du contrat de structure choisi. Une extraction sémantique peut changer la nature de cette dépendance, sans la supprimer. Le modèle dépend des libellés, du contexte conservé et de son entraînement. Une sortie conforme au JSON Schema [S10] peut contenir des faits faux. Nous séparons parsing, validation de forme [S20] et comparaison à la vérité terrain. Les erreurs incluent omissions, valeurs modifiées et doublons. La latence inclut acquisition et inférence ; le temps serveur Ollama et son nombre de tokens sont conservés dans la réponse brute. Aucun prix ni ratio universel n’est annoncé.

La page est une entrée hostile possible. Supprimer scripts et menus réduit le bruit mais ne supprime pas une instruction malveillante présente dans le texte [S11]. Absence d’outils, URL fixe et validation limitent les conséquences de cette injection ; ce ne sont pas des preuves de résistance.

## D. Intention et autorisation

Indexation, accessibilité, tests et supervision peuvent justifier une automatisation ; exfiltration, saturation et contournement d’une règle contractuelle appellent une analyse différente. La finalité, le consentement ou une autre base légale, les droits et la charge comptent davantage que l’étiquette « bot » [S01, S14, S15]. L’archive ne contient que des fictions sans personnes réelles.

## E–F. Signaux et réponses

Débit, séquence de chemins et caractéristiques de session peuvent alimenter une décision. Les empreintes navigateur et la réputation réseau ajoutent des signaux, avec possibilités d’imitation et enjeux de vie privée [S02]. Cloudflare documente des moteurs heuristiques et supervisés [S07] ; AWS décrit plusieurs niveaux de Bot Control [S08]. Le risque de faux positif demande une évaluation sur trafic légitime. Observer, limiter, proposer une vérification ou bloquer sont des choix de politique, et non les sorties inévitables d’un score.

Notre défense est une fenêtre glissante par identifiant de test. Elle ne mesure ni empreinte, ni réputation IP, ni intention réelle. Le seuil agressif limite intentionnellement un lecteur à l’intention connue du simulateur : un faux positif potentiel devient observable, sans prétendre construire une matrice de confusion représentative.

## G. Marché

Voir [comparison.md](comparison.md). Les axes utiles sont la couche fonctionnelle, la maîtrise du déploiement, le rôle exact du LLM et la responsabilité opérationnelle. Les services managés ne sont pas comparables à une bibliothèque de parsing sur une unique échelle de performance.

## H. Droit et éthique

Voir [ethics-legal.md](ethics-legal.md). robots.txt exprime une politique de collecte ; authentification, droit de réutilisation et base légale relèvent d’autres mécanismes et textes.

## I. Questions ouvertes et recherche

WorkArena [S13, 2024] rend explicites des tâches et des critères fonctionnels pour agents de navigation. ST-WebAgentBench [S12, version 2026] distingue accomplissement et respect des politiques. Ces travaux motivent notre séparation entre succès d’extraction et droit d’accès ; ils ne prouvent pas que notre petit corpus soit représentatif. Les pistes utiles sont la provenance champ par champ, la reproductibilité sur pages perturbées et l’identité authentifiée des robots. AWS documente déjà WBA [S08] : prouver une identité ne suffit toujours pas à accorder une permission.

## Prochaine évaluation proposée

Constituer un corpus indépendant avec synonymes, annonces absentes, ambiguïtés monétaires et instructions hostiles ; comparer sélecteurs robustes, règles sémantiques et plusieurs LLM. Fixer le schéma, l’environnement et la politique d’acceptation avant la mesure. Publier précision par champ, taux d’omission, latence et coût de calcul, puis tester séparément la décision d’accès. Cette expérience n’a pas été exécutée dans ce projet.
