# Vérification finale pour le 2 novembre 2026

Mise à jour réalisée le 31 octobre 2026 à partir des précisions de l’utilisateur. Les travaux antérieurs et les mesures historiques sont conservés dans [verification.md](verification.md). Le guide pratique de remise est la [checklist avant séance](../notes/before-session-2026-11-02.md).

## Modifications livrées

- Date du titre et de la synthèse : **2 novembre 2026**.
- Courriels fournis par l’utilisateur intégrés aux versions Markdown et MediaWiki, avec noms et affiliation existants. Le TODO auteur a été retiré.
- Contenu 02 remplacé par une trace visuelle pilotable : code JavaScript surligné, file d’URL, graphe de visites, HTML lu et tableau d’extraction.
- Le mini-site comporte trois pages en mémoire : index et deux fiches. Trois liens découverts donnent deux URL distinctes ; trois pages visitées produisent deux lignes avec les valeurs 420 et 180. Ces valeurs et compteurs résultent des opérations JavaScript du mini-exemple, sans requête réseau ni mesure de performance simulée.
- Lecture automatique à la demande, pause, progression par étapes et rejeu. La lecture s’arrête au changement de slide ou quand la page est masquée. En mouvement réduit, seuls les pas manuels sont proposés. Espace/Entrée sur les boutons conservent leur activation native sans déclencher la navigation Reveal.
- Le PDF affiche le graphe entièrement parcouru et les deux lignes. Les commandes de lecture y sont masquées : le PDF est un support statique.
- Script de Yahya, notes complètes et support imprimable synchronisés pour expliquer l’animation dans les 1:20 déjà allouées.
- Ancienne mention « IA sur 3 annonces » corrigée dans la comparaison documentaire. La démonstration principale reste sur les mêmes cinq annonces et conserve son mode de secours explicite.

## Contrôles et résultats

| Contrôle | Résultat observé |
|---|---|
| `make check` | Réussi : backend, TypeScript, compilation, isolation, navigateur, PDF, validateur et synchronisation |
| Backend | Ruff et formatage réussis ; **35 tests pytest réussis** |
| Animation dans Chromium | Dédoublonnage, visites, valeurs extraites, HTML sélectionné, remise à zéro, pause, fin de lecture et arrêt à la sortie de la slide contrôlés |
| Mouvement réduit | Lecture automatique désactivée ; progression manuelle testée |
| Clavier | Activation du bouton par Espace testée en conservant le contenu 02 affiché |
| PDF | **17 pages**, dont 14 contenus ; **1 740 301 octets**, sous 2 000 000 |
| Rendu | Captures navigateur intermédiaires/finales et pages PDF 1 et 3 inspectées ; mise en page lisible, sans débordement manifeste |
| Impression | Trace complète, deux lignes, commandes masquées ; date de couverture vérifiée dans le texte du PDF |
| Synthèse | Corps analytique de **1 486 mots** ; courriels exacts présents dans les deux formats ; aucun TODO auteur |
| Durée déclarée | **1 200 secondes d’exposé**, inchangées ; 2 224 mots de script |
| Sources | 23 références, dates de consultation historiques conservées |
| Vérification complémentaire | PDF réexporté et validé après la dernière retouche de texte ; scripts Python modifiés conformes à Ruff et à son formatage |

Le test navigateur ciblé est relancé après la correction clavier. Les résultats de navigation et d’animation sont également enregistrés dans `output/playwright/e2e-results.json` lors du test.

## Ce qui reste humain ou externe

- Répétition complète à deux, durée réelle, passages de parole, écoute et projecteur.
- Confirmation de la ventilation du créneau de 30–40 minutes si nécessaire ; le plan actuel totalise 30 minutes en incluant démo et questions.
- Relecture et validation des documents par les deux auteurs.
- Publication sur Wiki AIR et envoi des **deux pièces jointes** aux enseignants et aux camarades avant la séance du 2 novembre. Aucun envoi n’a été réalisé.
- Aucune nouvelle inférence Ollama ni nouvelle capture vidéo de la démo principale n’a été exécutée pour cette modification. La vidéo de secours historique reste sans audio et dure 300,90 secondes ; prévoir le commentaire et l’arrêt à cinq minutes si la limite est stricte.

## Documents de remise

1. [Fiche de synthèse MediaWiki](../synthesis/synthesis.mediawiki).
2. [Présentation PDF](presentation.pdf).

Pour tester l’animation : `make demo`, puis ouvrir `http://127.0.0.1:8000/presentation/#/2` et utiliser Lancer ou Étape suivante. Pour préparer l’intervention, suivre [quoi lire, répéter, valider et envoyer](../notes/before-session-2026-11-02.md).
