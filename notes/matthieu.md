# Script de Matthieu

Support de répétition à approprier. Le discours, les pauses et les passages de parole doivent tenir dans les créneaux.

## 04. Un outil pour chaque couche.

**Intervenant : Matthieu. Durée : 1:20. Sources : S03, S04, S05, S10, S21, S22.**

### Script intégral

Ces opérations expliquent pourquoi les technologies ne sont pas toutes des alternatives directes. HTTPX est un client HTTP : il envoie une requête et reçoit une réponse. Il ne comprend pas à lui seul ce qu’est le montant d’une annonce.

Beautiful Soup analyse le HTML et permet de sélectionner ses éléments. Un sélecteur CSS désigne un élément par son type, sa classe ou d’autres propriétés. Scrapy organise la collecte de plusieurs pages et leur traitement. Playwright pilote un navigateur : il peut exécuter JavaScript et interagir avec une page lorsque son contenu l’exige.

Enfin, Ollama exécute notre modèle local pour interpréter le texte. Des outils comme Crawl4AI proposent aussi une stratégie d’extraction LLM. Dans notre projet, nous combinons directement HTTPX, Beautiful Soup et Ollama ; Scrapy est présenté comme un acteur du paysage, pas comme une dépendance installée.

Le choix commence donc par le besoin : obtenir la page, la rendre, parcourir des liens ou interpréter ses champs. Yahya, regardons maintenant la dépendance créée par un sélecteur.

### Transition

Passer la parole à Yahya pour montrer la fragilité du contrat de sélecteurs.

### Gestes et déclenchements

Lire chaque ligne comme une fonction suivie d’un exemple d’outil ; terminer sur les trois composants réellement utilisés dans la démo. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

HTTPX : acquisition de réponses HTTP [S22]. Beautiful Soup : arbre HTML et sélection [S03]. Scrapy : orchestration de visites et pipelines [S21]. Playwright : rendu et interaction navigateur [S04]. Ollama : inférence du modèle ; Crawl4AI expose une stratégie LLM facultative [S05, S10]. Un appel API JSON peut parfois fournir directement les champs.

### Question probable

Faut-il toujours lancer un navigateur ? — Non. Le HTML reçu ou une API peut suffire ; un navigateur répond au besoin de rendu ou d’interaction.

## 06. L’IA déplace la dépendance.

**Intervenant : Matthieu. Durée : 1:40. Sources : S05, S10, S12, S13.**

### Script intégral

Montant, rétribution et crédits proposés peuvent désigner la même information dans notre annonce. Le modèle peut associer ces expressions au champ montant sans connaître une classe CSS précise. C’est ici que nous utilisons l’IA.

La dépendance change : elle porte moins sur un chemin structurel fixe, davantage sur le texte disponible, le contexte et les capacités du modèle. Celui-ci peut omettre une annonce, confondre deux montants ou inventer une valeur plausible. L’interprétation sémantique doit donc être évaluée.

Nous demandons un objet JSON conforme à un schéma : identifiant, titre, secteur, entier et date. Ollama permet de contraindre cette forme. Mais un entier conforme peut être faux ; la vérification des faits reste une étape distincte.

Notre modèle reçoit les cinq mêmes annonces que le parser classique. Cette égalité rend les résultats plus faciles à comparer, sans constituer un benchmark représentatif de tous les sites.

Il faut enfin distinguer extracteur et agent. Un agent peut observer un navigateur, décider d’une action et recommencer. Les travaux WorkArena étudient cette famille de tâches. Notre modèle reçoit seulement du texte, sans outil ni choix d’adresse. Il propose des champs ; le programme contrôle ensuite le résultat.

### Transition

Revenir à la chaîne complète plutôt qu’à la seule inférence.

### Gestes et déclenchements

Pointer chaque synonyme puis la même clé JSON. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

Extraction sémantique : projection du texte vers des champs. JSON Schema contraint la structure, pas la justesse. Le modèle ne reçoit pas RECORDS, utilisé seulement après inférence.

### Question probable

Le JSON valide suffit-il ? — Non : valeurs fausses, doublons et omissions restent possibles.

## 07. Le modèle n’est qu’une étape.

**Intervenant : Matthieu. Durée : 1:35. Sources : S04, S05, S10, S11.**

### Script intégral

Le premier bloc acquiert une page autorisée. Son adresse est fixée sur la boucle locale ; le modèle ne peut pas la modifier. Le deuxième retire scripts, styles et éléments de navigation, puis borne le texte conservé. Ce nettoyage réduit le bruit, mais ne supprime pas une instruction hostile dans le contenu visible.

Le troisième bloc réalise l’inférence. Le modèle reçoit le texte des cinq annonces et le schéma, jamais notre vérité terrain. Une consigne traite la page comme une donnée non fiable. Aucun outil de navigation ou d’exécution n’est exposé.

Le quatrième bloc contrôle la forme avec Pydantic : champs, types, bornes et dates. Le cinquième compare chaque annonce aux données d’origine. Une omission, un doublon ou une valeur modifiée empêche un succès complet.

Cette séparation permet d’expliquer un échec : acquisition, délai, format ou contenu. Elle rend aussi possible une capture inspectable de l’entrée et de la réponse. Si nous utilisons cette capture en scène, nous l’annonçons comme une exécution enregistrée. La durée de lecture est séparée de la durée historique d’inférence.

### Transition

Relier l’architecture à la finalité des usages.

### Gestes et déclenchements

Suivre les cinq blocs ; insister sur la sortie du validateur. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

Le texte est borné à 12 000 caractères et 5 annonces pour l’IA. Les schémas interdisent les champs supplémentaires et bornent les montants. La réponse brute contient les compteurs de tokens et les durées Ollama.

### Question probable

Le nettoyage élimine-t-il les injections ? — Non ; les instructions dans le texte visible peuvent subsister. Le modèle n’a aucun outil.

## 08. Tous les bots ne se valent pas.

**Intervenant : Matthieu. Durée : 1:05. Sources : S01, S02, S14.**

### Script intégral

Automatisé ne signifie pas malveillant. Indexation, accessibilité, tests et supervision peuvent être utiles au site et à ses utilisateurs. Le service peut souhaiter accueillir ces activités.

La zone intermédiaire dépend de la charge, des conditions d’usage et de la réutilisation. Une collecte utile peut devenir problématique si elle monopolise la capacité disponible. Une saturation ou une extraction interdite pose une autre question.

Un nom de robot ou un navigateur complet ne tranche pas cette légitimité. robots.txt exprime une politique de collecte, sans authentifier le visiteur. Une visibilité publique ne règle pas les droits de réutilisation.

Dans notre laboratoire, l’intention est connue parce que nous écrivons les scénarios. Un service réel ne dispose pas directement de cette information. Yahya va maintenant présenter les indices observables.

### Transition

Passer la parole à Yahya pour les signaux de détection.

### Gestes et déclenchements

Parcourir le spectre sans attribuer une intention au seul rythme. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

L’étiquette de trafic décrit une intention fixée par le simulateur. Un User-Agent et X-Demo-Client sont déclaratifs ; leur confiance n’est acceptable que dans ce laboratoire.

### Question probable

Le moniteur serait-il autorisé en production ? — Pas sur cette seule déclaration ; il faut vérifier identité et permission.

## 12. Comparer des couches, pas des promesses.

**Intervenant : Matthieu. Durée : 1:55. Sources : S03, S04, S05, S06, S07, S08, S09.**

### Script intégral

Les lignes du tableau ne fournissent pas toutes la même fonction. Beautiful Soup parse un document ; Playwright rend et pilote un navigateur. Ils peuvent remplir leur rôle sans LLM. Il faut construire autour d’eux la collecte et la vérification métier.

Crawl4AI rassemble collecte et extraction, dont une stratégie LLM facultative. Projet ouvert et service hébergé doivent être distingués. Firecrawl documente une extraction structurée et présente Agent comme successeur de l’endpoint Extract. La fonction documentée ne garantit pas une parité complète entre déploiements.

Les dernières lignes concernent la défense. Cloudflare Bot Management combine heuristiques et apprentissage selon l’offre. AWS WAF Bot Control fournit règles et labels, avec des protections ciblées et une analyse ML optionnelle. CrowdSec distingue analyse de logs et composants appliquant les décisions.

Nous n’avons pas benchmarké ces produits. Nous n’annonçons donc ni meilleur taux, ni vitesse supérieure, ni prix comparable. Une documentation fournisseur décrit un périmètre ; l’efficacité indépendante demande d’autres preuves.

Le choix commence par la couche manquante : acquisition, rendu, extraction ou protection. Ensuite viennent le déploiement, les données transmises, l’exploitation et le coût des erreurs. Notre panorama sert cette grille de décision, plutôt qu’un classement unique.

### Transition

Annoncer le partage de la réflexion avec Yahya.

### Gestes et déclenchements

Lire par couche, pas toutes les cellules ; aucun classement de vitesse. Aucune animation manuelle nécessaire ; avancer une fois avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

Les fonctions et périmètres diffèrent. Firecrawl annonce /agent comme successeur de /extract. Le moteur Anomaly Detection précis de Cloudflare est annoncé en dépréciation. Pas de prix ni de benchmark local de ces produits.

### Question probable

Quel outil choisir ? — Définir d’abord la couche, le déploiement, les contraintes de données et les critères mesurables.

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

## 14. Pas de vainqueur définitif.

**Intervenant : Matthieu. Durée : 1:35. Sources : S02, S08, S12.**

### Script intégral

L’intelligence extrait : elle peut rendre une collecte moins dépendante de certains détails du HTML, à condition de vérifier le résultat. La politique autorise : elle définit des droits, budgets et arbitrages que la compréhension du texte ne remplace pas.

Une meilleure extraction ne supprime pas les limites d’accès. Une meilleure détection ne supprime pas les faux positifs. Les travaux sur les agents invitent justement à séparer réussite fonctionnelle et respect des politiques.

Les perspectives sont concrètes : provenance des champs, corpus de test variés et identité de robot mieux vérifiée. AWS documente une authentification cryptographique de robots ; même une identité prouvée doit recevoir une permission adaptée.

Dans notre expérience, les deux extracteurs traitent les cinq mêmes annonces. Nous comparerons exactitude et délai, puis observerons les décisions du serveur. Ces résultats restent propres à notre petit corpus.

Passons à la démonstration. Yahya opérera THE RUNNER ; je suivrai THE GATEKEEPER. Une archive, cinq annonces, trois épreuves : lire, s’adapter et réguler. Nous annonçons clairement le direct ou le secours enregistré pour tenir les cinq minutes.

### Transition

Découvrons NEON ARCHIVE, puis lançons les trois expériences dans le même onglet.

### Gestes et déclenchements

Pointer extrait puis autorise ; cliquer Découvrir NEON ARCHIVE à la fin, puis Commencer l’expérience depuis cette page. Les références restent accessibles avec la flèche droite. Avancer une fois avec la flèche droite ; aucune animation manuelle obligatoire.

### Explication technique et nuances

ST-WebAgentBench distingue accomplissement et respect des politiques ; pas de taux transféré à notre expérience. WBA documentée par AWS relève de l’identité, pas d’une permission universelle.

### Question probable

Que prouve l’expérience ? — Le fonctionnement de nos trois mécanismes locaux sur un corpus synthétique borné, pas une robustesse générale.
