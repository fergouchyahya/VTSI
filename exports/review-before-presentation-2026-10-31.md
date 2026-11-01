cd bebop-protocol
make demo# Vérification avant présentation et remise

**Mise à jour après corrections :** les courriels ont été ajoutés, la date est maintenant le 2 novembre 2026, l’ancienne mention « IA sur 3 » a été corrigée et le contenu 02 comporte une animation. Le texte ci-dessous conserve les constats antérieurs à ces corrections. Pour préparer la séance, suivre la [checklist actualisée](../notes/before-session-2026-11-02.md).

## Audit initial conservé

Date : 31 octobre 2026. Périmètre : conformité aux consignes, contenu des livrables, rendu du PDF et fonctionnement de la démonstration. Les diapositives, la synthèse et les vidéos n’ont pas été réécrites pendant cet audit.

## Verdict

Le travail est solide et globalement conforme sur le fond, la structure et les formats. Les deux fichiers demandés existent. **La synthèse n’est pas encore prête à envoyer telle quelle : les coordonnées et courriels des auteurs manquent.** Une répétition humaine et la vérification du créneau exact restent nécessaires avant l’oral.

Le nouveau texte de consignes est conservé dans [teacher-instructions-2026.md](../research/teacher-instructions-2026.md). La lecture des consignes a été actualisée dans [course-requirements.md](../research/course-requirements.md).

## Conformité aux exigences

| Exigence | Constat | Statut |
|---|---|---|
| Synthèse et évaluation d’une technologie, positionnement et critique | Motivation, architecture, acteurs, comparaison, limites et perspectives présents | Conforme sur le contenu examiné |
| Binôme et passages de parole | Yahya et Matthieu identifiés ; séquence et répartition détaillées, 9:50 et 10:10 prévues | Préparé ; prestation non observée |
| Présentation convaincante avec discours répété | Argument cohérent, exemple filé, schémas et scripts complets | Supports prêts ; répétition humaine à effectuer |
| Reveal.js ou remarkjs de préférence | Présentation Reveal.js, notes et export PDF | Conforme |
| Créneau de 30–40 minutes selon la séance | Plan actuel : 20 minutes d’exposé + 5 de démo + 5 de questions = 30 minutes | Compatible avec un créneau total de 30 minutes ; ventilation de la séance à confirmer |
| Environ 10–12 transparents hors titre et documentation dans le PDF historique | 14 contenus, titre et deux pages de références = 17 pages | Écart à une recommandation approximative, documenté par deux ajouts pédagogiques ; pas une preuve de rejet |
| Démonstration d’un point saillant ; préenregistrement autorisé | Trois expériences locales, résultats observables, vidéo de secours présente | Parcours navigateur testé ; répétition de scène non observée |
| Titre, auteurs, coordonnées et courriels | Titre, noms et affiliation présents ; coordonnées/courriels absents et TODO explicite | À compléter avant l’envoi |
| Résumé français autour de 100 mots et mots-clés | 104 mots et mots-clés | Conforme |
| Abstract anglais autour de 100 mots et keywords | 105 mots et keywords | Conforme |
| Corps de synthèse autour de 1 500 mots | 1 486 mots hors intertitres et bibliographie selon le compteur du projet | Conforme |
| Références commentées et sources sur les diapositives | 23 références commentées dans la synthèse ; sources en pied de slides et deux pages documentaires | Présentes et traçables ; contrôle externe ponctuel seulement |
| Synthèse au format MediaWiki | Fichier avec titres, listes, liens et gras MediaWiki ; synchronisé avec le Markdown | Conforme au contrôle local ; rendu sur Wiki AIR non testé |
| PDF inférieur à 2 Mo | 1 738 968 octets, soit environ 1,74 Mo ; 17 pages paysage | Conforme, même avec le seuil strict de 2 000 000 octets |
| Sources des illustrations et droits | Inventaire des actifs, licences des polices et origine des schémas documentés | Attribution examinée ; pas un audit juridique indépendant |
| Envoi avant la séance aux enseignants et camarades | Deux pièces jointes identifiées ; aucun envoi réalisé dans cet audit | Action à faire |
| Rédaction sur Wiki AIR selon le PDF de cours | Fichier d’import prêt ; aucune preuve de publication fournie | Publication à réaliser ou à vérifier |
| Évaluation des autres exposés | Mentionnée dans les consignes | Participer au sondage pendant les autres présentations |

## Corrections et décisions avant l’envoi

### Prioritaires

1. **Renseigner les coordonnées et courriels réels des deux auteurs** dans [la synthèse Markdown](../synthesis/synthesis.md), puis lancer `make synthesis` pour régénérer le fichier MediaWiki. Supprimer la section TODO devenue inutile. Les adresses ne doivent pas être devinées à partir des noms.
2. **Confirmer la répartition du créneau de la séance.** Le texte fourni dit 30–40 minutes mais ne détaille pas exposé, démo et questions. Le plan actuel atteint 30 minutes en les additionnant. Il ne faut pas annoncer qu’un exposé de 20 minutes respecte une exigence éventuelle de 30–40 minutes d’exposé seul. Le titre et les transitions doivent être inclus dans la répétition réelle.
3. **Effectuer une répétition à deux au chronomètre**, avec le projecteur si possible. Les durées du manifeste sont des objectifs et ne prouvent pas la durée de votre prestation. Préparer une utilisation annoncée du mode enregistré si le modèle est trop lent.

### Petites corrections conseillées

- [research/comparison.md, ligne 15](../research/comparison.md) conserve « 5 annonces, IA sur 3 ». Cette mention est périmée : la capture et les tests actuels utilisent cinq annonces pour les deux extracteurs. Elle n’est pas reprise dans les deux fichiers à envoyer ; corriger ce document avant de partager le dossier complet.
- La couverture du PDF affiche le 28 octobre 2026. Si ce n’est pas la date prévue de l’oral, actualiser la date avant l’export final. Aucune date de séance n’a été fournie pour trancher.
- La vidéo de secours dure **300,90 secondes** et n’a pas de piste audio. Prévoir une narration en direct ; si la limite historique de cinq minutes est appliquée strictement, arrêter la lecture à cinq minutes ou retirer une à deux secondes en fin de fichier.
- Le tableau comparatif et les références sont les pages les plus denses. Aucun débordement observé ; vérifier leur lisibilité depuis le fond de la salle. Les références peuvent rester affichées pendant les questions.

## Ce qu’il faut envoyer

Destinataires : **les enseignants et les camarades**, selon le texte transmis. Échéance connue : **avant la séance**. Ni date précise, ni heure limite, ni adresse ou plateforme d’envoi ne sont indiquées.

| Pièce jointe demandée | Fichier actuel | Vérification avant envoi |
|---|---|---|
| Fiche de synthèse en MediaWiki | [synthesis.mediawiki](../synthesis/synthesis.mediawiki) | Compléter les contacts et régénérer depuis le Markdown |
| Présentation PDF de moins de 2 Mo | [presentation.pdf](presentation.pdf) | Vérifier la date et conserver la taille sous la limite après tout nouvel export |

Le Markdown, le site HTML, le code source et les vidéos ne sont pas demandés comme pièces jointes dans ce texte. La vidéo de secours reste utile pour l’oral ; l’ajouter à l’envoi est facultatif si un destinataire le demande. Un ZIP du dépôt n’est pas nécessaire pour satisfaire les deux formats demandés.

Le PDF de cours demande aussi une rédaction sur Wiki AIR. Publier la synthèse ou vérifier sa publication selon l’organisation du cours ; cela ne remplace pas l’envoi explicitement demandé dans le complément.

### Proposition de message, à envoyer après finalisation

Objet : Veille technologique — Scraping assisté par IA et détection des bots — Fergouch / Muller

Bonjour,

Vous trouverez en pièces jointes notre fiche de synthèse au format MediaWiki et le PDF de notre présentation « The Bebop Protocol — Scraping assisté par IA et détection des bots », en préparation de la séance du [date de la séance].

Bonne lecture,

Yahya Fergouch et Matthieu Muller

Ce message est un brouillon ; aucun envoi n’a été effectué.

## Contrôles réellement exécutés

- Lecture du PDF de cours de 14 pages et du complément transmis dans la conversation. Les deux copies du PDF de cours fournies dans le dossier ont la même empreinte SHA-256.
- Lecture de la synthèse et de sa version MediaWiki ; recomptage des deux résumés et du corps ; contrôle des références et de la présence des informations d’auteur.
- `make test` : Ruff, formatage backend, **35 tests pytest réussis**, TypeScript, compilation Vite, isolation de deux serveurs SQLite et parcours navigateur réussis.
- Le parcours navigateur vérifie notamment l’extraction classique, la mutation HTML, le rejeu réel enregistré, les sorties brutes, les réponses HTTP 200/429, le faux positif, les erreurs, le rétablissement de l’état et les 17 slides sur deux résolutions.
- `scripts/validate-project.py` : validation de présence, métadonnées, sources, durée déclarée, intégrité de la capture, synthèse et PDF réussie. Ce validateur ne vérifie pas l’envoi, la publication, les contacts complétés ou la durée humaine ; son succès ne suffit donc pas à déclarer le dossier remis.
- `scripts/sync-synthesis.py --check` : Markdown et MediaWiki synchronisés.
- PDF rendu en 17 images : toutes les pages examinées en planches, tableau comparatif et seconde page de références inspectés aussi en grand. Pas de découpe ni de débordement manifeste observé. Le PDF est resté identique pendant la vérification.
- Métadonnées FFprobe : vidéo de secours de 300,90 s / 4 563 585 octets ; film explicatif distinct de 62,08 s / 2 425 296 octets. Le film explicatif ne constitue pas une nouvelle exécution du laboratoire.

### Contrôle externe ponctuel de sources

Les versions, auteurs et dates bibliographiques de [ST-WebAgentBench v7](https://arxiv.org/abs/2410.06703v7) et [WorkArena v5](https://arxiv.org/abs/2403.07718v5) correspondent aux pages arXiv consultées. La page officielle [Firecrawl Extract](https://docs.firecrawl.dev/features/extract) présente bien Agent comme son successeur. La page [Cloudflare Bot scores](https://developers.cloudflare.com/bots/concepts/bot-score/) décrit un score de probabilité d’automatisation, ce qui est cohérent avec la prudence de la présentation sur le caractère malveillant d’un bot. Les 23 sources n’ont pas toutes été réauditées intégralement.

## Limites de l’audit

Pas de nouvelle inférence Ollama exécutée, pas d’écoute ni de répétition humaine, pas de test au projecteur, pas d’accès au Wiki AIR ou au canal de remise, pas de preuve d’envoi et pas de détection exhaustive de plagiat. Les constats de fonctionnement concernent les tests exécutés et les artefacts locaux examinés.
