import { describe, expect, it } from 'vitest';
import { calculerResultats } from '../../src/shared/calcul';
import type { LigneCompteur } from '../../src/repository/compteurs';

function ligne(code: string, pain: number, chocolatine: number): LigneCompteur {
  return { codeDepartement: code, compteurPainAuChocolat: pain, compteurChocolatine: chocolatine };
}

function resultatDe(lignes: LigneCompteur[], code: string) {
  const resultat = calculerResultats(lignes).find((r) => r.codeDepartement === code);
  if (!resultat) throw new Error(`département absent : ${code}`);
  return resultat;
}

describe('calcul des résultats', () => {
  it('liste les 101 départements, y compris ceux sans ligne, à zéro et aucun-vote', () => {
    const resultats = calculerResultats([ligne('75', 1, 0)]);

    expect(resultats).toHaveLength(101);
    expect(resultatDe([ligne('75', 1, 0)], '2B')).toEqual({
      codeDepartement: '2B',
      nom: 'Haute-Corse',
      zone: 'corse',
      compteurPainAuChocolat: 0,
      compteurChocolatine: 0,
      campMajoritaire: 'aucun-vote',
      pourcentagePainAuChocolat: 0,
      pourcentageChocolatine: 0,
    });
  });

  it('donne aucun-vote avec 0 et 0 quand une ligne existe sans vote', () => {
    const resultat = resultatDe([ligne('13', 0, 0)], '13');
    expect(resultat.campMajoritaire).toBe('aucun-vote');
    expect(resultat.pourcentagePainAuChocolat).toBe(0);
    expect(resultat.pourcentageChocolatine).toBe(0);
  });

  it('donne egalite avec 50 % et 50 % quand les compteurs sont égaux', () => {
    const resultat = resultatDe([ligne('31', 4, 4)], '31');
    expect(resultat.campMajoritaire).toBe('egalite');
    expect(resultat.pourcentagePainAuChocolat).toBe(50);
    expect(resultat.pourcentageChocolatine).toBe(50);
  });

  it('désigne le camp majoritaire', () => {
    expect(resultatDe([ligne('31', 5, 2)], '31').campMajoritaire).toBe('pain-au-chocolat');
    expect(resultatDe([ligne('31', 2, 5)], '31').campMajoritaire).toBe('chocolatine');
  });

  it('arrondit à l’entier le plus proche', () => {
    const resultat = resultatDe([ligne('59', 1, 2)], '59');
    expect(resultat.pourcentagePainAuChocolat).toBe(33);
    expect(resultat.pourcentageChocolatine).toBe(67);
  });

  it('fait absorber l’écart par la plus grande part pour que la somme vaille 100 %', () => {
    const resultat = resultatDe([ligne('59', 1, 199)], '59');
    expect(resultat.pourcentagePainAuChocolat).toBe(1);
    expect(resultat.pourcentageChocolatine).toBe(99);
    const autre = resultatDe([ligne('59', 199, 1)], '59');
    expect(autre.pourcentagePainAuChocolat).toBe(99);
    expect(autre.pourcentageChocolatine).toBe(1);
  });

  it('ignore une ligne dont le code n’est pas au référentiel et garde l’ordre du référentiel', () => {
    const resultats = calculerResultats([ligne('99', 10, 10), ligne('02', 1, 0)]);

    expect(resultats).toHaveLength(101);
    expect(resultats.map((r) => r.codeDepartement)).not.toContain('99');
    expect(resultats[0]?.codeDepartement).toBe('01');
    expect(resultats[1]?.compteurPainAuChocolat).toBe(1);
  });
});
