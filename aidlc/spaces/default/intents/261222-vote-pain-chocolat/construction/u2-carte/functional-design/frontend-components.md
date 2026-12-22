# Composants du site — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q5] : réponses de `functional-design-questions.md`.
- Amont : `stories` (US2.1 à US2.6), `mockups` (Écrans 3, 3 bis, 5), `interaction-spec`, `contract-summary` (C2), `components`.

## Hiérarchie des composants

```mermaid
flowchart TD
  Page[Page d'accueil] --> Vote[Formulaire de vote (u1)]
  Page --> Carte[Carte de France]
  Page --> Legende[Légende]
  Page --> Detail[Panneau de détail]
  Page --> Tableau[Tableau des résultats]
  Carte --> Zone[Zone département x101]
  Carte --> Encart[Encarts Corse et outre-mer]
  Detail -->|Choisir ce département| Vote
```

Texte de secours : la page contient le formulaire (u1), la carte (101 zones et deux encarts), la légende, le panneau de détail et le tableau ; le panneau de détail remplit le sélecteur du formulaire.

## Carte de France

- Rôle : colorer chaque département selon `campMajoritaire` (AC2.1.1, AC2.1.2) et le rendre sélectionnable (AC2.4.1).
- Entrée : la réponse de `GET /api/resultats` (101 départements). Les zones `metropole`, `corse` et `outre-mer` viennent de `referentiel/departements.json`.
- Fond : SVG tiers réutilisé avec ses conditions de licence et de mention de source, puis adapté pour porter un identifiant par département [Q3]. La source et la licence sont affichées au pied de page.
- Chaque zone est un bouton avec un nom accessible du type « Gironde, chocolatine 62 % » (AC2.6.2).
- Couleur plus motif plus texte : la couleur seule ne porte jamais l'information ; contraste de 3:1 minimum sur les remplissages.
- Égalité ou aucun vote : gris neutre, entrée « Égalité / aucun vote » dans la légende (AC2.3.1).
- Corse et outre-mer : encarts, sélectionnables comme les autres zones (AC2.4.1).

| État | Affichage |
|---|---|
| Chargement | Squelette de carte ; « Chargement de la carte » annoncé |
| Données | Carte colorée, légende, tableau |
| Erreur | Message et bouton « Réessayer » ; le vote reste possible |

## Panneau de détail (Écran 3)

- S'ouvre au survol, au clic, au toucher et au focus clavier (AC2.2.1) ; se ferme avec Échap, le focus retourne sur la zone.
- Contenu : nom du département et pourcentages des deux camps, arrondis, somme de 100 % ; sans le nombre de votes [Q1].
- « Choisir ce département » : émet le signal « département choisi » que le formulaire de vote préremplit (AC1.1.2, côté carte [Q2]) ; sans effet quand le formulaire n'est pas affiché. Voir « Contrat avec le formulaire de vote » dans `functional-spec.md`.
- Égalité : deux pourcentages affichés ; aucun vote : « Aucun vote pour l'instant ».
- Sur mobile, il s'ouvre sous la carte et prend le focus.

## Légende

Deux camps (couleur, motif, libellé) et l'entrée « Égalité / aucun vote ».

## Tableau des résultats (Écran 3 bis)

- Lien d'évitement « Passer la carte » vers le tableau (AC2.6.1).
- Trié par code, avec un titre de tableau, en-têtes de colonnes, défilement horizontal sur mobile.
- Colonnes : code, département, pourcentage « pain au chocolat », pourcentage « chocolatine », camp majoritaire.
- Affiché derrière la commande « Voir le tableau des résultats ».

| État | Affichage |
|---|---|
| Chargement | Squelette |
| Aucun vote | Les 101 lignes restent affichées à 0 % ; un message « Aucun vote pour l'instant » apparaît au-dessus quand tous les départements sont à zéro |
| Erreur | Message et « Réessayer » |

## Actualisation après un vote

Après la réponse 201, le site relit `GET /api/resultats` et redessine carte, légende et tableau avec la réponse du serveur, sous 2 secondes et sans rechargement (AC2.5.1, AC2.5.2) [Q4]. Si la relecture échoue, la confirmation reste affichée et la carte montre son erreur avec « Réessayer ».

## Message de confirmation

Appartient au formulaire de u1 : affiché 10 secondes après un vote réussi, puis remplacé par « Vous avez déjà voté » [Q5] ; u2 ajoute cette durée à l'affichage du formulaire.
