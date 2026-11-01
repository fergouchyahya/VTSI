# Préparer la séance du 2 novembre 2026

## Déjà corrigé

- Date de la couverture : **2 novembre 2026**.
- Courriels et affiliation dans les deux synthèses : Yahya.Fergouch@etu.univ-grenoble-alpes.fr et Matthieu.Muller@etu.univ-grenoble-alpes.fr.
- Contenu 02 : animation pilotable de crawling/scraping, source HTML et code surlignés, file d’URL et tableau de résultats. Vue complète et fixe dans le PDF.
- Ancienne mention « IA sur 3 annonces » corrigée dans la comparaison : les deux extracteurs de la démonstration principale traitent les mêmes cinq annonces.

## 1. Quoi lire, dans cet ordre

| Priorité | Document | Objectif de lecture |
|---|---|---|
| Indispensable, chacun | [Yahya](yahya.md) ou [Matthieu](matthieu.md) | S’approprier son propos, les gestes et les transitions ; expliquer sans lire intégralement |
| Indispensable, ensemble | [Guide de compréhension](../demo/guide-comprendre.md) | Savoir ce que les trois expériences montrent et ce qu’elles ne prouvent pas |
| Indispensable, ensemble | [Scénario de démo](../demo/scenario-script.md) puis [secours](../demo/backup-rehearsal.md) | Maîtriser les clics, le dialogue, les résultats attendus et les réactions aux pannes |
| Indispensable, ensemble | [Questions préparées](qa-prep.md) | Pouvoir répondre sur les cinq annonces, les limites du LLM, les règles de défense et les faux positifs |
| Avant envoi, tous les deux | [Synthèse](../synthesis/synthesis.md) | Valider les noms, courriels, formulations, sources et conclusion du document effectivement remis |
| Pour approfondir | [Dossier technique](technical-deep-dive.md) et [comparaison des solutions](../research/comparison.md) | Comprendre les composants et justifier les choix face aux questions techniques |

## 2. Quoi revoir à l’oral

Être capable d’expliquer les points suivants avec ses propres mots :

- **Crawling** : découvrir et planifier des URL ; **scraping** : extraire des champs des pages disponibles.
- Dans l’animation, trois pages sont visitées mais deux fiches donnent des lignes. Le lien dupliqué ne crée pas une troisième fiche. Il s’agit d’un mini-site en mémoire, distinct du laboratoire principal.
- Dans le laboratoire principal, le classique et l’IA lisent **les mêmes cinq annonces**. Une mutation volontaire des classes CSS fait échouer les anciens sélecteurs ; cela ne démontre pas une supériorité générale de l’IA.
- Un JSON valide peut contenir des valeurs fausses : distinguer conformité de forme et exactitude.
- Le LLM effectue l’extraction ; **la défense locale est un moteur à règles**, sans apprentissage automatique.
- **200** signifie que la page est servie ; **429** indique une limitation de débit. Un bot détecté n’est pas nécessairement malveillant, et un seuil agressif peut limiter un lecteur légitime.
- Une page accessible n’établit pas à elle seule un droit de réutilisation. S’appuyer sur les sources et les limites exposées, sans donner de verdict général.
- La capture IA enregistrée est une vraie exécution antérieure, pas une nouvelle inférence. L’annoncer clairement.

## 3. Quoi répéter et valider

### Passage à deux

- [ ] Suivre le [conducteur](rehearsal.md) au chronomètre : 20 minutes d’exposé, 5 de démo, 5 de questions prévues. Inclure couverture, transitions et animation dans les durées réelles.
- [ ] Confirmer le découpage du créneau de la séance si nécessaire : le complément de consignes annonce 30–40 minutes sans ventiler exposé, démo et questions. Ne pas allonger artificiellement le discours en attendant.
- [ ] Répéter les changements d’intervenant ; Yahya et Matthieu doivent chacun pouvoir expliquer les limites de la démonstration.
- [ ] Sur le contenu 02, commenter l’animation : file initiale → index → liens sans doublon → première fiche → première ligne → seconde fiche → seconde ligne. Utiliser Pause ou Étape suivante pour laisser le public lire.
- [ ] Tester le projecteur, le plein écran, la lisibilité du tableau comparatif et des sources, la fenêtre S et l’absence de notifications gênantes.

### Démonstration et secours

```sh
make demo
```

Ouvrir `http://127.0.0.1:8000/`. L’animation seule se trouve à `/presentation/#/2`.

- [ ] Exécuter une fois le parcours des trois actes avec un état neuf.
- [ ] Vérifier le mode secours sans attendre le modèle. Pour un créneau strict, l’annoncer et l’utiliser dès le début de l’acte II.
- [ ] Garder [demo-backup.mp4](../exports/demo-backup.mp4) en local. La vidéo n’a pas de piste audio : commenter en direct. Elle dure 5:00,90 ; arrêter à cinq minutes si la limite de cinq minutes est stricte.
- [ ] Garder le PDF en local pour une panne de navigateur. Le film explicatif d’une minute est un complément ; ce n’est pas une nouvelle exécution de la démo.

### Fichiers de remise

Après une modification de la synthèse ou des slides :

```sh
make synthesis
make check
```

- [ ] Relire le **PDF exporté**, pas seulement les slides HTML : date, 17 pages, tableau, références, animation figée avec deux lignes.
- [ ] Vérifier les deux courriels dans le fichier MediaWiki final et l’absence de TODO auteur.
- [ ] Confirmer que le PDF est toujours **strictement inférieur à 2 000 000 octets**.
- [ ] Vérifier le rendu de la synthèse sur Wiki AIR lors de sa publication. Les tests locaux ne prouvent ni sa publication ni l’envoi des fichiers.

## 4. Quoi envoyer avant la séance

**Aux enseignants et aux camarades**, avant la séance du **lundi 2 novembre 2026** :

1. **[synthesis.mediawiki](../synthesis/synthesis.mediawiki)** : fiche de synthèse au format demandé, avec vos courriels.
2. **[presentation.pdf](../exports/presentation.pdf)** : présentation de moins de 2 Mo.

Le texte fourni ne fixe pas d’heure limite, d’adresse de diffusion ou de plateforme. Utiliser le canal habituel du cours et vérifier les destinataires. Par prudence, préparer l’envoi la veille ; c’est une recommandation, pas une nouvelle échéance donnée par l’enseignant.

Le PDF de cours demande aussi une rédaction sur Wiki AIR : publier la synthèse ou confirmer sa publication. Ni le code source, ni le Markdown, ni les vidéos ne sont demandés comme pièces jointes par le complément transmis.

### Message prêt à copier

Objet : Veille technologique du 2 novembre 2026 — Scraping assisté par IA et détection des bots — Fergouch / Muller

Bonjour,

Vous trouverez en pièces jointes notre fiche de synthèse au format MediaWiki et le PDF de notre présentation « The Bebop Protocol — Scraping assisté par IA et détection des bots », pour la séance du 2 novembre 2026.

Bonne lecture,

Yahya Fergouch et Matthieu Muller

Yahya.Fergouch@etu.univ-grenoble-alpes.fr

Matthieu.Muller@etu.univ-grenoble-alpes.fr

Les adresses ci-dessus sont celles des auteurs. Elles ne constituent pas la liste des enseignants et camarades destinataires. Aucun envoi n’a été effectué automatiquement.

## 5. Pendant la séance

- Présenter et annoncer honnêtement tout recours au préenregistrement.
- Répondre aux questions en distinguant résultats locaux, fonctions documentées des produits et limites de l’expérience.
- Participer au sondage d’évaluation des autres binômes conformément aux consignes.
