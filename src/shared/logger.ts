export type Niveau = 'info' | 'warn' | 'error';

type ValeurChamp = string | number | boolean;

/** Nom du type d'une erreur capturée, sans son message ni sa pile (qui pourraient fuiter). */
export function nomErreur(erreur: unknown): string {
  return erreur instanceof Error ? erreur.name : 'ErreurInconnue';
}

/**
 * Journal JSON d'une ligne sur la sortie standard (collectée par CloudWatch Logs).
 * Ne reçoit que des champs techniques : jamais d'adresse IP, d'identifiant de visiteur,
 * de camp ni de département (BR3.1).
 */
export function journaliser(
  niveau: Niveau,
  evenement: string,
  champs: Record<string, ValeurChamp> = {},
): void {
  console.log(JSON.stringify({ niveau, evenement, ...champs }));
}
