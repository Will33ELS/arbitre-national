# Chaîne de livraison — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `performance-design`, `security-design`, `logical-components`, `team-practices`.

## Principe

Cette unité réutilise la chaîne locale de `u1-tranche-vote` (`scripts/verifier.sh` puis `terraform apply` manuel) et y ajoute des contrôles propres à la carte. Il n'y a pas de CI hébergée. `team-practices`

## Étapes

1. **Formatage et analyse** : Prettier et ESLint sur le JavaScript de la carte (inchangé par rapport à u1). `team-practices`
2. **Tests** : TDD sur le module carte (couleurs, panneau, tableau, relecture après « vote confirmé »), couverture de lignes d'au moins 80 %. `team-practices`
3. **Construction du site** : `scripts/build.sh` copie dans `dist/site` la page, la feuille de style, `carte.js`, Pico.css et le référentiel des départements.
4. **Contrôles propres à la carte** (dans `build.sh`) : poids compressé total d'au plus 300 Ko ; aucun `<script>` ni attribut ou balise `style` en ligne dans la page et le fond de carte ; aucune référence externe dans le fond de carte.
5. **Validation et déploiement** : `terraform plan` relu, puis `terraform apply` manuel ; `fileset` publie les nouveaux fichiers.
6. **Mesure après déploiement (indicative, non bloquante)** : avec un outil de navigateur local à limitation réseau (Playwright, profil 4G, 100 ms), mesurer 20 chargements de la page de production et consigner le temps jusqu'à la carte colorée ; l'humain compare l'ordre de grandeur à 3 s et vérifie que la page ne déclenche aucune violation de CSP dans la console. Le contrôle bloquant avant déploiement est le poids de l'étape 4 ; cette mesure ne peut pas bloquer un déploiement déjà fait, elle déclenche un retour arrière manuel si elle dépasse nettement la cible. [assumption]
7. **Cohérence du cache** : `build.sh` ajoute un empreinte courte au nom de `carte.js` et de la feuille de style de la carte et la référence dans `index.html`, pour qu'une nouvelle page ne charge jamais un ancien script pendant les 300 s de cache.

## Correspondance étapes et barrières

| Étape | Barrière | Bloque |
|---|---|---|
| 2 | Tests verts, couverture d'au moins 80 % | Construction |
| 4 | Poids, absence de contenu en ligne, aucune référence externe | Déploiement |
| 5 | Plan relu par l'humain | `terraform apply` |
| 6 | Mesure indicative et absence de violation de CSP | Retour arrière manuel si dépassement net |

## Stratégie de déploiement et retour arrière

- Mise à jour en place ; retour arrière en relançant la chaîne sur la version précédente du site puis `terraform apply`. Le cache de 300 s peut afficher l'ancienne version quelques minutes. `team-practices`

## Secrets et accès

- Aucun secret : le site est public et statique ; le poste de déploiement utilise les identifiants AWS de l'humain comme pour u1. `security-design`

## Assumptions & Open Questions

- [assumption] Les contrôles de l'étape 4 sont ajoutés à `scripts/build.sh` à la génération du code.
- Question ouverte : None.
