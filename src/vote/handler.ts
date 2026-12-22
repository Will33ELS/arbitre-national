import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { creerClientEcriture, incrementerCompteur } from '../repository/compteurs';
import { reponseErreur } from '../shared/erreurs';
import { journaliser, nomErreur } from '../shared/logger';
import { estVersionGeree, validerDemandeDeVote } from '../shared/validation';

// Client créé hors du gestionnaire pour être réutilisé entre les appels.
const client = creerClientEcriture();

function lireCorps(event: APIGatewayProxyEventV2): string | undefined {
  if (event.body === undefined || !event.isBase64Encoded) return event.body;
  return Buffer.from(event.body, 'base64').toString('utf8');
}

/** POST /api/votes : valide strictement, puis incrémente le compteur du camp (C1, BR1.1 à BR1.7). */
export async function handler(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> {
  journaliser('info', 'vote_recu');

  const validation = validerDemandeDeVote(lireCorps(event));
  if (!validation.valide) {
    journaliser('warn', 'vote_refuse', { raison: validation.raison });
    return reponseErreur(400, 'donnees_invalides');
  }
  if (!estVersionGeree(event.headers?.['x-api-version'])) {
    journaliser('warn', 'version_refusee');
    return reponseErreur(400, 'version_non_geree');
  }

  const table = process.env.TABLE_RESULTATS;
  if (!table) {
    journaliser('error', 'configuration_manquante', { variable: 'TABLE_RESULTATS' });
    return reponseErreur(500, 'erreur_interne');
  }

  try {
    await incrementerCompteur(
      client,
      table,
      validation.demande.camp,
      validation.demande.codeDepartement,
    );
  } catch (erreur) {
    journaliser('error', 'erreur_stockage', { erreur: nomErreur(erreur) });
    return reponseErreur(500, 'erreur_interne');
  }

  journaliser('info', 'vote_enregistre');
  return { statusCode: 201 };
}
