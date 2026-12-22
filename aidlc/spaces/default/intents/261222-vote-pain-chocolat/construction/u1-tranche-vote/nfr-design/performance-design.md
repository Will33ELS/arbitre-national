# Conception de la performance — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-design-questions.md`.
- Amont : `performance-requirements`, `scalability-requirements`, `functional-spec`, `contract-summary`.

## Conception

- **Budget de latence (NFR7.1)** : sur les 2 secondes visées à 95 %, le budget se répartit en réseau mobile (jusqu'à 1 s), CloudFront et API Gateway (moins de 100 ms), Lambda (moins de 300 ms hors démarrage à froid) et DynamoDB (moins de 20 ms). `performance-requirements` [assumption]
- **Un seul appel DynamoDB par vote (NFR7.3)** : une mise à jour atomique avec création à zéro si la ligne est absente, sans lecture préalable. `performance-requirements` `functional-spec`
- **Lecture des résultats (NFR7.4)** : un seul `Scan` fortement cohérent de la table (101 lignes, bien en dessous de la limite de 1 Mo par page, donc une seule page ; `BatchGetItem` est écarté car limité à 100 clés par appel), puis calcul des pourcentages dans la Lambda. `performance-requirements` `functional-spec` [Q1]
- **Pas de cache sur `/api/resultats` (NFR7.4)** : le comportement CloudFront de cette route a une durée de vie nulle, pour garder la cohérence après un vote. `contract-summary` `performance-requirements`
- **Ressources de la Lambda (NFR7.2)** : 256 Mo, délai maximal de 5 secondes, client DynamoDB créé hors du gestionnaire pour être réutilisé entre appels. `performance-requirements` [assumption]
- **Démarrage à froid (NFR7.5)** : accepté, sans concurrence provisionnée ; code compilé en un seul fichier minimal pour limiter le temps de chargement. `performance-requirements` [assumption]
- **Mesure (NFR7.1)** : les métriques de durée et de latence de Lambda et d'API Gateway servent de mesure ; un test de charge ponctuel au moment de la validation confirme le seuil. `performance-requirements` [Q2]
- **Formulaire du site (NFR6.1)** : le site est statique, mis en cache par CloudFront, et ne charge qu'un seul fichier JavaScript léger ; les cibles tactiles font au moins 44 px et le contraste au moins 4,5:1. `performance-requirements`

## Assumptions & Open Questions

- [assumption] La répartition du budget de latence est une proposition d'architecte, à confirmer au test de charge.
- Question ouverte : None.
