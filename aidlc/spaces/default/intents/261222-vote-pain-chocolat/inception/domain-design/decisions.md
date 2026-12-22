# Décisions d'architecture — Domain Design

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `domain-design-questions.md`.
- Amont : `requirements`, `stories`, `team-practices`.

## ADR-001 : Quatre composants fonctionnels plus un référentiel

- **Context** : le vote, les résultats et l'argumentaire ont des rythmes de changement et des dépendances différents (Bedrock pour l'argumentaire seulement). [Q1]
- **Decision** : cinq blocs : Site, Vote, Resultats, Argumentaire, plus ReferentielDepartements (voir ADR-004). [Q1]
- **Consequences** : (+) responsabilités nettes, tests TDD ciblés par composant ; (−) davantage de frontières à contractualiser, atténué par la décision de déploiement à l'étape suivante. [Q1] [assumption]
- **Alternatives Rejected** : trois composants avec Scrutin fusionné (vote et résultats ont des profils d'accès différents) ; deux composants Site + API (mélange la dépendance Bedrock avec le chemin critique du vote). [Q1]

## ADR-002 : Un compteur par département et par camp

- **Context** : aucune donnée personnelle n'est conservée (NFR5) et la lecture après vote doit inclure ce vote (NFR2). [Q2]
- **Decision** : entité ResultatDepartement, propriété de Resultats, incrémentée à chaque vote ; aucun enregistrement individuel. [Q2]
- **Consequences** : (+) lecture simple et rapide, respect de la confidentialité ; (−) impossible de reconstituer l'historique ou de corriger un vote isolé. [Q2] [assumption]
- **Alternatives Rejected** : enregistrement par vote (agrégation à chaque lecture, plus de données) ; les deux (complexité inutile pour le MVP). [Q2]

## ADR-003 : Argumentaire en cache possédé par le composant Argumentaire

- **Context** : l'argumentaire est généré une fois, jamais régénéré automatiquement, et doit rester servi si Bedrock est indisponible. [Q3]
- **Decision** : entité ArgumentaireEnCache possédée par Argumentaire et stockée en base. [Q3]
- **Consequences** : (+) la régénération manuelle remplace la valeur sans redéployer le site, et le dernier argumentaire sert de repli ; (−) une lecture de base de plus par affichage. Sécurité et coût : sans authentification (FR1.5), la régénération n'est pas exposée au public ; elle est déclenchée par l'équipe via un accès AWS, et la première génération est protégée contre les exécutions concurrentes (une seule écriture retenue). Les journaux (NFR4) ne contiennent aucune adresse IP ni donnée personnelle ; l'hébergement reste dans l'UE (NFR5). [Q3] [assumption]
- **Alternatives Rejected** : document statique publié avec le site (la régénération exigerait un redéploiement) ; propriété de Resultats (mélange deux préoccupations sans lien). [Q3]

## ADR-004 : Référentiel des départements partagé et en lecture seule

- **Context** : le département est validé par Vote et utilisé par la carte, le sélecteur et le tableau. [Q4]
- **Decision** : composant ReferentielDepartements, unique propriétaire de l'entité Departement. [Q4]
- **Consequences** : (+) une source unique évite les écarts de liste ; (−) un composant supplémentaire, très simple. [Q4] [assumption]
- **Alternatives Rejected** : propriété de Vote (couple l'interface à l'écriture) ; duplication côté Site et Vote (risque de divergence). [Q4]

## Assumptions & Open Questions

- [assumption] Vote écrit via Resultats pour respecter un propriétaire unique par entité.
- [assumption] La régénération manuelle est réservée à l'équipe (accès AWS), jamais à un visiteur ; le mécanisme exact est précisé en conception fonctionnelle.
- [assumption] La limite de débit est appliquée par API Gateway ; Vote ne conserve que le refus HTTP 429 à restituer.
- Question ouverte : regroupement des composants en unités déployables, traité par `units-generation`.
