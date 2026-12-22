import { createHash, timingSafeEqual } from 'node:crypto';

/** Longueur minimale de la clé d'administration (NFR3.2). */
export const LONGUEUR_MIN_CLE = 32;

/** La route échoue fermée : une clé de configuration absente, vide ou trop courte refuse tout. */
export function cleConfigurationValide(cleConfiguree: string | undefined): cleConfiguree is string {
  return cleConfiguree !== undefined && cleConfiguree.length >= LONGUEUR_MIN_CLE;
}

function condenser(valeur: string): Buffer {
  return createHash('sha256').update(valeur).digest();
}

/**
 * Compare la clé reçue à la clé configurée à temps constant : les deux valeurs sont condensées
 * (même longueur) avant `timingSafeEqual`, donc ni la longueur ni le contenu ne se déduisent du
 * temps de réponse (NFR3.2).
 */
export function cleAutorisee(
  cleRecue: string | undefined,
  cleConfiguree: string | undefined,
): boolean {
  if (!cleConfigurationValide(cleConfiguree)) return false;
  return timingSafeEqual(condenser(cleRecue ?? ''), condenser(cleConfiguree));
}
