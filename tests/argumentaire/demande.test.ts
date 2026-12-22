import { describe, expect, it } from 'vitest';
import { construireDemande } from '../../src/argumentaire/demande';

describe('demande envoyée au modèle (BR6.3)', () => {
  it('est un texte fixe, identique à chaque appel', () => {
    expect(construireDemande()).toBe(construireDemande());
    expect(construireDemande([])).toBe(construireDemande());
  });

  it('décrit le débat et exige du français, deux paragraphes et un ton sans parti pris', () => {
    const demande = construireDemande();

    expect(demande).toMatch(/pain au chocolat/i);
    expect(demande).toMatch(/chocolatine/i);
    expect(demande).toMatch(/fran[cç]ais/i);
    expect(demande).toMatch(/deux paragraphes/i);
    expect(demande).toMatch(/150/);
    expect(demande).toMatch(/250/);
    expect(demande).toMatch(/neutre|parti pris/i);
  });

  it('ne contient aucun résultat de vote, aucun chiffre de scores ni donnée personnelle', () => {
    const demande = construireDemande();

    expect(demande).not.toMatch(/vote|résultat|sondage|compteur|département/i);
    expect(demande).not.toMatch(/@|https?:|\b\d{1,3}(?:\.\d{1,3}){3}\b/);
    expect(demande).not.toMatch(/\d\s?%/);
  });

  it('rappelle les écarts à la nouvelle tentative, sans changer le texte de base', () => {
    const base = construireDemande();
    const relance = construireDemande([
      {
        code: 'nombre_de_mots',
        message: 'Le texte compte 120 mots ; il en faut entre 150 et 250.',
      },
    ]);

    expect(relance.startsWith(base)).toBe(true);
    expect(relance).toContain('Le texte compte 120 mots');
  });
});
