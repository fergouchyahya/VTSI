# Comprendre le projet et essayer la démonstration

## La question étudiée

**Un scraper assisté par IA peut-il retrouver des informations lorsque la page change, et comment le site peut-il réguler ses accès sans gêner des lecteurs légitimes ?**

Un scraper est un programme qui lit une page et transforme son contenu en champs : titre, secteur, montant, date. Ici, nous voulons collecter les annonces de NEON ARCHIVE. THE RUNNER désigne le programme de collecte ; THE GATEKEEPER désigne la règle de protection du serveur. Ce sont les deux points de vue du même cas.

## Les trois observations recherchées

| Expérience | Ce qui change | Ce que l’on observe | Ce que l’on peut conclure |
|---|---|---|---|
| I : lecture classique | Rien : le HTML est stable, la protection est désactivée | Les sélecteurs retrouvent 5 annonces exactes | Le programme fonctionne avec la structure pour laquelle il a été écrit. |
| II : adaptation | Le balisage HTML change, les annonces restent les mêmes | L’ancien sélecteur retourne 0 annonce ; un LLM tente de retrouver les 5 mêmes annonces à partir de leur texte | Une extraction sémantique peut réussir sur cette mutation précise, avec un délai et une vérification indispensables. |
| III : accès | Le site active une limite de débit | Un lecteur lent passe ; une rafale reçoit des 429 ; un seuil agressif gêne aussi un lecteur légitime | La politique d’accès protège une capacité mais peut produire des erreurs. |

Nous ne démontrons pas que l’IA est toujours meilleure, ni qu’elle contourne une protection. Le sélecteur est volontairement fragile. Le petit échantillon ne mesure pas la robustesse générale. La défense emploie des règles, sans modèle appris.

## Essayer, clic par clic

Depuis le dossier `bebop-protocol`, lancer `make demo`, puis ouvrir **http://127.0.0.1:8000/**. Choisir **Commencer la présentation**, avancer jusqu’au dernier contenu, puis **Découvrir NEON ARCHIVE** et **Commencer l’expérience**. Le menu **Parcours** permet aussi de retrouver directement une page. Garder ce terminal ouvert ; Ctrl+C arrête le serveur.

### Acte I : comprendre le succès initial

1. L’entrée depuis l’archive prépare l’étape 1. **Réinitialiser** permet de recommencer.
2. Cliquer **Lancer le scraper classique**.
3. Lire la **Sortie brute en direct** : le vrai JSON apparaît avec son journal HTTP et le verdict 5/5. Le parseur classique est rapide : sa réponse arrive en une fois.
4. Cliquer **Tableaux et mesures** : cinq annonces dont chacun des cinq champs correspond à la source. **JSON brut ↗** permet de revenir à cette sortie.
5. Pour approfondir, ouvrir **Détails · source, réponse et mesures**, puis **Voir le HTML et la page source**. L’aperçu est chargé seulement à cette demande ; le scraper a réellement demandé la page au serveur.

Le sélecteur cherche notamment `article.listing` et `.title`. Il connaît l’emplacement structurel du contenu, comme une adresse dans un document.

### Acte II : comprendre ce qui casse et ce que l’IA apporte

1. Cliquer **Changer la structure →** : l’archive passe en structure v2 et les résultats précédents sont effacés.
2. Lire les deux extraits HTML réels. v1 contient `article.listing` et `.title`, v2 contient `section.dispatch` et `h2 > em`. Le code Python reste inchangé : ses sélecteurs ne trouvent plus de correspondance. Ouvrir le vrai code et le texte envoyé au modèle si besoin, puis **J’ai compris, tester →**.
3. Cliquer **Tester les anciens sélecteurs**. Attendu : **0/5**. Les annonces sont encore publiées, mais leurs anciennes classes HTML ont disparu.
4. Cliquer **Lancer l’IA locale** pour une nouvelle inférence Ollama. Le calcul peut prendre plusieurs dizaines de secondes. Attendre le résultat ou son délai maximal.
5. Pour essayer rapidement la suite, choisir **Mode secours** : il relit une véritable inférence enregistrée, signalée par un bandeau. Ce clic ne lance pas une nouvelle inférence.
6. Les fragments de JSON s’affichent au fur et à mesure de leur réception réelle. Le résultat est annoncé seulement après validation ; le JSON partiel peut être incomplet. Avec le secours, le texte enregistré est relu d’un coup.
7. Cliquer **Tableaux et mesures**, puis lire le résultat sur **les cinq mêmes annonces**, la durée et les erreurs éventuelles. Ouvrir **Détails · source, réponse et mesures** pour voir le texte fourni et la réponse. Le résultat classique reste visible à côté du résultat IA. Le bouton **JSON brut ↗** de chaque carte permet de relire séparément la sortie vide du classique et celle du modèle. **Revoir le HTML** revient à l’explication.

Le modèle doit comprendre que « rétribution » correspond au champ `montant`. Il reçoit le texte et le schéma, sans les réponses attendues. Le programme vérifie ensuite la forme du JSON et l’exactitude de ses valeurs. Cinq annonces exactes constituent un résultat sur cet échantillon ; ce n’est pas une garantie universelle.

### Acte III : comprendre la décision du serveur

1. Cliquer **Réguler les accès →**, puis **Activer la protection**. L’extraction disparaît de la vue ; seul le test d’accès est affiché.
2. Choisir **Lecteur ordinaire** dans **Trafic à tester**, puis **Lancer cet essai** : des requêtes espacées restent sous le seuil, elles reçoivent des **200**.
3. Choisir **Moniteur déclaré**, puis **Lancer cet essai** : ce scénario représente un robot accepté par une convention du laboratoire. Son nom déclaré ne prouve pas une identité réelle.
4. Choisir **Scraper rapide**, puis **Lancer cet essai** : neuf requêtes rapprochées traversent la même route ; les premières passent, puis le serveur répond **429**.
5. Choisir **Faux positif**, puis **Lancer cet essai** : le seuil devient temporairement plus sévère et limite un lecteur légitime. La politique précédente est restaurée après le scénario.

La **Sortie brute en direct** affiche chaque réponse HTTP effectivement reçue, puis le rapport JSON final. **Tableaux et mesures** montre les compteurs et la frise après l’essai.

**Observer**, dans **Ajuster la politique**, signifie mesurer et signaler les dépassements sans bloquer : toutes les pages restent servies en HTTP 200. **Protéger** applique le seuil et peut renvoyer 429. On peut lancer le même trafic sous les deux politiques pour comparer.

**200** : la page est servie. **429** : trop de requêtes selon la politique courante. **Faux positif** : un accès que l’on souhaite accepter est limité. Les compteurs portent sur l’essai affiché : trois requêtes pour le lecteur, le moniteur ou le faux positif, neuf pour la rafale. Changer de trafic efface l’affichage ; les rapports conservent le cumul. Les visites de l’archive sont exclues de ces compteurs d’essai.

## Pourquoi une vidéo de secours ?

La démonstration normale reste interactive. La vidéo permet de raconter l’expérience si le serveur ou le matériel tombe en panne ; la capture IA enregistrée permet de tenir le créneau quand le calcul local prend plus d’une minute. Ce sont deux secours distincts et annoncés. Aucune vidéo ne constitue une nouvelle inférence, et la vidéo fournie n’a pas de narration audio : le [dialogue du scénario](scenario-script.md) reste à dire par les intervenants.

## Le rôle de chaque diapositive

14 contenus, plus la couverture et deux pages de références. La diapositive 07 est l’ancienne 05 : le pipeline IA corrigé.

| N° | Ce que l’on explique |
|---|---|
| 01 | L’objectif : extraire des annonces après un changement de page, puis comprendre les limites d’accès. |
| 02 | Crawling : quelles pages visiter ? Scraping : quels champs extraire ? |
| 03 | Requête HTTP, réponse HTML ou API, rendu éventuel, extraction et vérification. |
| 04 | Les rôles de HTTPX, Beautiful Soup, Scrapy, Playwright et d’un extracteur LLM. |
| 05 | Pourquoi un sélecteur dépendant des classes casse après mutation du HTML. |
| 06 | Comment le modèle associe des libellés à des champs, avec un risque d’erreur. |
| 07 | Acquisition, nettoyage, inférence, validation de forme et vérification des faits. |
| 08 | Les usages utiles, ambigus et abusifs de l’automatisation. |
| 09 | Les indices de détection ; seul le débit est réellement mesuré dans la démo. |
| 10 | Autoriser, observer, limiter, vérifier ou bloquer. |
| 11 | Les erreurs de décision, dont les faux positifs. |
| 12 | Comparaison des produits selon leur couche et leur mode de déploiement. |
| 13 | Exactitude, vie privée, accès et droits de réutilisation. |
| 14 | Conclusion, découverte de NEON ARCHIVE puis lancement de l’expérience de cinq minutes. |

Le choix initial de trois annonces IA limitait le temps d’inférence ; il a été remplacé par cinq pour les deux méthodes. Le modèle reçoit maintenant le même contenu et les mêmes champs que le parser. La capture livrée est une véritable inférence sur ces cinq annonces. Utiliser le secours annoncé lorsque le direct est trop lent pour la scène.

Pour développer l’oral : [script complet](../notes/full-script.md). Pour le code : [dossier technique](../notes/technical-deep-dive.md).
