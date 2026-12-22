import type { Camp } from '../repository/compteurs';
import { estCodeValide } from './referentiel';

export const TAILLE_MAX_CORPS_OCTETS = 1024;

export interface DemandeDeVote {
  camp: Camp;
  codeDepartement: string;
}

export type RaisonRefus =
  | 'corps_vide'
  | 'corps_trop_gros'
  | 'json_invalide'
  | 'pas_un_objet'
  | 'champs_inattendus'
  | 'type_invalide'
  | 'camp_inconnu'
  | 'departement_inconnu';

export type ResultatValidation =
  { valide: true; demande: DemandeDeVote } | { valide: false; raison: RaisonRefus };

const refus = (raison: RaisonRefus): ResultatValidation => ({ valide: false, raison });

function estCamp(valeur: string): valeur is Camp {
  return valeur === 'pain-au-chocolat' || valeur === 'chocolatine';
}

function analyserJson(corps: string): { objet: Record<string, unknown> } | RaisonRefus {
  let analyse: unknown;
  try {
    analyse = JSON.parse(corps);
  } catch {
    return 'json_invalide';
  }
  if (typeof analyse !== 'object' || analyse === null || Array.isArray(analyse)) {
    return 'pas_un_objet';
  }
  return { objet: analyse as Record<string, unknown> };
}

/**
 * Valide le corps d'un vote, strictement et dans cet ordre : présence, taille (1 Ko),
 * JSON objet, champs exacts, types texte, camp, code de département (BR1.1 à BR1.3).
 * Aucun nettoyage n'est fait sur les valeurs.
 */
export function validerDemandeDeVote(corps: string | undefined): ResultatValidation {
  if (corps === undefined || corps === '') return refus('corps_vide');
  if (Buffer.byteLength(corps, 'utf8') > TAILLE_MAX_CORPS_OCTETS) return refus('corps_trop_gros');

  const analyse = analyserJson(corps);
  if (typeof analyse === 'string') return refus(analyse);

  const { objet } = analyse;
  const champs = Object.keys(objet).sort();
  if (champs.length !== 2 || champs[0] !== 'camp' || champs[1] !== 'codeDepartement') {
    return refus('champs_inattendus');
  }

  const { camp, codeDepartement } = objet;
  if (typeof camp !== 'string' || typeof codeDepartement !== 'string') {
    return refus('type_invalide');
  }
  if (!estCamp(camp)) return refus('camp_inconnu');
  if (!estCodeValide(codeDepartement)) return refus('departement_inconnu');

  return { valide: true, demande: { camp, codeDepartement } };
}

/** `X-Api-Version` : absent = version 1 ; toute autre valeur que « 1 » est refusée (BR1.7). */
export function estVersionGeree(valeur: string | undefined): boolean {
  return valeur === undefined || valeur === '1';
}
