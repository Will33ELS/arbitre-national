# Conception de la sécurité — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q3] : réponses de `nfr-design-questions.md`.
- Amont : `security-requirements`, `functional-spec`, `contract-summary`, `tech-stack-decisions`.

## Conception

- **Route publique (NFR3.1)** : `GET /api/argumentaire` est en lecture seule et sans authentification ; elle ne lit aucune entrée utilisateur, donc aucune entrée n'atteint le modèle (BR6.1, BR6.3). `security-requirements`
- **Route d'administration (NFR3.2)** : `POST /api/argumentaire/regeneration` exige l'en-tête `X-Cle-Administration`. La clé est lue une seule fois au démarrage de la fonction ; si elle est absente, vide ou de moins de 32 caractères, toute demande est refusée (échec fermé) avec 401 `non_autorise`. La comparaison se fait en temps constant (`timingSafeEqual` après égalisation de longueur par condensat) pour ne pas révéler la clé par le temps de réponse. `security-requirements` [assumption]
- **Acheminement de la clé (NFR3.2, Q1 A)** : la distribution CloudFront transmet `X-Cle-Administration` à l'origine d'`eu-west-1` pour cette route seulement (politique de requête d'origine dédiée) ; cette route n'est jamais mise en cache. [Q1]
- **Stockage de la clé (NFR3.3)** : variable Terraform `sensitive`, passée à la fonction comme variable d'environnement chiffrée au repos par AWS ; jamais dans le code, un fichier versionné ou les journaux. L'état Terraform local, qui contient la valeur, est exclu du dépôt par `.gitignore` et un contrôle de la CI échoue si un fichier `*.tfstate` est suivi par Git. `security-requirements`
- **Limitation (NFR3.4)** : 1 requête par seconde sur la route d'administration, posée par l'étape de l'API d'`eu-west-1` ; le débit global reste porté par `u4-durcissement`. `security-requirements`
- **Moindre privilège (NFR3.5)** : le rôle de la fonction n'autorise que `bedrock:InvokeModel` sur le profil d'inférence UE retenu **et** sur le modèle de base correspondant dans chacune des régions UE de destination du profil (un profil inter-régions exige les deux autorisations, sinon l'appel est refusé), `GetItem`, `PutItem`, `UpdateItem` et `DeleteItem` sur la table de l'argumentaire, et l'écriture de son groupe de journaux. `security-requirements` [assumption]
- **Contrôle du texte (NFR3.6)** : le texte généré est contrôlé par le code avant enregistrement (BR6.4) ; le site l'affiche comme texte brut (`textContent`), sans interprétation HTML. `security-requirements`
- **Données (NFR5.1)** : la demande au modèle ne contient aucune donnée personnelle ni résultat de vote ; ni la table ni les journaux n'en conservent. `security-requirements`
- **Région et profil d'inférence (NFR5.2, précise NFR5.2 et NFR8.4)** : fonction, table et API d'`eu-west-1` ; l'appel Bedrock part d'`eu-west-1` mais le profil d'inférence UE (BR6.15) peut traiter la demande dans une autre région de l'UE. Le texte « l'appel reste dans cette région » de NFR5.2 et NFR8.4 est remplacé par « le traitement reste dans l'Union européenne ». `security-requirements`
- **Chiffrement (NFR5.3)** : DynamoDB chiffré au repos par une clé gérée par AWS ; HTTPS imposé par CloudFront et API Gateway. `security-requirements` [assumption]

## Assumptions & Open Questions

- [assumption] La comparaison en temps constant et le contrôle de la CI sur `*.tfstate` sont des précautions d'architecte, non demandées par l'humain.
- Question ouverte : None.
