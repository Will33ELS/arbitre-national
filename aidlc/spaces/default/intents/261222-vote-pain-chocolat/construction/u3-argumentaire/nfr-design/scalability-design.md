# Conception de la capacité — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q3] : réponses de `nfr-design-questions.md`.
- Amont : `scalability-requirements`, `functional-spec`, `contract-summary`.

## Conception

- **Absorption par le cache (NFR1.6)** : CloudFront sert l'essentiel des lectures pendant 60 s ; la fonction ne reçoit donc qu'une lecture de table par minute et par point de présence, au plus. `scalability-requirements`
- **Table à la demande (NFR1.7)** : DynamoDB en facturation à la demande, une ligne d'argumentaire et au plus une ligne de verrou, sans partitionnement. `scalability-requirements`
- **Une génération à la fois (NFR1.8)** : le verrou à jeton (BR6.9) limite à une seule génération simultanée. Pour borner aussi le nombre de générations dans le temps, un verrou n'est pas supprimé après un échec : il reste posé jusqu'à son expiration (30 s) et sert de temps de repos. Tant que le cache est vide ou que Bedrock échoue, il y a donc au plus une génération (deux appels au modèle au maximum) toutes les 30 secondes, quel que soit le nombre de visiteurs ; les lectures pendant ce repos reçoivent le 503 immédiat. Ce point précise BR6.9 (suppression du verrou seulement après une génération réussie) et doit être couvert par un test en génération du code. La limite de 1 req/s ne concerne que la route d'administration; une régénération manuelle reçoit elle aussi 409 pendant le repos (BR6.9 amendée, aucun contournement). `scalability-requirements` [assumption]
- **Concurrence (NFR1.1)** : aucune concurrence réservée ni provisionnée ; le quota du compte suffit pour quelques centaines de visiteurs par jour. `scalability-requirements`
- **Sans état** : la fonction ne garde rien en mémoire entre appels hors la clé et les clients ; tout l'état est dans la table. [assumption]

## Assumptions & Open Questions

- [assumption] Le volume reste de quelques centaines de visiteurs par jour ; aucune mise à l'échelle automatique n'est paramétrée.
- Question ouverte : None.
