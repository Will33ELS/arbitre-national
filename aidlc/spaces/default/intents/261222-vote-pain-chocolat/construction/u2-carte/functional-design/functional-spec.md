# Spécification fonctionnelle — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q5] : réponses de `functional-design-questions.md`.
- Amont : `unit-of-work`, `unit-of-work-story-map`, `stories`, `requirements`, `mockups`, `interaction-spec`, `components`, `contract-summary`.

## Portée

Cette unité est l'interface de la carte : carte colorée par camp majoritaire, légende, panneau de détail, tableau accessible et actualisation après un vote. Elle livre US2.1 à US2.6 selon `unit-of-work-story-map`. Elle ne crée aucune API : elle lit `GET /api/resultats` (C2) fourni par `u1-tranche-vote`. [scope] `unit-of-work`

## Flux 1 — Afficher la carte

1. Au chargement, le site affiche le squelette (« Chargement de la carte » annoncé) et appelle `GET /api/resultats`, délai de 10 secondes, une nouvelle tentative automatique. `contract-summary` (C2)
2. Les pourcentages et `campMajoritaire` viennent du serveur ; le site ne les recalcule pas [Q4].
3. Chaque département est coloré selon son camp (AC2.1.1, AC2.1.2) ; égalité ou aucun vote : gris neutre (AC2.3.1).
4. En cas d'échec définitif, la carte affiche l'erreur avec « Réessayer » et le vote reste possible.

## Flux 2 — Consulter un département

1. Survol, clic, toucher ou focus ouvre le panneau de détail : pourcentages arrondis, somme de 100 % (AC2.2.1). Pas de nombre de votes [Q1].
2. « Choisir ce département » remplit le sélecteur du formulaire de vote (AC1.1.2, décision [Q2]).
3. Échap ferme le panneau et rend le focus à la zone.

## Flux 3 — Voir son vote sur la carte

```mermaid
sequenceDiagram
  participant V as Visiteur
  participant S as Site
  participant A as API
  V->>S: valide le vote
  S->>A: POST /api/votes
  A-->>S: 201
  S->>S: confirmation 10 s [Q5]
  S->>A: GET /api/resultats
  A-->>S: résultats incluant le vote
  S->>S: redessine carte et tableau
```

Texte de secours : après le 201, le site affiche la confirmation puis relit les résultats et redessine la carte, en moins de 2 secondes (AC2.5.1, AC2.5.2). Si la relecture échoue, la confirmation reste et la carte montre son erreur avec « Réessayer ».

## États de la carte

```mermaid
stateDiagram-v2
  [*] --> Chargement
  Chargement --> Donnees : 200
  Chargement --> Erreur : échec après une nouvelle tentative
  Erreur --> Chargement : réessayer
  Donnees --> Chargement : vote confirmé
```

Texte de secours : chargement, données, erreur avec réessai ; un vote confirmé relance le chargement.

## Contrat avec le formulaire de vote (u1)

Les deux unités se parlent par deux signaux du site, sans état partagé :

1. **Sélection d'un département** : le panneau de détail émet « département choisi » avec le code. Le formulaire de u1 l'écoute et préremplit son sélecteur (BR2.7) ; c'est lui, et lui seul, qui écrit dans son champ. Si le formulaire n'est pas affiché (visiteur ayant déjà voté, vote confirmé, envoi en cours), le formulaire de u1 ignore le signal et le bouton « Choisir ce département » reste visible mais sans effet.
2. **Vote confirmé** : à la réponse 201, le formulaire de u1 émet « vote confirmé ». La carte l'écoute et relance la lecture des résultats ; elle ne connaît ni le formulaire ni ses données. Le délai de 2 secondes de AC2.5.1 se mesure entre ce signal et la fin du redessin.

Le message de confirmation (Écran 4) et sa durée de 10 secondes puis le passage à « Vous avez déjà voté » [Q5] sont du ressort du formulaire de u1. Cette unité les ajoute à ce formulaire comme évolution de son affichage ; l'identifiant technique du sélecteur est fixé à la génération du code.

## Cas particuliers du panneau

- Département avec des votes : pourcentages des deux camps, somme de 100 %.
- Égalité exacte : les deux pourcentages sont affichés (par exemple 50 % / 50 %) ; nom accessible « Département, égalité ».
- Aucun vote : le panneau affiche « Aucun vote pour l'instant » à la place des pourcentages ; nom accessible « Département, aucun vote ».
- Le panneau ouvert à la souris reste ouvert jusqu'à Échap ou un clic ailleurs ; l'ordre de tabulation va de la zone au bouton « Choisir ce département », puis à la zone suivante.

## Accessibilité

Zones en boutons avec nom accessible, couleur plus motif plus texte, contraste 3:1, lien « Passer la carte » vers le tableau, tableau avec `caption` (AC2.6.1, AC2.6.2). Détail des composants : `frontend-components.md`.

## Intégration

- Contrat consommé : C2. Dépend de `u1-tranche-vote` pour l'API, les en-têtes (`X-Api-Version: 1`, pas de cache) et le formulaire de vote, via les deux signaux ci-dessus.
- Aucune modification de `unit-of-work-story-map.md` [Q2].

## Assumptions & Open Questions

- [assumption] Le fond SVG tiers est adapté pour porter un identifiant par département ; sa licence et sa mention sont vérifiées à la génération du code [Q3]. Si la licence ne convient pas, repli vers un fond généré à partir de données ouvertes de l'État (choix A de Q3).
- [assumption] AC1.1.2 : u2 réalise le côté carte (signal « département choisi ») ; la couverture du critère reste portée par `u1-tranche-vote`, seul propriétaire dans la traçabilité [Q2].
- Question ouverte : None.
- [assumption] Changement demandé à u1, repris à la génération du code : le formulaire émet « vote confirmé » (201), écoute « département choisi » et porte la durée de 10 secondes [Q5].
