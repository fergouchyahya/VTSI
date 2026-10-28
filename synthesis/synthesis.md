# THE BEBOP PROTOCOL — Scraping assisté par IA et détection des bots

**Auteurs :** Yahya FERGOUCH et Matthieu MULLER. **Affiliation :** Polytech Grenoble, INFO5, Veille Technologique.

## Résumé

Le scraping assisté par intelligence artificielle déplace l’extraction de données depuis des sélecteurs structurels vers une interprétation du contenu. Cette souplesse introduit toutefois des coûts de calcul, des erreurs sémantiques et des risques d’injection. Nous distinguons acquisition, extraction, validation et autorisation, puis confrontons ces étapes à une défense graduée contre les automatismes abusifs. Un laboratoire local, NEON ARCHIVE, conserve les mêmes annonces synthétiques pendant trois actes : lecture classique, mutation du document et limitation du débit. L’expérience illustre des mécanismes observables sans prétendre mesurer les solutions industrielles. L’analyse compare les couches du marché et examine fiabilité, faux positifs, protection des données et droits de réutilisation.

**Mots-clés :** scraping ; modèles de langage ; détection de bots ; limitation de débit ; validation.

## Abstract

AI-assisted scraping shifts data extraction from structural selectors toward an interpretation of page content. This flexibility introduces computational costs, semantic errors and prompt injection risks. We distinguish acquisition, extraction, validation and authorization, then examine layered responses to abusive automation. Our local laboratory, NEON ARCHIVE, preserves the same synthetic listings across three acts: conventional parsing, document restructuring and rate limiting. The experiment demonstrates observable mechanisms rather than benchmarking commercial protection systems. We compare tools according to their functional layer and deployment model. The analysis also addresses reliability, false positives, privacy and reuse rights, emphasizing that successful extraction does not establish permission to access or repurpose information.

**Keywords:** web scraping; language models; bot detection; rate limiting; validation.

## Synthèse

### Motivation : une frontière qui se déplace

Le Web expose simultanément des documents destinés à la lecture et des informations susceptibles d’être structurées par des programmes. L’essor des modèles de langage rend cette seconde opération accessible à partir de descriptions métier. La question ne se limite donc plus à récupérer une page : elle concerne la qualité du résultat et les conditions de son obtention. Un service peut vouloir accueillir un moteur de recherche tout en empêchant une collecte qui monopolise ses ressources.

Notre démarche de veille sépare trois plans : capacité technique, intention d’usage et autorisation. Le protocole robots.txt décrit des préférences adressées aux robots, sans constituer une authentification ou un contrôle d’accès [S01]. Cette distinction évite de confondre visibilité et permission. Pour la rendre observable, nous avons construit un site fictif plutôt que de solliciter une cible publique. L’objectif est d’expliquer les mécanismes, leurs dépendances et leurs limites, puis de situer les outils existants sans classement artificiel.

### Du parsing classique à l’extraction sémantique

Le crawling organise les visites ; le scraping extrait des champs. Un navigateur automatisé produit et manipule une représentation de page, tandis qu’un parser analyse une structure reçue. Beautiful Soup et Playwright correspondent ainsi à des couches différentes [S03, S04]. Une API documentée peut parfois fournir directement le contrat attendu et constitue une alternative à examiner avant de lire indirectement une interface destinée aux humains.

Un sélecteur CSS dépend des marqueurs choisis par le développeur. Si une classe disparaît, un extracteur insuffisamment vérifié peut produire silencieusement une liste vide. Un LLM peut associer des expressions telles que montant et rétribution à un même champ. Cette adaptation sémantique déplace la dépendance vers le contexte, les libellés et les capacités du modèle. Elle ne prouve pas une supériorité générale : des sélecteurs robustes ou une source structurée peuvent rester plus simples, et un modèle peut omettre ou inventer une valeur.

### Architecture et rôle effectif du modèle

Notre chaîne sépare acquisition locale, réduction du document, inférence, validation structurelle et comparaison au résultat attendu. Le modèle reçoit seulement le texte de la page et un schéma ; la vérité terrain est réservée à l’évaluation. Ollama permet de demander une sortie conforme à un JSON Schema [S10]. Une validation Pydantic contrôle ensuite les champs et les types [S20]. Cette succession ne garantit pas la vérité : un entier erroné peut rester parfaitement conforme au schéma.

Le contenu récupéré est traité comme une entrée non fiable. Supprimer les scripts réduit le bruit, sans éliminer une instruction hostile dans le texte visible [S11]. Notre modèle ne dispose d’aucun outil ni pouvoir de navigation. Il est donc un extracteur assisté, pas un agent autonome. La réponse brute, le texte source, les empreintes et les durées sont conservés afin de rendre chaque résultat inspectable et de distinguer clairement une inférence directe d’un rejeu.

Cette architecture facilite également le diagnostic. Un échec d’acquisition, un délai dépassé et une erreur de contenu ne doivent pas recevoir la même explication. Le journal doit préserver cette distinction pour permettre la reprise. La reproductibilité dépend enfin de paramètres explicites : modèle, document, schéma et configuration. Conserver ces éléments rend la discussion technique possible sans transformer une mesure ponctuelle en promesse de fiabilité.

### Cas local, usages et portée des mesures

NEON ARCHIVE contient cinq annonces et aucune donnée personnelle. Dans le premier acte, le parser classique extrait cinq champs par annonce sur une structure stable. Dans le deuxième, les valeurs restent identiques mais les éléments HTML changent ; le sélecteur volontairement fragile ne retrouve plus les annonces. Le modèle tente alors une extraction sémantique sur les cinq mêmes annonces, afin de conserver un périmètre de comparaison identique.

Cette construction montre une causalité locale, pas une robustesse statistique. Le corpus est petit et connu ; la mutation ne représente pas toutes les évolutions possibles d’un site. La comparaison stricte révèle omissions, doublons et valeurs modifiées, tandis que la latence rend visible le coût d’inférence. Si le modèle est indisponible, une exécution réelle enregistrée peut être relue et réévaluée. Le succès fonctionnel ne doit jamais être déduit d’une simple animation ou d’un objet JSON non vide.

### Détection : indices et incertitude

Un défenseur n’observe généralement pas directement l’intention du visiteur. Il combine des indices : fréquence des requêtes, succession de chemins, caractéristiques de session, navigateur et contexte réseau [S02]. Une forte fréquence peut correspondre à un abus, à un besoin légitime ou à une configuration défectueuse. Une empreinte technique peut être partagée ou imitée. L’accumulation de signaux ne supprime donc ni l’incertitude ni les enjeux de vie privée.

Des fournisseurs documentent des approches heuristiques et apprises, mais leurs scores nécessitent une interprétation propre au produit [S07, S08]. Notre laboratoire observe uniquement le débit et des identités synthétiques. Il ne capture ni réputation IP ni empreinte navigateur. Cette restriction est essentielle : présenter un en-tête déclaratif comme une preuve d’identité ferait disparaître artificiellement le problème étudié. Le score affiché est une formule à règles annoncée, distincte d’un classifieur entraîné ou d’une probabilité calibrée.

### Réponses graduées et faux positifs

La détection alimente une politique ; elle n’impose pas automatiquement un blocage. Observer permet de tester une hypothèse sans interrompre le service. Limiter le débit protège une capacité, tandis qu’une vérification ou un refus répond à d’autres niveaux de risque [S02]. Ces réponses ont des coûts : friction, accessibilité dégradée ou exclusion d’utilisateurs dont le comportement ressemble à une automatisation problématique.

Le troisième acte applique une fenêtre glissante sur des requêtes réelles. Une rafale synthétique produit des réponses HTTP 200 puis 429. Un moniteur bénéficie d’une exception purement déclarative, explicitement limitée au laboratoire. Un seuil agressif refuse aussi des requêtes d’un lecteur légitime par construction : c’est un faux positif potentiel. La politique précédente est ensuite restaurée. L’exemple ne permet pas d’estimer un taux d’erreur général ; il montre pourquoi une défense doit être évaluée aussi sur les accès qu’elle souhaite préserver.

Une évaluation sérieuse distinguerait aussi les conséquences des erreurs. Refuser un service essentiel et ralentir une simple consultation ne produisent pas le même dommage. Il faudrait donc définir les usages prioritaires, documenter les recours et mesurer le comportement après modification de la politique. Notre scénario ne couvre pas ces dimensions organisationnelles ; il les rend discutables à partir d’un refus effectivement observable.

### Marché : distinguer les couches

Comparer les solutions exige de définir le besoin. Beautiful Soup sert au parsing, Playwright à l’automatisation navigateur. Crawl4AI propose notamment une stratégie LLM facultative [S05]. Firecrawl documente une extraction structurée et oriente sa page Extract vers Agent [S06]. Ces offres ne sont pas interchangeables : acquisition, rendu, extraction et orchestration impliquent des responsabilités et des coûts différents. Nous ne supposons pas une parité complète entre service hébergé et installation locale.

Du côté défense, Cloudflare Bot Management et AWS WAF Bot Control décrivent des fonctions gérées dont le périmètre dépend de l’offre ou du niveau de protection [S07, S08]. CrowdSec sépare analyse de logs et composants de remédiation [S09]. Aucune de ces solutions n’a été benchmarkée ici. Les documentations attestent des fonctions annoncées, non une efficacité comparative indépendante. La sélection doit examiner déploiement, maîtrise des données, exploitation et coût des erreurs plutôt que juxtaposer des promesses commerciales.

### Éthique, données personnelles et droits

La faisabilité d’une extraction ne détermine pas sa licéité. Dans l’Union européenne, une réutilisation de données personnelles doit notamment respecter finalité, minimisation et base légale [S15]. Le consentement est une possibilité parmi plusieurs, et la disponibilité publique ne supprime pas les droits des personnes. La CNIL précise des garanties adaptées au moissonnage dans le contexte du développement d’IA [S14]. Cette analyse doit rester contextualisée et ne permet pas d’affirmer que toute collecte serait autorisée ou interdite.

Les droits sur les contenus constituent un autre plan. L’article L342-1 du Code de la propriété intellectuelle vise notamment les extractions et réutilisations substantielles d’une base protégée [S16]. Conditions d’usage, exceptions et autres droits nécessitent une analyse propre au cas considéré. Notre choix de données synthétiques et de cibles locales évite de prétendre résoudre un litige réel. Il préserve surtout la cohérence entre l’expérience technique et son périmètre annoncé.

Une conduite responsable concerne enfin les opérateurs de collecte eux-mêmes. Ils peuvent annoncer leur activité, limiter volontairement leur rythme, conserver une provenance et interrompre une tâche lorsque ses conditions ne sont plus réunies. Ces choix ne rendent pas automatiquement une collecte autorisée, mais ils permettent au responsable du service de discuter un accès négocié. L’optimisation technique doit rester subordonnée à ce cadre explicite et révisable.

### Évaluation et questions ouvertes

Les travaux sur les agents web invitent à regarder au-delà d’une sortie apparemment réussie. WorkArena formalise des tâches et leur évaluation fonctionnelle [S13]. ST-WebAgentBench distingue accomplissement et conformité aux politiques [S12]. Nous retenons cette séparation méthodologique sans transposer leurs résultats à notre extracteur, qui ne navigue pas de façon autonome. Un prochain protocole devrait varier pages, ambiguïtés, données absentes et instructions adverses sur un corpus indépendant.

La provenance champ par champ, la mesure du coût de calcul et l’identité vérifiable des robots constituent d’autres pistes. Une identité cryptographiquement vérifiée, telle que la WBA documentée par AWS, ne remplace toutefois pas la décision d’autorisation [S08]. Notre conclusion est donc conditionnelle : l’IA peut faciliter certaines extractions, et une défense graduée peut réguler des accès, mais chacune doit exposer ses erreurs. L’intelligence extrait ; la politique autorise. Leur articulation exige des preuves reproductibles plutôt qu’un vainqueur définitif.

## Références commentées

- **S01** — Martijn Koster; Gary Illyes; Henner Zeller; Lizzi Sassman. [Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html). IETF / RFC Editor, 2022-09. Consulté le 28/10/2026. robots.txt ne constitue pas une autorisation d’accès. Limite : Normatif ; ne règle pas la licéité des réutilisations.
- **S02** — OWASP Cheat Sheet Series. [Bot Management and Anti-Automation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Bot_Management_and_Anti-Automation_Cheat_Sheet.html). OWASP, s.d.. Consulté le 28/10/2026. Signaux multiples, limitation de débit et réponses graduées. Limite : Guide collectif ; pas un benchmark de produits.
- **S03** — Leonard Richardson. [Beautiful Soup Documentation](https://www.crummy.com/software/BeautifulSoup/bs4/doc/). Beautiful Soup, s.d.. Consulté le 28/10/2026. Parsing HTML et sélection CSS. Limite : Description fonctionnelle ; aucun classement de vitesse.
- **S04** — Microsoft / contributeurs Playwright. [Installation — Playwright Python](https://playwright.dev/python/docs/intro). Playwright, s.d.. Consulté le 28/10/2026. Automatisation de vrais navigateurs. Limite : Rendu et interaction ne constituent pas une extraction sémantique.
- **S05** — Crawl4AI contributors. [Extracting JSON (LLM) — LLM Strategies](https://docs.crawl4ai.com/extraction/llm-strategies/). Crawl4AI, s.d.. Consulté le 28/10/2026. Stratégie extraction LLM et schéma. Limite : Source fournisseur ; performances non vérifiées ici.
- **S06** — Firecrawl. [Extract](https://docs.firecrawl.dev/features/extract). Firecrawl, s.d.. Consulté le 28/10/2026. Extraction structurée ; /agent présenté comme successeur de /extract. Limite : Page commerciale ; maturité et parité auto-hébergée non présumées.
- **S07** — Cloudflare. [Bot scores](https://developers.cloudflare.com/bots/concepts/bot-score/). Cloudflare Developers, s.d.. Consulté le 28/10/2026. Heuristiques et ML supervisé ; fonctionnalités dépendantes du plan. Limite : Source fournisseur ; moteur Anomaly Detection annoncé en dépréciation.
- **S08** — Amazon Web Services. [AWS WAF Bot Control](https://docs.aws.amazon.com/waf/latest/developerguide/waf-bot-control.html). AWS Documentation, s.d.. Consulté le 28/10/2026. Niveaux Common et Targeted, labels, ML optionnel, authentification WBA. Limite : Source fournisseur ; options et version du groupe de règles à vérifier.
- **S09** — CrowdSec. [Introduction — CrowdSec Security Engine](https://docs.crowdsec.net/docs/intro/). CrowdSec Documentation, s.d.. Consulté le 28/10/2026. Moteur de logs, API locale et composants de remédiation. Limite : Architecture documentée ; ne pas assimiler à un classifieur LLM.
- **S10** — Ollama. [Structured Outputs](https://docs.ollama.com/capabilities/structured-outputs). Ollama Documentation, s.d.. Consulté le 28/10/2026. Champ format JSON Schema et validation Pydantic. Limite : Conformité de forme sans garantie de vérité.
- **S11** — OWASP Cheat Sheet Series. [LLM Prompt Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html). OWASP, s.d.. Consulté le 28/10/2026. Contenu récupéré non fiable, séparation données et instructions. Limite : Mesures de réduction du risque ; aucune défense universelle.
- **S12** — Ido Levy; Ben Wiesel; Sami Marreed; Alon Oved; Avi Yaeli; Nir Mashkif; Segev Shlomov. [ST-WebAgentBench: A Benchmark for Evaluating Safety and Trustworthiness in Web Agents](https://arxiv.org/abs/2410.06703v7). arXiv / ICLR 2026, 2026-06-04. Consulté le 28/10/2026. Évaluer accomplissement des tâches et conformité aux politiques séparément. Limite : v7 consultée ; benchmark agents, pas mesure de notre extraction.
- **S13** — Alexandre Drouin; Maxime Gasse; Massimo Caccia; Issam H. Laradji; Manuel Del Verme; Tom Marty; Léo Boisvert; Megh Thakkar; Quentin Cappart; David Vazquez; Nicolas Chapados; Alexandre Lacoste. [WorkArena: How Capable Are Web Agents at Solving Common Knowledge Work Tasks?](https://arxiv.org/abs/2403.07718v5). arXiv, 2024-07-23. Consulté le 28/10/2026. Distinction agent navigateur et extraction ; évaluation fonctionnelle. Limite : Résultats de 2024 non extrapolés aux modèles actuels.
- **S14** — CNIL. [La base légale de l’intérêt légitime : fiche focus sur les mesures à prendre en cas de collecte des données par moissonnage (web scraping)](https://www.cnil.fr/en/node/165783). CNIL, 2025-06-19. Consulté le 28/10/2026. Garanties de collecte et droits des personnes. Limite : Champ IA et données personnelles ; examen au cas par cas.
- **S15** — Parlement européen et Conseil de l’Union européenne. [Règlement général sur la protection des données — chapitre II](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre2). CNIL (reproduction du RGPD), 2016-04-27. Consulté le 28/10/2026. Articles 5 et 6 : finalité, minimisation et base légale. Limite : Reproduction par l’autorité ; EUR-Lex a bloqué la lecture automatisée.
- **S16** — République française. [Code de la propriété intellectuelle — Article L342-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006279247). Légifrance, 1998-01-01. Consulté le 28/10/2026. Droit du producteur de base sur extraction et réutilisation substantielles. Limite : Ne résume pas exceptions, jurisprudence ni tous droits applicables.
- **S17** — Hakim El Hattab / reveal.js contributors. [PDF Export](https://revealjs.com/pdf-export/). reveal.js, s.d.. Consulté le 28/10/2026. Export Chromium avec print-pdf et arrière-plans. Limite : Vérification locale nécessaire du rendu et du poids.
- **S18** — Hakim El Hattab / reveal.js contributors. [Speaker View](https://revealjs.com/speaker-view/). reveal.js, s.d.. Consulté le 28/10/2026. Notes aside et raccourci S, aperçu et chronomètre. Limite : Serveur HTTP local requis.
- **S19** — FastAPI contributors. [Middleware](https://fastapi.tiangolo.com/tutorial/middleware/). FastAPI, s.d.. Consulté le 28/10/2026. Interception des requêtes avant les routes. Limite : La politique du laboratoire est notre implémentation.
- **S20** — Pydantic contributors. [Models](https://docs.pydantic.dev/latest/concepts/models/). Pydantic Documentation, s.d.. Consulté le 28/10/2026. Validation des modèles et des sorties JSON. Limite : Validation structurelle distincte de validation sémantique.

- **S21** — Scrapy developers. [Architecture overview](https://docs.scrapy.org/en/latest/topics/architecture.html). Scrapy Documentation, s.d. Consulté le 28/10/2026. File de requêtes, scheduler, downloader, spider et séparation crawling/extraction. Limite : Architecture officielle ; Scrapy expliqué mais non installé dans la démo.
- **S22** — Encode / HTTPX contributors. [QuickStart — HTTPX](https://www.python-httpx.org/quickstart/). HTTPX Documentation, s.d. Consulté le 28/10/2026. Client HTTP, requêtes, réponses HTML et JSON. Limite : Documentation officielle ; pas de benchmark de débit.
- **S23** — MDN contributors. [Overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview). MDN Web Docs, s.d. Consulté le 28/10/2026. Échange requête/réponse entre client et serveur. Limite : Guide technique ; aucune nouvelle fonction de crawler supposée.

## Informations de dépôt à compléter

**TODO auteurs :** ajouter les coordonnées et courriels de Yahya FERGOUCH et Matthieu MULLER avant dépôt sur Wiki AIR. Ils n’ont pas été fournis et aucune adresse n’est inventée.
