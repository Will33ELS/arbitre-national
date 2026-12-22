import { randomUUID } from 'node:crypto';
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2, Context } from 'aws-lambda';
import {
  creerClientArgumentaire,
  libererVerrou,
  lireArgumentaire,
  prendreVerrou,
  remplacerArgumentaire,
  type Argumentaire,
} from '../repository/argumentaire';
import { reponseErreur, reponseJson } from '../shared/erreurs';
import { journaliser, nomErreur } from '../shared/logger';
import { estVersionGeree } from '../shared/validation';
import { cleAutorisee } from './cle';
import { BUDGET_MS, creerClientBedrock, genererTexte } from './generation';

// Clients créés hors du gestionnaire pour être réutilisés entre les appels.
const clientDynamo = creerClientArgumentaire();
const clientBedrock = creerClientBedrock();

/** Marge gardée avant la coupure de la fonction pour répondre 503 (BR6.17). */
const MARGE_REPONSE_MS = 1000;
const RETRY_APRES_SECONDES = '5';
const CACHE_CLOUDFRONT = 'public, max-age=60';

type ReponseHttp = Exclude<APIGatewayProxyResultV2, string>;

/** Entrée telle que renvoyée par C3 : `versionArgumentaire` est une chaîne. */
interface CorpsArgumentaire {
  versionArgumentaire: string;
  texte: string;
  dateGeneration: string;
}

interface Configuration {
  table: string;
  modeleId: string;
}

function lireConfiguration(): Configuration | null {
  const table = process.env.TABLE_ARGUMENTAIRE;
  const modeleId = process.env.PROFIL_INFERENCE_BEDROCK;
  if (!table || !modeleId) {
    journaliser('error', 'configuration_manquante');
    return null;
  }
  return { table, modeleId };
}

function versCorps(entree: Argumentaire): CorpsArgumentaire {
  return {
    versionArgumentaire: String(entree.versionArgumentaire),
    texte: entree.texte,
    dateGeneration: entree.dateGeneration,
  };
}

/** 503 sans mise en cache, avec la durée d'attente avant la nouvelle tentative du site (BR6.13). */
function reponseIndisponible(): ReponseHttp {
  const reponse = reponseErreur(503, 'argumentaire_indisponible');
  return { ...reponse, headers: { ...reponse.headers, 'Retry-After': RETRY_APRES_SECONDES } };
}

function reponseEntree(corps: CorpsArgumentaire, miseEnCache: boolean): ReponseHttp {
  const reponse = reponseJson(200, corps);
  return miseEnCache
    ? { ...reponse, headers: { ...reponse.headers, 'Cache-Control': CACHE_CLOUDFRONT } }
    : reponse;
}

/** Budget de la génération : celui de la fonction, moins une marge pour répondre à temps. */
function budgetRestant(contexte: Pick<Context, 'getRemainingTimeInMillis'> | undefined): number {
  if (!contexte) return BUDGET_MS;
  return Math.min(BUDGET_MS, contexte.getRemainingTimeInMillis() - MARGE_REPONSE_MS);
}

/**
 * Génère, écrit et libère le verrou. Une génération en échec n'écrit rien et laisse le verrou
 * posé jusqu'à son expiration, qui sert de temps de repos (BR6.6, BR6.9).
 */
async function genererEtEcrire(
  { table, modeleId }: Configuration,
  jeton: string,
  budgetMs: number,
): Promise<CorpsArgumentaire | null> {
  const debut = Date.now();
  const resultat = await genererTexte(clientBedrock, { modeleId, budgetMs });
  if (!resultat.ok) {
    journaliser('warn', 'generation_echouee', {
      raison: resultat.raison,
      dureeMs: Date.now() - debut,
    });
    return null;
  }
  const date = new Date();
  const version = await remplacerArgumentaire(clientDynamo, table, resultat.texte, date);
  await libererVerrou(clientDynamo, table, jeton);
  journaliser('info', 'generation_reussie', {
    versionArgumentaire: version,
    dureeMs: Date.now() - debut,
  });
  return {
    versionArgumentaire: String(version),
    texte: resultat.texte,
    dateGeneration: date.toISOString(),
  };
}

/** Lecture : cache d'abord (BR6.1, BR6.7) ; seulement si le cache est vide, première génération. */
async function lireArgumentaireDemande(
  config: Configuration,
  budgetMs: number,
): Promise<ReponseHttp> {
  let existante: Argumentaire | null;
  try {
    existante = await lireArgumentaire(clientDynamo, config.table);
  } catch (erreur) {
    journaliser('error', 'erreur_lecture', { erreur: nomErreur(erreur) });
    return reponseErreur(500, 'erreur_interne');
  }
  if (existante) return reponseEntree(versCorps(existante), true);

  try {
    const jeton = randomUUID();
    if (!(await prendreVerrou(clientDynamo, config.table, jeton))) {
      journaliser('info', 'verrou_refuse', { route: 'lecture' });
      return reponseIndisponible();
    }
    // Une génération concurrente a pu finir entre la première lecture et la prise du verrou.
    const apparue = await lireArgumentaire(clientDynamo, config.table);
    if (apparue) {
      await libererVerrou(clientDynamo, config.table, jeton);
      return reponseEntree(versCorps(apparue), true);
    }
    const corps = await genererEtEcrire(config, jeton, budgetMs);
    return corps ? reponseEntree(corps, true) : reponseIndisponible();
  } catch (erreur) {
    journaliser('error', 'erreur_stockage', { erreur: nomErreur(erreur) });
    return reponseIndisponible();
  }
}

/** Régénération manuelle : clé juste exigée avant tout verrou ou appel à Bedrock (BR6.8). */
async function regenererArgumentaire(
  config: Configuration,
  budgetMs: number,
): Promise<ReponseHttp> {
  try {
    const jeton = randomUUID();
    if (!(await prendreVerrou(clientDynamo, config.table, jeton))) {
      journaliser('info', 'verrou_refuse', { route: 'regeneration' });
      return reponseErreur(409, 'generation_en_cours');
    }
    const corps = await genererEtEcrire(config, jeton, budgetMs);
    return corps ? reponseEntree(corps, false) : reponseIndisponible();
  } catch (erreur) {
    journaliser('error', 'erreur_stockage', { erreur: nomErreur(erreur) });
    return reponseIndisponible();
  }
}

/**
 * GET /api/argumentaire (lecture publique) et POST /api/argumentaire/regeneration (clé exigée) :
 * une seule fonction pour les deux routes d'API Gateway (C3).
 */
export async function handler(
  event: APIGatewayProxyEventV2,
  contexte?: Pick<Context, 'getRemainingTimeInMillis'>,
): Promise<APIGatewayProxyResultV2> {
  const estRegeneration = event.routeKey.startsWith('POST ');
  journaliser('info', 'argumentaire_demande', {
    route: estRegeneration ? 'regeneration' : 'lecture',
  });

  if (!estVersionGeree(event.headers?.['x-api-version'])) {
    journaliser('warn', 'version_refusee');
    return reponseErreur(400, 'version_non_geree');
  }

  if (
    estRegeneration &&
    !cleAutorisee(event.headers?.['x-cle-administration'], process.env.CLE_ADMINISTRATION)
  ) {
    // Ni la clé reçue ni la clé configurée ne sont journalisées (BR6.16).
    journaliser('warn', 'non_autorise');
    return reponseErreur(401, 'non_autorise');
  }

  const config = lireConfiguration();
  if (!config) return reponseErreur(500, 'erreur_interne');

  const budgetMs = budgetRestant(contexte);
  return estRegeneration
    ? regenererArgumentaire(config, budgetMs)
    : lireArgumentaireDemande(config, budgetMs);
}
