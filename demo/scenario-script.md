# CASE FILE 042 — THE VANISHING INDEX

Durée : 5:00. Yahya joue THE RUNNER ; Matthieu analyse THE GATEKEEPER. Fiction annoncée, trafic local réel, ton professionnel.

Avant : `make demo`, /control en plein écran, `Réinitialiser`. Vérifier le modèle ou la capture réelle. Une seule personne clique à la fois.

| Horloge | Clics exacts | Dialogue et geste | Résultat / récupération |
|---|---|---|---|
| 00:00–00:30 | Montrer les trois chapitres | Yahya : « Nous devons retrouver des contrats dans NEON ARCHIVE. Tout est fictif et local. Que reste-t-il possible lorsque la page, puis la politique changent ? » Matthieu : « Je suivrai ce que le serveur accepte réellement. » | API connectée ; aperçu et traces réels. |
| 00:30–00:50 | Yahya : `Acte I`, `Lancer le scraper classique` | « Cinq annonces, cinq champs. Notre programme suit les classes de la page. » | 5/5, validation et durée mesurées. |
| 00:50–01:35 | Montrer tableau et traces | Matthieu : « Le vert vient d’une comparaison aux fixtures. La requête traverse bien le serveur. » Yahya : « C’est efficace tant que le contrat de structure tient. » | L’aperçu ajoute lui aussi des requêtes : pas de total fixe attendu. |
| 01:35–01:50 | Yahya : `Acte II`, `Tester les anciens sélecteurs` | « Les annonces restent identiques. Le HTML change : article devient section, les classes disparaissent. » Matthieu : « Zéro annonce retrouvée ne signifie pas zéro annonce publiée. » | 0/5, échec de complétude, archive v2. |
| 01:50–02:40 | `Lancer l’IA locale` **ou** `Mode secours`, annoncé | Direct : « Le modèle reçoit le texte de cinq annonces et un schéma, sans la vérité terrain. Observons le délai. » Secours : « Nous utilisons une exécution réelle enregistrée, comme l’indique le bandeau. Ceci n’est pas une nouvelle inférence. » | Le direct peut être lent ; choisir le secours dès le départ si la répétition dépasse le créneau. |
| 02:40–02:55 | `Source et réponse brutes` | Matthieu : « Vérifier la forme ne suffit pas. Cinq annonces exactes sur cet échantillon ne prouvent pas une robustesse générale. » Yahya : « Comprendre ne donne pas une permission. » | Montrer le résultat réel, même erroné. Sans modèle/capture : annoncer l’indisponibilité et expliquer la chaîne. |
| 02:55–03:15 | Matthieu : `Acte III`, `Activer la protection` | « Combien de requêtes accepte l’archive ? La politique locale tolère cinq accès en deux secondes. » | Protection active, nouvelles fenêtres. |
| 03:15–03:40 | `Lecteur ordinaire`, `Moniteur déclaré` | Yahya : « Le lecteur reste sous le budget. » Matthieu : « Le moniteur a une exception déclarative ; cela ne vérifie pas son identité en production. » | Des HTTP 200 réels. |
| 03:40–04:00 | `Scraper rapide`, `Voir les requêtes` | Matthieu : « La rafale reçoit d’abord des 200 puis de vrais 429. Le serveur limite un débit ; il ne lit pas une intention. » | Rafale : normalement 5 acceptées, 4 limitées. |
| 04:00–04:30 | `Montrer un faux positif` | Yahya : « Ce lecteur est légitime par construction. » Matthieu : « Le seuil agressif le limite pourtant. La politique précédente est restaurée. Notre score vient de règles, sans apprentissage. » | 200 / 429 / 429, faux positif potentiel explicite. |
| 04:30–05:00 | Arrêter les clics | Yahya : « La dépendance au DOM s’est déplacée vers un modèle à vérifier. » Matthieu : « La décision d’accès reste un arbitrage. Extraction intelligente ne signifie pas autorisation ; détection efficace ne signifie pas absence d’erreur. Discutons maintenant de ce que ces mesures prouvent. » | Questions : 5 minutes. |

Une inférence en cours verrouille les mutations : attendre sa fin ou son timeout avant le secours. Cliquer en boucle ne l’accélère pas. Les seuils servent la pédagogie, pas le dimensionnement d’un service réel.
