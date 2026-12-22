# Conception de la montée en charge — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-design-questions.md`.
- Amont : `scalability-requirements`, `performance-requirements`, `tech-stack-decisions`, `contract-summary`.

## Conception

- **Fonctions sans état (NFR1.1, NFR1.3)** : les Lambdas ne gardent aucun état entre appels ; Lambda ajoute des instances à la demande, sans concurrence réservée. `scalability-requirements`
- **Capacité de DynamoDB (NFR1.2)** : mode à la demande, sans dimensionnement ni règle de montée en charge à écrire. `scalability-requirements` [Q1]
- **Plafond de charge (NFR1.3)** : la limite de 5 requêtes par seconde avec pointes à 10, posée par `u4-durcissement`, borne le débit ; la charge de référence de 500 votes par jour en représente une très faible fraction. `scalability-requirements`
- **Clé de partition (NFR1.4)** : `codeDepartement` ; la cardinalité de 101 valeurs limite la table à 101 lignes ; un département très voté devient un point chaud, accepté car le débit global est borné à 10 requêtes par seconde. `scalability-requirements` [assumption]
- **Concurrence sur une ligne (NFR1.5)** : l'incrément atomique `ADD` d'une mise à jour unique (création à zéro si la ligne est absente) additionne les votes simultanés sans verrou ni perte. `scalability-requirements`
- **Croissance des données (NFR1.4)** : aucune, quel que soit le nombre de votes ; pas de purge ni d'archivage à prévoir. `scalability-requirements`

## Assumptions & Open Questions

- [assumption] Un département peut recevoir jusqu'à 10 écritures par seconde, très en dessous de la limite de 1 000 écritures par seconde d'une partition DynamoDB.
- Question ouverte : None.
