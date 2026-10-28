# Démonstration locale

Depuis la racine : `make setup`, `make demo`, puis http://127.0.0.1:8000/.

Un seul serveur FastAPI sert l’interface Vite compilée, l’archive cible, le middleware et Reveal.js. Aucun service cloud ni clé. Ollama est un processus séparé, facultatif pour I/III et pour le rejeu d’une capture réelle en II.

- Backend : `app/main.py`, archive, état, contrôle de concurrence et API.
- Cible : `/lab/archive` ; `/archive` affiche les mêmes données. Les deux traversent Gatekeeper.
- Extraction : Beautiful Soup à sélecteurs fixes ; ou véritable Ollama sur texte nettoyé et schéma JSON. Cinq annonces pour l’IA, cinq pour le classique.
- Défense : fenêtre glissante 2 s, seuil normal 5, seuil agressif 1. `X-Demo-Client` est une identité simulée et déclarative.
- SQLite : événements et résultats de la session ; reset via UI/API. L’état de configuration est en mémoire, donc commencer une séance par Réinitialiser.
- Interface : parcours accueil → slides → archive → démo guidée. Une seule étape est montée ; métriques propres au trafic sélectionné, détails repliés. `/api/status` fournit le dernier essai et les traces ; `/reports` garde le cumul.
- Corrélation : `X-Demo-Run` identifie les requêtes d’un essai et isole leur fenêtre de débit des visites ordinaires. Ce marqueur du laboratoire n’authentifie pas un client.
- Schéma : `id`, `titre`, `secteur`, `montant` entier et `date` ISO. Les clients JSON doivent utiliser ces noms.
- Sorties : le JSON classique, les fragments Ollama et les réponses HTTP sont affichés réellement ; les tableaux restent accessibles. L’acte II présente d’abord le changement HTML et le vrai code des sélecteurs.
- Observation : mesure et signale sans bloquer (200). Protection : renvoie 429 au-delà du seuil.
- Préparation IA : `make prepare-ai` ; capture enregistrée dans backend/fixtures/recorded-llm.json.

Voir [scenario-script.md](scenario-script.md), [backup-rehearsal.md](backup-rehearsal.md) et [../notes/technical-deep-dive.md](../notes/technical-deep-dive.md). Documentation API interactive : /api/docs. Les requêtes du laboratoire ne peuvent pas viser une URL saisie par l’utilisateur.
