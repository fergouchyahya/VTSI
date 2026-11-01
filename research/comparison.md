# Comparaison raisonnée des solutions

Fonctions documentées au 28/10/2026, **aucun benchmark comparatif exécuté**. Aucun prix chiffré : plans, quotas et licences des composants évoluent. « Ouvert » n’implique ni hébergement gratuit ni modèle gratuit.

| Solution | Couche | Rôle de l’IA | Déploiement / économie | Limite de comparaison | Source |
|---|---|---|---|---|---|
| Beautiful Soup | Parser HTML/XML | Aucun LLM requis | Bibliothèque libre, exécution locale | Acquisition et rendu à fournir | S03 |
| Scrapy | Collecte multi-pages | Aucun LLM requis | Framework ouvert, exécution locale | Rendu JavaScript et interprétation métier à choisir | S21 |
| Playwright | Automatisation navigateur | Aucun LLM requis | Projet ouvert, navigateurs locaux | Ne produit pas seul le schéma métier | S04 |
| Crawl4AI | Collecte et extraction | Stratégie LLM disponible, facultative | Bibliothèque ouverte ; service hébergé également présenté | Coût et choix du modèle séparés | S05 |
| Firecrawl | API collecte/extraction/agent | Extraction à schéma, /agent annoncé comme successeur de /extract | Offre managée ; périmètre d’auto-hébergement à vérifier | Source commerciale ; parité non présumée | S06 |
| Cloudflare Bot Management | Gestion des bots au réseau | Heuristiques et ML supervisé | Service propriétaire, fonctions selon plan | Score bot ne prouve pas malveillance ; pas testé | S07 |
| AWS WAF Bot Control | Groupe de règles géré WAF | ML optionnel au niveau Targeted | Service managé AWS, tarification distincte à consulter | Configuration et version conditionnent les fonctions | S08 |
| CrowdSec Security Engine | Analyse de logs et remédiation | Scénarios de détection ; pas de LLM supposé | Moteur ouvert, services et offres complémentaires | Besoin d’un composant de remédiation | S09 |
| Notre laboratoire | Extracteur + middleware | Ollama pour extraction seulement | Boucle locale, calcul et modèles préinstallés | 5 mêmes annonces pour les deux extracteurs ; règles simplifiées | Code et capture locale |

## Choisir selon le besoin

Pour un site stable sous contrôle, le parser simple est une base raisonnable. Lorsque la structure fluctue, il faut d’abord examiner API, contrat de données et sélecteurs robustes ; l’IA est une option à évaluer avec un corpus de vérité. Pour protéger un service, l’observation et la limitation au niveau applicatif peuvent commencer modestement. Une gestion multi-sites, les défis navigateur et le renseignement réseau relèvent d’un périmètre différent. Ce sont nos recommandations d’ingénierie, pas des classements tirés d’un benchmark.

## Vigilance de veille

Cloudflare annonce la dépréciation du moteur Anomaly Detection et ne prend plus de nouveaux clients pour celui-ci [S07] : ne pas présenter ce moteur précis comme une nouveauté disponible universellement. AWS documente Web Bot Authentication, conditionnée notamment à la version du groupe géré [S08]. Firecrawl oriente sa page Extract vers Agent [S06]. Conserver les dates de consultation et revérifier ces offres avant une présentation ultérieure.
