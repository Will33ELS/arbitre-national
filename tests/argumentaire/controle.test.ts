import { describe, expect, it } from 'vitest';
import {
  MOTS_OPINION,
  compterMots,
  controlerTexte,
  rappelDesEcarts,
} from '../../src/argumentaire/controle';

// Textes littéraux : des phrases françaises neutres répétées pour atteindre un nombre de mots exact.
const PHRASE = 'Le pain et la viennoiserie de la boulangerie sont un usage de la région';
const MOTS_PHRASE = 14;

/** Paragraphe de `nombre` mots exactement, à partir de la phrase de base. */
function paragraphe(nombre: number): string {
  const mots: string[] = [];
  while (mots.length < nombre) mots.push(...PHRASE.split(' '));
  return `${mots.slice(0, nombre).join(' ')}.`;
}

function texte(premier: number, second: number): string {
  return `${paragraphe(premier)}\n\n${paragraphe(second)}`;
}

describe('contrôle de neutralité du texte généré (BR6.4)', () => {
  it('compte les mots : apostrophe et trait d’union restent dans le mot', () => {
    expect(compterMots("L'origine du pain-au-chocolat, 2 camps !")).toBe(5);
    expect(MOTS_PHRASE).toBe(PHRASE.split(' ').length);
  });

  it('accepte un texte de deux paragraphes équilibrés de 150 à 250 mots', () => {
    expect(controlerTexte(texte(90, 90))).toEqual({ valide: true, ecarts: [] });
    expect(controlerTexte(texte(75, 75)).valide).toBe(true);
    expect(controlerTexte(texte(125, 125)).valide).toBe(true);
  });

  it('refuse un texte de moins de 150 mots ou de plus de 250 mots', () => {
    const court = controlerTexte(texte(70, 70));
    const long = controlerTexte(texte(130, 130));

    expect(court.valide).toBe(false);
    expect(court.ecarts.map((e) => e.code)).toContain('nombre_de_mots');
    expect(court.ecarts[0]!.message).toContain('140');
    expect(long.valide).toBe(false);
    expect(long.ecarts.map((e) => e.code)).toContain('nombre_de_mots');
  });

  it('refuse un texte qui n’a pas exactement deux paragraphes, ou un paragraphe vide, un titre, une liste', () => {
    const codes = (t: string) => controlerTexte(t).ecarts.map((e) => e.code);

    expect(codes(paragraphe(180))).toContain('paragraphes');
    expect(codes(`${paragraphe(60)}\n\n${paragraphe(60)}\n\n${paragraphe(60)}`)).toContain(
      'paragraphes',
    );
    expect(codes(`# Titre\n\n${paragraphe(90)}\n\n${paragraphe(90)}`)).toContain('paragraphes');
    expect(codes(`${paragraphe(90)}\n\n- ${paragraphe(90)}`)).toContain('paragraphes');
  });

  it('refuse un écart de plus de 20 % entre les deux paragraphes et accepte 20 % exactement', () => {
    const desequilibre = controlerTexte(texte(120, 60));
    const limite = controlerTexte(texte(100, 80));
    const au_dela = controlerTexte(texte(100, 79));

    expect(desequilibre.ecarts.map((e) => e.code)).toContain('equilibre');
    expect(limite.valide).toBe(true);
    expect(au_dela.ecarts.map((e) => e.code)).toContain('equilibre');
  });

  it('refuse les mots d’opinion, avec accents, majuscules et expressions de deux mots', () => {
    const avec = (insertion: string) =>
      controlerTexte(`${insertion} ${paragraphe(88)}\n\n${paragraphe(90)}`);

    for (const mot of ['Meilleur', 'SUPÉRIEURE', 'mieux', 'Évidemment', 'incontestablement']) {
      expect(avec(mot).ecarts.map((e) => e.code)).toContain('opinion');
    }
    expect(avec('Il faut').ecarts.map((e) => e.code)).toContain('opinion');
    expect(avec('le VRAI').ecarts[0]!.message).toContain('le vrai');
    expect(avec("L'imbattable").ecarts.map((e) => e.code)).toContain('opinion');
    expect(MOTS_OPINION).toContain('imbattable');
  });

  it('n’interdit pas un mot qui contient seulement un mot d’opinion (mot entier)', () => {
    const resultat = controlerTexte(`Un meilleurs-amis ${paragraphe(87)}\n\n${paragraphe(90)}`);

    expect(resultat.ecarts.map((e) => e.code)).not.toContain('opinion');
  });

  it('refuse un texte qui n’est pas en français (moins de trois mots-outils)', () => {
    const anglais =
      'Chocolate bread is eaten in many regions around the world with coffee every morning';
    const mots = Array.from({ length: 11 }, () => anglais).join(' ');
    const resultat = controlerTexte(`${mots}\n\n${mots}`);

    expect(resultat.ecarts.map((e) => e.code)).toContain('langue');
  });

  it('rappelle chaque écart dans le message de la nouvelle tentative', () => {
    const { ecarts } = controlerTexte(`Meilleur ${texte(60, 100)}`);

    const rappel = rappelDesEcarts(ecarts);

    expect(ecarts.length).toBeGreaterThan(0);
    for (const ecart of ecarts) expect(rappel).toContain(ecart.message);
  });
});
