# NFR Design — u1-tranche-vote — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Resilience] Que faire en cas d'erreur transitoire de DynamoDB ?

Contexte : l'écriture d'un vote n'a pas de clé d'idempotence (BR2.8) ; un nouvel essai automatique après un délai dépassé peut compter un vote deux fois. La lecture des résultats est sans risque de double compte.

- A. Écriture sans nouvel essai automatique (une seule tentative, erreur 500 sinon) ; lecture avec 3 essais du kit AWS et attente croissante
- B. Trois essais automatiques du kit AWS pour la lecture et l'écriture
- C. Aucun essai automatique, ni en lecture ni en écriture
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Observability] Comment structurer les journaux et les mesures ?

Contexte : NFR4 demande des journaux de base, sans alarme ni tableau de bord, 14 jours de conservation, sans donnée personnelle.

- A. Journaux JSON (niveau, code de résultat, durée, identifiant de requête) ; mesures standard de Lambda et d'API Gateway seulement
- B. Journaux en texte libre ; mesures standard seulement
- C. Journaux JSON et mesures personnalisées (nombre de votes par camp)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Security] Quels en-têtes de sécurité le site et l'API doivent-ils renvoyer ?

Contexte : le site statique (S3 derrière CloudFront) et l'API partagent le même domaine ; les erreurs ne doivent pas révéler de détail interne.

- A. Politique d'en-têtes CloudFront : HTTPS imposé (HSTS), `nosniff`, interdiction d'intégration en cadre, politique de contenu stricte limitée au domaine du site
- B. Seulement HTTPS imposé et `nosniff`
- C. Aucun en-tête particulier
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Tech] Quel type d'API Gateway utiliser ?

Contexte : `u4-durcissement` doit poser la limite de 5 requêtes par seconde avec pointes à 10 (NFR3) ; l'API est publique, sans authentification, servie sous `/api/` derrière CloudFront.

- A. API HTTP (plus simple, moins chère, limitation par route et par étape)
- B. API REST (plus de fonctions : plans d'usage, validation de requête, journaux d'accès détaillés)
- C. Laisser le choix à la génération du code
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
