# Conception de la sécurité — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `performance-requirements`, `security-requirements`, `tech-stack-decisions`, `functional-spec`, `contract-summary`.

## Conception

- **Écriture sûre (NFR3.1)** : tout texte venant de l'API est inséré comme texte, jamais comme HTML. Le nom d'un département est lu depuis le référentiel du site, pas depuis la réponse ; seuls les nombres et le camp majoritaire viennent de l'API, et le camp est comparé à une liste fermée (`pain-au-chocolat`, `chocolatine`, `egalite`, `aucun-vote`) ; toute autre valeur est traitée comme `aucun-vote`.
- **Politique de sécurité de contenu (NFR3.2)** : posée par CloudFront, dans la configuration livrée par `u1-tranche-vote` pour les en-têtes de sécurité ; elle n'autorise que les scripts et styles du même domaine. Pour la tenir, cette unité n'écrit aucun script ni attribut de style en ligne : les couleurs et motifs passent par des classes de la feuille de style, et le fond de carte est un fragment de la page sans script.
- **Même domaine (NFR3.3)** : le site appelle seulement `/api/*` sur son propre domaine ; aucun appel ni ressource tiers.
- **Confidentialité (NFR5.1)** : la carte ne manipule que des totaux par département ; elle ne stocke rien dans le navigateur (l'indicateur « a voté » appartient à `u1-tranche-vote`).
- **Transport (NFR5.2)** : HTTPS uniquement, redirection assurée par CloudFront (configuration de `u1-tranche-vote`).
- **Fond de carte tiers (NFR5.4)** : fichier statique contrôlé à la construction (ni script, ni référence externe, ni balise ou attribut `style` en ligne, que la CSP bloquerait) ; Pico.css est auto-hébergé ; les pourcentages reçus de l'API sont validés (nombres entre 0 et 100) avant affichage ; un test vérifie la présence de la CSP sur le site déployé ; licence et mention vérifiées à la génération du code.

## Assumptions & Open Questions

- [assumption] La configuration CloudFront des en-têtes de sécurité reste dans le périmètre de `u1-tranche-vote` ; cette unité n'y ajoute rien et vérifie seulement que son code la respecte.
- Question ouverte : None.
