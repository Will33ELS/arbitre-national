import { describe, expect, it } from 'vitest';
import { estVersionGeree, validerDemandeDeVote } from '../../src/shared/validation';

const corpsValide = JSON.stringify({ camp: 'chocolatine', codeDepartement: '75' });

function corpsAvec(changement: Record<string, unknown>): string {
  return JSON.stringify({ camp: 'chocolatine', codeDepartement: '75', ...changement });
}

describe('validation du vote', () => {
  it('accepte un corps strict avec un camp et un département valides', () => {
    expect(validerDemandeDeVote(corpsValide)).toEqual({
      valide: true,
      demande: { camp: 'chocolatine', codeDepartement: '75' },
    });
    expect(
      validerDemandeDeVote(corpsAvec({ camp: 'pain-au-chocolat', codeDepartement: '2A' })),
    ).toEqual({ valide: true, demande: { camp: 'pain-au-chocolat', codeDepartement: '2A' } });
  });

  it('refuse un corps vide ou absent', () => {
    expect(validerDemandeDeVote(undefined)).toEqual({ valide: false, raison: 'corps_vide' });
    expect(validerDemandeDeVote('')).toEqual({ valide: false, raison: 'corps_vide' });
  });

  it('refuse un JSON mal formé', () => {
    expect(validerDemandeDeVote('{"camp": ')).toEqual({ valide: false, raison: 'json_invalide' });
  });

  it('refuse un JSON qui n’est pas un objet', () => {
    for (const corps of ['[]', 'null', '42', '"chocolatine"', 'true']) {
      expect(validerDemandeDeVote(corps)).toEqual({ valide: false, raison: 'pas_un_objet' });
    }
  });

  it('refuse un champ inconnu ou un champ manquant', () => {
    expect(validerDemandeDeVote(corpsAvec({ extra: 'x' }))).toEqual({
      valide: false,
      raison: 'champs_inattendus',
    });
    expect(validerDemandeDeVote(JSON.stringify({ camp: 'chocolatine' }))).toEqual({
      valide: false,
      raison: 'champs_inattendus',
    });
  });

  it('refuse un camp ou un code qui n’est pas du texte', () => {
    expect(validerDemandeDeVote(corpsAvec({ camp: 1 }))).toEqual({
      valide: false,
      raison: 'type_invalide',
    });
    expect(validerDemandeDeVote(corpsAvec({ codeDepartement: 75 }))).toEqual({
      valide: false,
      raison: 'type_invalide',
    });
  });

  it('refuse un corps de plus de 1 Ko (octets, pas caractères)', () => {
    const gros = corpsAvec({ camp: 'a'.repeat(1100) });
    expect(validerDemandeDeVote(gros)).toEqual({ valide: false, raison: 'corps_trop_gros' });
    const multiOctets = corpsAvec({ camp: 'é'.repeat(600) });
    expect(multiOctets.length).toBeLessThan(1024);
    expect(validerDemandeDeVote(multiOctets)).toEqual({ valide: false, raison: 'corps_trop_gros' });
  });

  it('refuse un camp inconnu et un code hors référentiel, sans nettoyage du code', () => {
    expect(validerDemandeDeVote(corpsAvec({ camp: 'brioche' }))).toEqual({
      valide: false,
      raison: 'camp_inconnu',
    });
    for (const code of ['99', '2a', ' 75', '75 ', '']) {
      expect(validerDemandeDeVote(corpsAvec({ codeDepartement: code }))).toEqual({
        valide: false,
        raison: 'departement_inconnu',
      });
    }
  });
});

describe('version de l’API', () => {
  it('accepte l’absence d’en-tête et la valeur 1, refuse toute autre valeur', () => {
    expect(estVersionGeree(undefined)).toBe(true);
    expect(estVersionGeree('1')).toBe(true);
    for (const valeur of ['2', '', '1.0', ' 1', 'abc']) {
      expect(estVersionGeree(valeur)).toBe(false);
    }
  });
});
