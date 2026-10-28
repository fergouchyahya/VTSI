# Registre des affirmations

Les identifiants correspondent à source-registry.csv. Les résultats locaux ne sont pas des benchmarks de marché. Aucune statistique de part de marché, de précision générale, de coût monétaire ou de supériorité universelle n’est avancée.

| Affirmation substantielle | Sources / preuve | Emploi et limite |
|---|---|---|
| robots.txt décrit une politique pour robots, sans authentification ni contrôle d’accès | S01, section 3 | slides 1, 2, 3, 8, 13 ; ne conclut pas au droit de réutiliser |
| Beautiful Soup parse le HTML et permet des sélecteurs CSS | S03 | slides 2, 3, 4, 5, 12 ; la casse v2 vient de notre fixture |
| Playwright automatise les navigateurs | S04 | slides 3, 4, 7, 12 ; pas de compréhension sémantique native supposée |
| Crawl4AI propose une stratégie d’extraction LLM à schéma | S05 | slides 4, 6, 7, 12 ; fonction documentée, produit non testé |
| Firecrawl propose une extraction structurée ; sa page /extract oriente vers /agent | S06 | slide 12 ; pas de promesse de parité auto-hébergement/cloud |
| Les bot managers combinent plusieurs familles de signaux | S02, S07, S08 | slides 9 à 11 ; leur précision réelle n’est pas mesurée ici |
| Cloudflare documente heuristiques et ML supervisé ; offre dépend du plan | S07 | slides 11, 12 ; pas de confusion entre score de présence humaine et malveillance |
| AWS Bot Control propose labels, niveaux de protection et ML optionnel au niveau ciblé | S08 | slides 10 à 12 ; coûts non chiffrés |
| AWS documente WBA pour agents, avec contrainte de version du groupe | S08 | conclusion et notes ; identité ne vaut pas autorisation |
| CrowdSec sépare analyse de logs et remédiation | S09 | comparaison ; moteur ouvert, services annexes distincts |
| Ollama accepte JSON Schema dans format ; Pydantic revalide le JSON | S10, S20 | slides 4, 6, 7 ; ne garantit pas la vérité des champs |
| Une page peut porter une injection d’instructions | S11 | slides 7, 13 ; nettoyage et prompt ne prouvent pas l’immunité |
| La réussite d’un agent doit être évaluée avec sa conformité aux politiques | S12 (v7, 2026) | slides 6, 13, 14 ; aucun taux du papier réutilisé |
| WorkArena évalue des agents de navigation sur des tâches métier | S13 (v5, 2024) | distinction extracteur/agent ; pas benchmark actuel du 3B local |
| Données publiques et données librement réutilisables sont deux questions | S14, S15 | slide 13 ; principes juridiques, pas avis sur un cas réel |
| Le RGPD impose une base légale et la minimisation | S15 art. 5, 6 | slide 13 ; le consentement n’est pas l’unique base possible |
| Le producteur de base dispose de droits sur les extractions substantielles | S16 | slide 13 ; exceptions et autres droits à examiner |
| Présentation 20 min, démo 5 min, questions 5 min ; plan étendu à 14 contenus | PDF de cours p. 3, cahier des charges et choix explicite de l’utilisateur | le master demandait 12 contenus ; les deux ajouts pédagogiques sont documentés dans course-requirements.md |
| Cinq mêmes annonces pour les deux extracteurs, cinq champs | fixtures/records.json, app/main.py | paramètres du laboratoire ; même vérité sous v1/v2 |
| Seuil normal 5/2 s, agressif 1/2 s ; 9 requêtes de rafale | app/defender.py, app/scenarios.py | paramètres de scénario ; pas valeurs de production recommandées |
| Succès ou échec, latence, HTTP 200/429 | API /api/export et capture réelle fixtures/recorded-llm.json | exclusivement mesures locales, voir exports/verification.md |
| PDF inférieur à 2 000 000 octets | scripts/validate-project.py et fichier exporté | condition testée à chaque make check |

## Bases ajoutées au plan pédagogique

| Affirmation | Preuve | Emploi |
|---|---|---|
| Le crawling planifie des visites et le scraping extrait des champs ; Scrapy peut articuler ces responsabilités | S21, architecture : scheduler, downloader, spider et pipelines | contenu 02 ; exemple de graphe conceptuel |
| HTTPX est un client HTTP, Beautiful Soup un parser, Playwright un navigateur automatisé | S22, S03, S04 | contenu 04 ; outils complémentaires |
| HTTP échange des requêtes et réponses entre client et serveur | S23 | contenu 03 et notes |
| Les deux extracteurs traitent maintenant les cinq mêmes annonces | app/main.py, fixtures et tests | décision demandée, pas mesure de performance |
| Le plan étendu contient 14 contenus et reste à 1200 secondes | manifest et notes/rehearsal.md | deux ajouts autorisés par l’utilisateur |

## Incertitudes et affirmations exclues

- « L’IA résiste à tous les changements de page » : non démontré, exclu.
- « Un bot détecté est malveillant » : faux raccourci, exclu.
- « Un User-Agent ou X-Demo-Client authentifie un bot » : faux ; identités du simulateur déclaratives.
- « Le score local est une IA » : faux ; le laboratoire emploie des règles, aucun modèle défensif entraîné.
- « Les outils comparés ont été benchmarkés » : non ; seule notre chaîne locale est exécutée.
- Date de mise à jour des documentations vivantes : non indiquée lorsqu’elle n’est pas vérifiable.
- Generalisation d’une extraction exacte de cinq annonces : impossible sans corpus indépendant et perturbations multiples.
- EUR-Lex a renvoyé un contrôle anti-robot ; aucun contournement. Utilisation de CNIL et Légifrance pour les textes consultés.
