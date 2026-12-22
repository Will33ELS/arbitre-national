import { describe, expect, it } from 'vitest';
import { estCodeValide, listerDepartements } from '../../src/shared/referentiel';

describe('référentiel des départements', () => {
  it('contient 101 départements aux codes uniques', () => {
    const codes = listerDepartements().map((d) => d.codeDepartement);
    expect(codes).toHaveLength(101);
    expect(new Set(codes).size).toBe(101);
  });

  it('contient la Corse (2A, 2B) et l’outre-mer (971 à 974, 976)', () => {
    const codes = listerDepartements().map((d) => d.codeDepartement);
    for (const code of ['2A', '2B', '971', '972', '973', '974', '976']) {
      expect(codes).toContain(code);
    }
  });

  it('accepte un code exact du référentiel', () => {
    for (const code of ['01', '19', '2A', '2B', '21', '75', '95', '971', '976']) {
      expect(estCodeValide(code)).toBe(true);
    }
  });

  it('refuse les codes mal formés ou hors référentiel', () => {
    for (const code of ['2a', ' 75', '75 ', '1', '20', '99', '975', '', '2C']) {
      expect(estCodeValide(code)).toBe(false);
    }
  });

  it('refuse les valeurs qui ne sont pas du texte', () => {
    for (const valeur of [75, null, undefined, {}, ['75']]) {
      expect(estCodeValide(valeur)).toBe(false);
    }
  });

  it('attribue à chaque département un nom et une zone valides', () => {
    for (const departement of listerDepartements()) {
      expect(departement.nom.length).toBeGreaterThan(0);
      expect(['metropole', 'corse', 'outre-mer']).toContain(departement.zone);
    }
  });
});
