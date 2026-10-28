# Dossier technique pour l’oral

## Chemin d’une extraction

`/api/run` acquiert `/lab/archive` par HTTP sur 127.0.0.1 avec httpx, sans redirection ni URL paramétrable. Le middleware observe la requête avant de laisser exécuter la route. L’archive rend cinq annonces depuis la fixture, avec les mêmes valeurs sous deux balisages. Les deux méthodes acquièrent la même page de cinq annonces ; aucun sous-échantillon spécifique à l’IA n’est appliqué.

Le parser classique dépend volontairement de `article.listing`, `.title`, `.sector`, `.amount` et `time`. Sur v2, la sélection est vide. C’est un échec de complétude mesuré, même si `records: []` est un objet valide au niveau structurel.

L’extracteur IA retire les scripts, styles, navigation et pied de page avec Beautiful Soup, puis conserve au maximum 12 000 caractères. Le modèle reçoit texte et schéma, jamais la table des résultats attendus. Le montant est un entier sous la clé JSON `montant`, commune aux fixtures, au parser et au modèle. Le prompt déclare la page non fiable, et aucune fonction d’action n’est exposée. Ollama utilise `/api/chat`, `stream=true` dans la démo directe, `format` égal au JSON Schema, température nulle, contexte 4096, sortie bornée. Ces paramètres améliorent la reproductibilité sans garantir le déterminisme de tous les environnements. Le client lit le flux NDJSON ; chaque `message.content` est ajouté à la sortie brute visible. Le dernier fragment doit porter `done=true`. Les fragments originaux restent dans `provenance.raw_response.stream_chunks` ; `raw_output` est leur contenu concaténé, sans réécriture. La préparation de secours conserve son appel non progressif (`stream=false`).

Pydantic refuse les champs supplémentaires, valide les identifiants, types, bornes et dates. Le comparateur exige une égalité des cinq champs, détecte doublons et omissions et rapporte `correct/expected`. Cette exactitude stricte par annonce n’est pas une métrique de généralisation. La durée utilisateur englobe l’acquisition et l’inférence ; les durées Ollama restent disponibles séparément.

## Capture réelle et secours

`fixtures/recorded-llm.json` contient le texte source, son empreinte SHA-256, le prompt envoyé, son empreinte, le nom du modèle, l’horodatage généré par Ollama et la réponse brute. Le rejeu relit la page actuelle, vérifie son empreinte, revalide le JSON et recalcule la comparaison. Il affiche un bandeau de secours. Ce n’est pas une nouvelle inférence ; la durée de lecture et la durée historique sont distinguées.

La première tentative à froid avait dépassé l’ancien délai de 65 s ; une préparation avec délai 240 s a permis une vraie capture de 78 343 ms. Le délai direct par défaut est désormais 120 s, appliqué à l’ensemble du flux avec `asyncio.timeout`. Une nouvelle inférence directe a réussi en 86 041 ms, cinq annonces exactes ; Chromium a observé sa sortie encore partielle, puis les 322 fragments complets. Voir exports/verification.md pour les mesures finales. Les horodatages sont ceux des horloges système et ne constituent pas une attestation externe. Le fichier de provenance rend l’essai inspectable, pas cryptographiquement certifié.

## Fenêtre glissante du défenseur

![Flux conceptuels des requêtes, sans métrique de performance](../presentation/assets/diagrams/request-flow.svg)

Pour chaque couple (identifiant d’essai, identité synthétique), une deque conserve les instants monotones des requêtes. `X-Demo-Run`, généré pour chaque scénario, permet d’isoler les fenêtres et de corréler les vrais événements HTTP. Une visite de l’archive hors scénario utilise une autre fenêtre ; ce marqueur ne constitue pas une authentification. À chaque accès, les instants âgés d’au moins deux secondes sont retirés, puis la requête courante est ajoutée. Le seuil normal est cinq ; le seuil agressif est un. Au-delà du seuil, le mode protection renvoie 429 et Retry-After ; l’observation journalise sans bloquer. Les requêtes refusées sont comptées, ce qui peut prolonger le dépassement si le client insiste.

Le score affiché est `min(100, round(50 * nombre / limite))`. C’est un indice à règles, pas une probabilité ni une IA. Le moniteur bénéficie d’une exception déclarative pour illustrer une politique d’accès ; elle serait trivialement imitable en dehors du simulateur. Aucun fingerprint, IP reputation ou authentification forte n’est prétendu.

Le scénario agressif utilise temporairement une autre règle pour trois requêtes d’un lecteur dont l’intention est légitime par construction. La politique précédente est restaurée dans un bloc finally. Ce faux positif potentiel montre un arbitrage, pas un taux de faux positifs estimé sur la population.

## État, concurrence et mesure

SQLite stocke événements et résultats. `/api/status` fournit les compteurs agrégés réels, les derniers événements et `operation`, interrogés par polling toutes les 200 ms pendant une opération et 650 ms au repos. `operation` contient identifiant, phase, journal horodaté, événements corrélés et `raw_output`. Un scénario publie ses réponses HTTP après chaque requête puis son rapport final. Une extraction classique publie le JSON sérialisé par Pydantic ; une inférence publie ses fragments réels avant validation. Le texte partiel ou invalide est conservé en cas d’échec. Le rejeu charge la réponse historique en une fois. `/api/explanation` lit les deux vrais balisages, le fichier Python du parseur et le texte nettoyé envoyé au modèle ; aucun exemple inventé ne remplace le code exécuté. Une seule opération administrative d’extraction/scénario est autorisée à la fois ; une seconde reçoit 409. Réinitialiser efface événements, résultats et fenêtres mais conserve les fixtures et la capture authentique. Le dernier scénario expose `run_id`, `duration_ms`, `requests`, `allowed`, `blocked` et ses `events`. Il est disponible dans status/export et effacé par préparation, reset ou changement de politique. La sélection d’un autre trafic masque le résultat précédent jusqu’au prochain essai. Le cumul des requêtes reste disponible dans les rapports, y compris après changement d’étape. Chaque événement conserve son acte et son balisage. Seul le reset complet, également déclenché par Commencer l’expérience depuis l’archive, efface cet historique. L’iframe n’est monté qu’après ouverture des détails de source ; ses visites réelles restent hors des métriques du scénario. Le dernier essai et la configuration sont en mémoire ; après arrêt du serveur, repartir d’un état neuf.

Les scénarios ont des tailles et intervalles fixés, mais la durée murale dépend de la machine. Les tests du moteur utilisent une horloge contrôlée ; les tests intégrés traversent le vrai middleware ASGI ; les E2E traversent le serveur et le navigateur. Aucun appel au modèle n’est simulé hors des tests unitaires explicites.

## Portée de sécurité

Bind sur 127.0.0.1, vérification d’hôte et d’origine des mutations, refus des URLs Ollama hors boucle locale, pas de redirection de la cible. Il s’agit d’un laboratoire mono-utilisateur, sans authentification d’administrateur et sans capacité de défense distribuée. Ne pas le publier en l’état. Ce périmètre découle de l’expérience demandée, non d’une promesse de protection de production.

## Références techniques

S01–S02 : politique et défense. S03–S05 : parsing, navigateur et extraction. S07–S11 : fonctions fournisseurs, schémas et injection. S12–S13 : évaluation des agents. S19–S20 : middleware et validation. Liens et annotations dans research/annotated-bibliography.md.
