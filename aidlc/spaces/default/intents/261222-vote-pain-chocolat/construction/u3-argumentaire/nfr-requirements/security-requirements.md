# Exigences de sécurité — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR3.1** La route publique `GET /argumentaire` est en lecture seule, sans authentification ; aucune entrée utilisateur n'atteint le modèle (BR6.1, BR6.12). `rules`
- **NFR3.2** La route d'administration `POST /argumentaire/regeneration` exige l'en-tête `X-Cle-Administration` ; sans clé configurée, vide ou de moins de 32 caractères, la fonction refuse toute demande (échec fermé), répond 401 `non_autorise` et journalise le refus sans la clé (BR6.8). `rules`
- **NFR3.3** La clé d'administration est une variable Terraform sensible, lue par la fonction dans sa configuration chiffrée au repos ; elle n'est jamais écrite dans le code, un fichier versionné ou les journaux, et l'état Terraform local reste hors du dépôt. [Q3] `rules`
- **NFR3.4** La route d'administration est limitée à 1 requête par seconde par API Gateway ; le débit global de 5 requêtes par seconde (pointes à 10) reste porté par `u4-durcissement`. `requirements` `rules`
- **NFR3.5** Le rôle IAM de la fonction n'autorise que : l'appel du profil d'inférence Bedrock retenu, la lecture et l'écriture de la table de l'argumentaire, et l'écriture de ses journaux (moindre privilège). [assumption]
- **NFR3.6** Le texte généré est contrôlé par le code avant enregistrement (BR6.4) et affiché sans interprétation HTML côté site. `rules`
- **NFR5.1** Aucune donnée personnelle ni résultat de vote n'est envoyé à Bedrock ni conservé dans la table ou les journaux (BR6.12, Q5 de la conception). `requirements` `rules`
- **NFR5.2** La fonction, sa table et sa route sont déployées en `eu-west-1` (Irlande), donc dans l'Union européenne, et l'appel Bedrock reste dans cette région ; le reste de l'application reste en `eu-west-3`. [Q1] `requirements`
- **NFR5.3** Les données sont chiffrées au repos (DynamoDB, clé gérée par AWS) et en transit (HTTPS uniquement). [assumption]

## Assumptions & Open Questions

- [assumption] NFR3.5, NFR3.6 et NFR5.3 sont des pratiques de base proposées, non demandées explicitement.
- Question ouverte : la route de lecture publique doit-elle atteindre cette fonction par la même distribution CloudFront que le reste du site (origines dans deux régions) ? À trancher en conception d'infrastructure, avec l'acheminement de l'en-tête `X-Cle-Administration`.
