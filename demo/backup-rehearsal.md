# Préparer les secours

- `make setup`, `make demo`. Tester sans Wi-Fi après installation : assets, scripts et dépendances sont locaux.
- Vérifier /api/model. `make prepare-ai` lance une vraie inférence avec délai long et actualise la capture ; à faire avant la scène.
- `Mode secours` relit la capture, vérifie l’empreinte du texte, revalide le JSON et affiche un bandeau. Durée historique et durée de lecture sont distinctes.
- La vidéo est un secours matériel ou logiciel ; elle ne remplace pas la démonstration interactive. La capture IA est un autre secours, pour la latence du modèle.
- `make record-demo` capture cinq minutes de navigateur en 1080p. L’acte II utilise explicitement une vraie exécution enregistrée. FFmpeg produit un MP4 ; sinon le WebM est conservé avec commande de conversion.

| Panne | Réaction |
|---|---|
| Modèle froid ou CPU lent | Préparer avant la scène ; choisir et annoncer le secours dès le début de l’acte II. |
| Timeout en direct | Afficher l’échec, attendre le déverrouillage puis annoncer et cliquer le secours. |
| Ollama arrêté | Actes I et III fonctionnent ; la capture reste disponible. |
| Capture absente ou empreinte différente | Le rejeu refuse. Expliquer le pipeline et annoncer l’impossibilité, sans résultat inventé. |
| JSON ou valeurs incorrects | Montrer les erreurs : la conformité du schéma ne prouve pas l’exactitude. |
| API arrêtée | Bandeau explicite ; relancer `make demo`, puis `Réinitialiser`. |
| Port occupé | Arrêter son propre serveur avec Ctrl+C ou choisir `BEBOP_PORT=8001 make demo`. Ne pas tuer un service inconnu. |
| Clics simultanés | Une opération à la fois ; attendre les boutons réactivés. |
| Projecteur indisponible | PDF local vérifié ; vidéo locale si elle a été effectivement générée. |

Le serveur interactif s’arrête par Ctrl+C. Les serveurs de test et capture sont arrêtés automatiquement. Les rapports JSON permettent de relire les mesures.
