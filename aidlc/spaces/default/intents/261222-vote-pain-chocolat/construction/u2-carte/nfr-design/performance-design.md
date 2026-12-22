# Conception de la performance — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `performance-requirements`, `security-requirements`, `tech-stack-decisions`, `functional-spec`, `contract-summary`. Les exigences `scalability-requirements`, `reliability-requirements` et `observability-requirements` ne sont pas produites pour cette unité d'interface (aucune fonction serveur).

## Conception

- **Premier affichage (NFR7.1)** : la page s'affiche avec le squelette de la carte, puis une seule requête `GET /api/resultats` colore les 101 zones. Les scripts sont chargés en différé pour ne pas bloquer l'affichage ; le fond de carte est dans la page, sans requête supplémentaire.
- **Poids (NFR7.3)** : le fond de carte est simplifié à la construction (tracés allégés) ; CloudFront compresse les fichiers texte (SVG, JS, CSS). Un contrôle de la construction échoue si le total compressé dépasse 300 Ko, Pico.css et le code de `u1-tranche-vote` compris.
- **Actualisation après un vote (NFR7.2, NFR2.1)** : à la réception du signal « vote confirmé », une seule relecture de `GET /api/resultats` redessine les 101 zones par modification de leur classe de couleur, sans reconstruire la carte. Aucun cache : la réponse de l'API n'est jamais mise en cache, ni par CloudFront ni par le navigateur (TTL 0, `contract-summary`).
- **Délai et nouvelle tentative (NFR2.1)** : la relecture reprend le contrat C2 : délai de 10 s et une nouvelle tentative. Un test automatique mesure l'intervalle entre le signal « vote confirmé » et le redessin (moins de 2 s avec une API simulée rapide).
- **Mesure des 95 % (NFR7.1)** : le test de fumée est répété sur plusieurs exécutions (au moins 20) et le 95e centile est comparé à 3 s ; un seul passage ne suffit pas.
- **Qualité du code (NFR8.1, NFR8.2)** : le module carte est développé en TDD, avec 80 % de couverture de lignes exigés en CI ; Prettier et ESLint s'appliquent au JavaScript du site ; `terraform fmt` ne concerne pas cette unité, qui n'ajoute pas de Terraform.
- **Région (NFR5.3)** : les fichiers sont publiés dans le compartiment S3 de `eu-west-3` déjà défini par `u1-tranche-vote`.
- **Capacité (NFR1.1)** : le site est statique, servi par CloudFront ; aucun dimensionnement propre à cette unité.
- **Accessibilité (NFR6.1)** : le contraste est vérifié sur la palette à la construction ; la carte et le tableau sont utilisables au clavier ; les cibles tactiles de 44 px s'appliquent aux boutons et liens, pas aux zones de la carte (NFR6.1).
- **Chaîne de mesure** : la durée d'affichage est contrôlée par un test de fumée après déploiement (mesure du temps jusqu'à la carte colorée sur un profil réseau 4G simulé), car aucun serveur propre à cette unité ne l'enregistre. [assumption]

## Assumptions & Open Questions

- [assumption] Le contrôle du plafond de 300 Ko et le test de fumée sont ajoutés à la construction du site.
- Question ouverte : None.
