# Traçabilité entre unités

Résultat du contrôle de traçabilité de Build and Test : **réussi**, aucune exigence non couverte.

| Exigence | Couverte | Par |
|---|---|---|
| FR1.1 à FR1.5 (vote) | Oui | AC1.1.1 à AC1.5.2, construits dans u1 (`site/vote.js`, `src/shared/validation.ts`), u2 et u4 (`terraform/apigw.tf`) |
| FR2.1 à FR2.6 (carte) | Oui | AC2.1.1 à AC2.6.2, construits dans u2 (`site/carte.js`, `site/index.html`, `site/carte.css`) |
| FR3.1 à FR3.3 (argumentaire) | Oui | AC3.1.1 à AC3.3.2, construits dans u3 (`src/argumentaire/`, `site/argumentaire.js`) |
| FR4.1 (déploiement) | Oui | AC4.1.1 à AC4.3.2, construits dans u1 (Terraform, `src/vote`, `src/repository`) et u4 |
| NFR1 à NFR8 | Oui | NFR de u1, u2, u3 et u4 ; les cas non applicables sont justifiés (NFR1.1 de u2, NFR3.2 de u1, NFR3.4, NFR4.2 et NFR5.1 de u4, NFR5.2 de u2) |

Remarque : AC1.5.1 pointe vers `tests/vote/handler.test.ts` rattaché à u4 alors que ce test appartient à u1 (constat N2 de la revue de u4, mineur).
