import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { calculerResultats } from '../../src/shared/calcul';
import { listerDepartements } from '../../src/shared/referentiel';
import { initialiserArgumentaire } from '../../site/argumentaire.js';
import { initialiserCarte } from '../../site/carte.js';
import { initialiserVote } from '../../site/vote.js';

// Accessibilité du site (NFR6.1, NFR6.3) : aucune violation WCAG 2.1 de niveau A ou AA relevée
// par axe-core sur chaque écran et chaque état. Sous jsdom, les règles qui exigent un rendu réel
// (contraste des couleurs) sont désactivées : la liste de contrôle manuelle de docs/accessibilite.md
// les couvre.

const departements = listerDepartements();

function chargerPage(): void {
  const html = readFileSync(resolve(process.cwd(), 'site/index.html'), 'utf8');
  const page = new DOMParser().parseFromString(html, 'text/html');
  document.documentElement.lang = page.documentElement.lang;
  document.title = page.title;
  document.body.innerHTML = page.body.innerHTML;
}

function el<T extends HTMLElement = HTMLElement>(testid: string): T {
  const element = document.querySelector<T>(`[data-testid="${testid}"]`);
  if (!element) throw new Error(`élément absent : ${testid}`);
  return element;
}

/** Lance axe-core (niveaux A et AA) et rend les violations sous une forme lisible. */
async function violations(): Promise<string[]> {
  const rapport = await axe.run(document.documentElement, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    rules: {
      'color-contrast': { enabled: false }, // exige un rendu réel : liste de contrôle manuelle
      'color-contrast-enhanced': { enabled: false },
    },
  });
  return rapport.violations.map(
    (v) =>
      `${v.id} (${v.impact}) : ${v.help}\n` +
      v.nodes.map((n) => `  - ${n.target.join(' ')}`).join('\n'),
  );
}

const reponse = (status: number, corps: unknown = {}) => ({
  status,
  ok: status >= 200 && status < 300,
  headers: new Headers(),
  json: async () => corps,
});

type FetchVote = NonNullable<Parameters<typeof initialiserVote>[0]['fetchImpl']>;

function demarrerVote(fetchImpl: unknown) {
  return initialiserVote({
    racine: document,
    departements,
    fetchImpl: fetchImpl as FetchVote,
    stockage: { getItem: () => null, setItem: () => {} },
    delaiConfirmationMs: 60_000,
  });
}

/** Choisit un camp et un département, puis valide, et attend la fin de l'envoi. */
async function voter(): Promise<void> {
  el<HTMLInputElement>('vote-camp-chocolatine').checked = true;
  el<HTMLSelectElement>('vote-departement-select').value = '33';
  el<HTMLButtonElement>('vote-submit-button').click();
  await vi.waitFor(() => expect(el<HTMLButtonElement>('vote-submit-button').disabled).toBe(false));
}

describe('accessibilité du site (axe-core, WCAG 2.1 A et AA)', () => {
  beforeEach(() => {
    chargerPage();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('page d’accueil dans l’état initial : aucune violation', async () => {
    demarrerVote(vi.fn());

    expect(await violations()).toEqual([]);
  });

  it('formulaire de vote avec erreur de validation : aucune violation', async () => {
    demarrerVote(vi.fn());
    el<HTMLButtonElement>('vote-submit-button').click();
    await vi.waitFor(() => expect(el('vote-validation-message').hidden).toBe(false));

    expect(el('vote-validation-message').textContent).not.toBe('');
    expect(await violations()).toEqual([]);
  });

  it('formulaire de vote avec erreur réseau : aucune violation', async () => {
    demarrerVote(vi.fn().mockRejectedValue(new TypeError('réseau')));
    await voter();

    expect(el('vote-erreur').hidden).toBe(false);
    expect(await violations()).toEqual([]);
  });

  it('page après un vote accepté (confirmation) : aucune violation', async () => {
    demarrerVote(vi.fn().mockResolvedValue(reponse(201)));
    await voter();

    expect(el('vote-confirmation').hidden).toBe(false);
    expect(await violations()).toEqual([]);
  });

  it('carte en chargement : aucune violation', async () => {
    initialiserCarte({
      racine: document,
      fetchImpl: vi.fn(() => new Promise(() => {})) as never,
    });

    expect(el('carte-chargement').hidden).toBe(false);
    expect(await violations()).toEqual([]);
  });

  it('carte avec données, panneau et tableau ouverts : aucune violation', async () => {
    const donnees = calculerResultats([
      { codeDepartement: '33', compteurPainAuChocolat: 38, compteurChocolatine: 62 },
      { codeDepartement: '75', compteurPainAuChocolat: 70, compteurChocolatine: 30 },
      { codeDepartement: '18', compteurPainAuChocolat: 4, compteurChocolatine: 4 },
    ]);
    const carte = initialiserCarte({
      racine: document,
      fetchImpl: vi.fn().mockResolvedValue(reponse(200, { departements: donnees })) as never,
    });
    await carte.chargementInitial;
    el('carte-zone-33').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    el<HTMLButtonElement>('carte-tableau-toggle').click();

    expect(el('carte-donnees').hidden).toBe(false);
    expect(el('carte-tableau-region').hidden).toBe(false);
    expect(await violations()).toEqual([]);
    carte.arreter();
  });

  it('carte en erreur : aucune violation', async () => {
    const carte = initialiserCarte({
      racine: document,
      fetchImpl: vi.fn().mockResolvedValue(reponse(500)) as never,
    });
    await carte.chargementInitial;

    expect(el('carte-erreur').hidden).toBe(false);
    expect(await violations()).toEqual([]);
    carte.arreter();
  });

  it('panneau de l’argumentaire en chargement, affiché puis indisponible : aucune violation', async () => {
    type FetchArg = NonNullable<Parameters<typeof initialiserArgumentaire>[0]['fetchImpl']>;
    const argumentaire = {
      versionArgumentaire: '3',
      texte: 'Premier paragraphe.\n\nSecond paragraphe.',
      dateGeneration: '2025-06-01T10:00:00.000Z',
    };

    // Chargement
    initialiserArgumentaire({
      racine: document,
      fetchImpl: vi.fn(() => new Promise(() => {})) as unknown as FetchArg,
    });
    expect(el('argumentaire-chargement').hidden).toBe(false);
    expect(await violations()).toEqual([]);

    // Affiché
    chargerPage();
    await initialiserArgumentaire({
      racine: document,
      fetchImpl: vi.fn().mockResolvedValue(reponse(200, argumentaire)) as unknown as FetchArg,
    }).terminee;
    expect(el('argumentaire-texte').hidden).toBe(false);
    expect(await violations()).toEqual([]);

    // Indisponible (corps 200 inexploitable : pas de nouvel essai, état immédiat)
    chargerPage();
    await initialiserArgumentaire({
      racine: document,
      fetchImpl: vi.fn().mockResolvedValue(reponse(200, {})) as unknown as FetchArg,
    }).terminee;
    expect(el('argumentaire-indisponible').hidden).toBe(false);
    expect(await violations()).toEqual([]);
  });

  it('le contrôle détecte une violation connue (il n’est pas vide de sens)', async () => {
    document.body.insertAdjacentHTML('beforeend', '<img src="x.png">');

    const trouvees = await violations();

    expect(trouvees.join('\n')).toContain('image-alt');
  });
});
