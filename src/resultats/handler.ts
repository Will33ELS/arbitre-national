import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { creerClientLecture, lireCompteurs } from '../repository/compteurs';
import { calculerResultats } from '../shared/calcul';
import { reponseErreur, reponseJson } from '../shared/erreurs';
import { journaliser, nomErreur } from '../shared/logger';
import { estVersionGeree } from '../shared/validation';

// Client créé hors du gestionnaire pour être réutilisé entre les appels.
const client = creerClientLecture();

/** GET /api/resultats : lecture fortement cohérente, 101 départements, jamais en cache (C2). */
export async function handler(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> {
  journaliser('info', 'resultats_demandes');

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
    const lignes = await lireCompteurs(client, table);
    return reponseJson(200, { departements: calculerResultats(lignes) });
  } catch (erreur) {
    journaliser('error', 'erreur_lecture', { erreur: nomErreur(erreur) });
    return reponseErreur(500, 'erreur_interne');
  }
}
