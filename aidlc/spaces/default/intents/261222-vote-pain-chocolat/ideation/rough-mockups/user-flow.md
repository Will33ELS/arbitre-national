# User Flow

## Parcours principal

```
Arrivée sur la page
        |
        v
Choisir son camp (pain au chocolat / chocolatine)
        |
        v
Choisir son département (liste ou carte)
        |
        v
Valider le vote
        |
        +--> Erreur d'envoi --> message + réessayer
        |
        v
Confirmation + carte mise à jour
        |
        v
Lecture de l'argumentaire neutre
```

- Le parcours suit l'ordre : camp, département, validation, carte mise à jour. [Q2]
- Un visiteur ayant déjà voté depuis ce navigateur est informé et ne revote pas. [desc] (voir `scope-document`)

## Plan d'information

- Titre et vote. [Q1]
- Carte de France par département. [Q1]
- Argumentaire neutre généré par IA. [Q1] (voir `intent-backlog`)

## Assumptions & Open Questions

None.
