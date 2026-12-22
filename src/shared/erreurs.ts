import type { APIGatewayProxyResultV2 } from 'aws-lambda';

/** Codes d'erreur de l'API portés par ce socle (voir openapi.yaml). */
export type CodeErreur =
  | 'donnees_invalides'
  | 'erreur_interne'
  | 'version_non_geree'
  | 'non_autorise'
  | 'generation_en_cours'
  | 'argumentaire_indisponible';

export interface CorpsErreur {
  code: CodeErreur;
  message: string;
}

const MESSAGES: Record<CodeErreur, string> = {
  donnees_invalides: 'Les données envoyées sont invalides.',
  erreur_interne: 'Une erreur interne est survenue.',
  version_non_geree: 'Cette version de l’API n’est pas gérée.',
  non_autorise: 'Accès non autorisé.',
  generation_en_cours: 'Une génération est en cours ou vient d’échouer. Réessayez plus tard.',
  argumentaire_indisponible: 'L’argumentaire n’est pas disponible pour le moment.',
};

/** Format d'erreur commun `{ code, message }` ; message générique, jamais de détail interne. */
export function corpsErreur(code: CodeErreur): CorpsErreur {
  return { code, message: MESSAGES[code] };
}

type ReponseHttp = Exclude<APIGatewayProxyResultV2, string>;

export function reponseJson(statusCode: number, corps: unknown): ReponseHttp {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify(corps),
  };
}

export function reponseErreur(statusCode: number, code: CodeErreur): ReponseHttp {
  return reponseJson(statusCode, corpsErreur(code));
}
