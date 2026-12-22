import type { LigneCompteur } from '../repository/compteurs';
import { listerDepartements, type Zone } from './referentiel';

export type CampMajoritaire = 'pain-au-chocolat' | 'chocolatine' | 'egalite' | 'aucun-vote';

export interface ResultatDepartement {
  codeDepartement: string;
  nom: string;
  zone: Zone;
  compteurPainAuChocolat: number;
  compteurChocolatine: number;
  campMajoritaire: CampMajoritaire;
  pourcentagePainAuChocolat: number;
  pourcentageChocolatine: number;
}

function campMajoritaire(pain: number, chocolatine: number): CampMajoritaire {
  if (pain + chocolatine === 0) return 'aucun-vote';
  if (pain === chocolatine) return 'egalite';
  return pain > chocolatine ? 'pain-au-chocolat' : 'chocolatine';
}

/**
 * Pourcentages entiers : arrondi à l'entier le plus proche, puis la plus grande part absorbe
 * l'écart pour que la somme vaille 100 %. Sans vote : 0 et 0 (BR1.6).
 */
function pourcentages(pain: number, chocolatine: number): [number, number] {
  const total = pain + chocolatine;
  if (total === 0) return [0, 0];
  let partPain = Math.round((100 * pain) / total);
  let partChocolatine = Math.round((100 * chocolatine) / total);
  const ecart = 100 - (partPain + partChocolatine);
  if (partPain >= partChocolatine) partPain += ecart;
  else partChocolatine += ecart;
  return [partPain, partChocolatine];
}

/** Un élément par département du référentiel ; un département sans ligne vaut zéro (BR1.6). */
export function calculerResultats(lignes: readonly LigneCompteur[]): ResultatDepartement[] {
  const parCode = new Map(lignes.map((ligne) => [ligne.codeDepartement, ligne]));
  return listerDepartements().map((departement) => {
    const ligne = parCode.get(departement.codeDepartement);
    const pain = ligne?.compteurPainAuChocolat ?? 0;
    const chocolatine = ligne?.compteurChocolatine ?? 0;
    const [pourcentagePain, pourcentageChocolatine] = pourcentages(pain, chocolatine);
    return {
      codeDepartement: departement.codeDepartement,
      nom: departement.nom,
      zone: departement.zone,
      compteurPainAuChocolat: pain,
      compteurChocolatine: chocolatine,
      campMajoritaire: campMajoritaire(pain, chocolatine),
      pourcentagePainAuChocolat: pourcentagePain,
      pourcentageChocolatine,
    };
  });
}
