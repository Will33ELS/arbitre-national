# Conception de la sécurité — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-design-questions.md`.
- Amont : `security-requirements`, `tech-stack-decisions`, `functional-spec`, `contract-summary`.

## Conception

- **Validation à la frontière (NFR3.1)** : la Lambda valide le corps avant tout accès à DynamoDB, dans l'ordre : taille (1 Ko), JSON objet, champs exacts, types texte, camp, code de département ; tout échec renvoie HTTP 400 `donnees_invalides` sans détail interne. `security-requirements` `functional-spec`
- **En-tête de version** : `X-Api-Version` est transmis à l'origine et ne sert qu'à la compatibilité ; il est validé après le corps et jamais utilisé comme entrée de calcul. `contract-summary`
- **Limitation de débit (NFR3.2)** : posée par `u4-durcissement` sur l'étape de l'API HTTP (5 requêtes par seconde, pointes à 10) ; u1 prévoit une étape nommée et des routes distinctes pour que cette limite s'applique. `security-requirements` [Q4]
- **Risque accepté (NFR3.3)** : l'indicateur de vote du navigateur est contournable ; aucune défense supplémentaire n'est conçue dans cette unité. `security-requirements`
- **Moindre privilège (NFR3.4)** : un rôle par fonction ; le rôle de vote ne peut que `UpdateItem` sur la table, le rôle de lecture que `Scan` ; les deux écrivent leurs journaux. `security-requirements` [assumption]
- **Accès public (NFR3.5)** : aucune authentification ; l'API n'expose aucune donnée personnelle. `security-requirements`
- **Aucune donnée personnelle (NFR5.1)** : la table ne contient que `codeDepartement`, les compteurs et `derniereMiseAJour` ; ni adresse IP ni identifiant dans les journaux. `security-requirements`
- **Région (NFR5.2)** : toutes les ressources régionales sont créées dans `eu-west-3`. `security-requirements`
- **Services autorisés (NFR5.3)** : seules les ressources S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock sont déclarées en Terraform, hors CloudWatch Logs implicite. `security-requirements` `tech-stack-decisions`
- **Chiffrement (NFR5.4)** : DynamoDB chiffré au repos par une clé gérée par AWS ; HTTPS seul, redirection HTTP vers HTTPS dans CloudFront. `security-requirements`
- **En-têtes de sécurité (NFR3.5)** : une politique d'en-têtes de réponse CloudFront impose HSTS, `X-Content-Type-Options: nosniff`, interdiction d'intégration en cadre et une politique de contenu stricte limitée au domaine du site (`default-src 'self'`). `security-requirements` [Q3]
- **Erreurs sans détail interne (NFR3.1)** : toute erreur inattendue renvoie HTTP 500 `erreur_interne` avec un message générique ; la pile d'appels n'est jamais renvoyée. `security-requirements` `contract-summary`

## Assumptions & Open Questions

- [assumption] La politique de contenu `default-src 'self'` devra autoriser les ressources de la carte de `u2-carte` (fichier de contours servi par le même domaine) ; à revérifier dans cette unité.
- [assumption] Le point d'entrée par défaut d'API Gateway reste joignable sans passer par CloudFront ; la limite de débit de u4 s'applique aux deux chemins.
- Question ouverte : None.
