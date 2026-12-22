# Conception de la fiabilité — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q3] : réponses de `nfr-design-questions.md`.
- Amont : `reliability-requirements`, `functional-spec`, `contract-summary`.

## Conception

- **Disponibilité (NFR1.9)** : 99,5 % par mois pour la lecture, appuyée sur les services managés ; pas de sonde, d'environnement de secours ni de plan de reprise. `reliability-requirements`
- **Récupération (NFR1.10)** : récupération à un instant donné activée sur la table de l'argumentaire. `reliability-requirements`
- **Dégradation (NFR2.1)** : une génération échouée ou refusée par le contrôle ne touche jamais le texte en cache. Une lecture ne reçoit 503 `argumentaire_indisponible` que si le cache est vide ; le reste du site reste utilisable. `reliability-requirements`
- **Verrou (NFR2.2)** : le verrou expire 30 s après sa pose, au-delà du délai de 25 s de la fonction ; il porte un jeton et n'est supprimé que par la génération qui l'a posé et seulement après une réussite. Après un échec il reste posé jusqu'à son expiration et sert de temps de repos (voir `scalability-design`). `functional-spec`
- **Écriture atomique (NFR2.3)** : le remplacement du texte est une seule écriture d'élément DynamoDB ; une lecture voit l'ancien ou le nouveau texte (BR6.10). `functional-spec`
- **Nouvelle tentative (NFR2.4)** : une seule nouvelle tentative de l'appel Bedrock, seulement s'il reste au moins 10 s ; le kit AWS ne fait pas d'autres essais pour Bedrock (désactivés) pour que le budget reste maîtrisé. `functional-spec`
- **Lecture sous verrou (Q3 A)** : cache vide et verrou actif : 503 immédiat avec `Retry-After: 5` ; le site attend 5 s puis réessaie une fois (BR6.13 amendée). [Q3]
- **Erreur DynamoDB** : trois essais du kit AWS avec attente croissante pour les lectures, une seule tentative pour l'écriture du verrou et du texte (comme u1, pour ne pas dupliquer d'effet) ; en cas d'échec, 503 si le cache est vide, sinon le texte en cache est servi. [assumption]
- **Retour arrière** : redéploiement de la version précédente de la fonction, comme pour le reste de l'application. `team-practices`

## Assumptions & Open Questions

- [assumption] Les essais DynamoDB reprennent la décision de u1 (Q1 de sa conception) ; ils ne sont pas reposés.
- Question ouverte : None.
