import departementsJson from '../../referentiel/departements.json';

export type Zone = 'metropole' | 'corse' | 'outre-mer';

export interface Departement {
  readonly codeDepartement: string;
  readonly nom: string;
  readonly zone: Zone;
}

const departements: readonly Departement[] = departementsJson as readonly Departement[];

const codes: ReadonlySet<string> = new Set(departements.map((d) => d.codeDepartement));

/** Liste des 101 départements du référentiel partagé (ordre du fichier). */
export function listerDepartements(): readonly Departement[] {
  return departements;
}

/**
 * Vrai seulement si la valeur est exactement l'un des codes du référentiel :
 * aucun nettoyage, aucune conversion de casse (BR1.2).
 */
export function estCodeValide(valeur: unknown): valeur is string {
  return typeof valeur === 'string' && codes.has(valeur);
}
