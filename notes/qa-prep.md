# Questions et réponses préparées

1. **Votre IA réussit-elle mieux que Beautiful Soup ?** Sur notre changement de classes volontaire, elle peut réussir là où le sélecteur choisi échoue. Nous n’avons pas comparé des stratégies robustes sur un corpus représentatif ; aucune supériorité générale n’est établie.
2. **Avez-vous vraiment exécuté un modèle ?** Oui : intégration HTTP Ollama, réponse brute et provenance enregistrées. L’écran distingue direct, indisponible et exécution enregistrée. Consulter exports/verification.md pour les essais et latences.
3. **Pourquoi cinq annonces pour les deux méthodes ?** Pour comparer un même jeu de données et les mêmes champs. La limite initiale de trois pour raccourcir l’inférence a été abandonnée ; le secours authentique préserve le rythme de scène.
4. **Le modèle voit-il les réponses attendues ?** Non. Il reçoit uniquement le texte de la page, les consignes et le schéma. Le comparateur accède aux fixtures après l’inférence.
5. **JSON Schema empêche-t-il les hallucinations ?** Il limite la forme. Une valeur inventée peut satisfaire tous les types. Notre comparaison sémantique la signale.
6. **Une instruction dans l’annonce peut-elle détourner le modèle ?** C’est possible. Nettoyage, séparation des instructions et absence d’outils réduisent certaines conséquences ; aucune résistance complète n’est démontrée.
7. **Quel est le coût ?** Calcul local et temps d’attente ; aucun coût cloud requis. Les durées et compteurs de tokens de cet essai sont consultables. Pas de prix de marché ni extrapolation monétaire.
8. **Détectez-vous réellement les empreintes ou les IP ?** Non. Ces signaux sont expliqués conceptuellement. Notre moteur utilise le nombre de requêtes et des identités synthétiques explicites.
9. **Le score est-il du ML ?** Non. C’est une formule déterministe à règles. L’IA réelle est dans l’extraction, pas dans notre défense.
10. **Comment reconnaissez-vous un moniteur légitime ?** Par convention du simulateur. En production, cette simple déclaration serait insuffisante ; identité vérifiée et autorisation doivent être séparées.
11. **Pourquoi un HTTP 429 plutôt qu’un 403 ?** Ici la règle limite temporairement le débit. Un refus d’autorisation serait un autre problème et une autre politique. Retry-After donne un délai de reprise.
12. **Comment prouvez-vous un faux positif ?** L’intention du lecteur est fixée dans le scénario ; le seuil agressif lui refuse des requêtes. C’est un exemple potentiel, pas une mesure de précision réelle.
13. **Le dénominateur du score est-il une probabilité ?** Non, c’est la limite de la fenêtre. La formule est visible dans le dossier technique et les signaux apparaissent dans les logs.
14. **robots.txt suffit-il à protéger ?** Non, RFC 9309 n’en fait pas un contrôle d’accès. Authentification et autorisation restent nécessaires pour une ressource sensible.
15. **Peut-on scraper légalement une page publique ?** Aucun verdict général. Examiner base légale si données personnelles, droits d’auteur/base, conditions et contexte. Nos sources sont S14–S16, pas un avis juridique sur un site.
16. **Pourquoi ne pas utiliser Cloudflare ?** L’objectif est d’expliquer une règle observable localement, pas de réimplémenter un bot manager. Les couches, signaux et capacités diffèrent fortement.
17. **Les résultats scientifiques cités sont-ils actuels ?** Les versions exactes figurent au registre : WorkArena v5 de 2024 et ST-WebAgentBench v7 de 2026. Aucun taux historique n’est transposé à nos modèles.
18. **Que tester ensuite ?** Un corpus indépendant, mutations variées, champs ambigus, données manquantes et instructions adverses ; puis coût des erreurs d’accès sur trafic légitime.
19. **Pourquoi une esthétique de fiction ?** Elle maintient la continuité du cas tout en distinguant clairement données synthétiques et faits sourcés. Illustrations et interface sont originales, sans visuel ni musique de la série.
20. **L’authentification WBA résout-elle tout ?** Elle aide à prouver une identité ; elle ne définit pas les droits de cette identité. Notre moniteur déclaratif ne l’implémente pas.

21. **Quelle différence entre crawling et scraping ?** Le premier organise les pages à visiter, le second extrait des champs. Notre cible est connue ; la découverte multi-pages n’est pas implémentée dans le laboratoire.
22. **Scrapy et Playwright font-ils la même chose ?** Scrapy orchestre notamment des visites et pipelines ; Playwright pilote le navigateur. Ils peuvent se combiner selon le besoin.
