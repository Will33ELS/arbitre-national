import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initialiserArgumentaire } from '../../site/argumentaire.js';

type FetchSimule = NonNullable<Parameters<typeof initialiserArgumentaire>[0]['fetchImpl']>;

function chargerPage(): void {
  const html = readFileSync(resolve(process.cwd(), 'site/index.html'), 'utf8');
  const page = new DOMParser().parseFromString(html, 'text/html');
  document.body.innerHTML = page.body.innerHTML;
}

function el<T extends HTMLElement = HTMLElement>(testid: string): T {
  const element = document.querySelector<T>(`[data-testid="${testid}"]`);
  if (!element) throw new Error(`élément absent : ${testid}`);
  return element;
}

const argumentaire = {
  versionArgumentaire: '3',
  texte: 'Premier paragraphe.\n\nSecond paragraphe.',
  dateGeneration: '2025-06-01T10:00:00.000Z',
};

const ok = (corps: unknown) => ({
  status: 200,
  ok: true,
  headers: new Headers(),
  json: async () => corps,
});
const indisponible = (retryApres = '5') => ({
  status: 503,
  ok: false,
  headers: new Headers({ 'Retry-After': retryApres }),
  json: async () => ({ code: 'argumentaire_indisponible', message: 'x' }),
});

describe('panneau de l’argumentaire', () => {
  beforeEach(() => {
    chargerPage();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function demarrer(fetchImpl: unknown, delaiMs?: number) {
    return initialiserArgumentaire({
      racine: document,
      fetchImpl: fetchImpl as FetchSimule,
      delaiMs,
    });
  }

  it('montre l’état Chargement avant la réponse (BR6.12)', () => {
    demarrer(vi.fn(() => new Promise(() => {})));

    expect(el('argumentaire-chargement').hidden).toBe(false);
    expect(el('argumentaire-texte').hidden).toBe(true);
    expect(el('argumentaire-indisponible').hidden).toBe(true);
  });

  it('affiche le texte en deux paragraphes, la mention IA et la date (AC3.1.1)', async () => {
    const fetchImpl = vi.fn(async () => ok(argumentaire));
    await demarrer(fetchImpl).terminee;

    const paragraphes = el('argumentaire-contenu').querySelectorAll('p');
    expect([...paragraphes].map((p) => p.textContent)).toEqual([
      'Premier paragraphe.',
      'Second paragraphe.',
    ]);
    expect(el('argumentaire-mention').textContent).toContain('Texte généré par IA');
    expect(el('argumentaire-date').textContent).toMatch(/2025/);
    expect(el('argumentaire-chargement').hidden).toBe(true);
    expect(el('argumentaire-indisponible').hidden).toBe(true);
  });

  it('envoie l’en-tête X-Api-Version: 1 sur GET /api/argumentaire', async () => {
    const fetchImpl = vi.fn(async () => ok(argumentaire));
    await demarrer(fetchImpl).terminee;

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/argumentaire');
    expect(init.headers).toMatchObject({ 'X-Api-Version': '1' });
  });

  it('affiche un texte contenant du HTML sans l’interpréter (BR6.14)', async () => {
    const texte = '<img src=x onerror="alert(1)">\n\n<b>gras</b>';
    await demarrer(vi.fn(async () => ok({ ...argumentaire, texte }))).terminee;

    const zone = el('argumentaire-texte');
    expect(zone.querySelector('img')).toBeNull();
    expect(zone.querySelector('b')).toBeNull();
    expect(zone.textContent).toContain('<img src=x onerror="alert(1)">');
  });

  it('retente une fois après un échec réseau (BR6.13)', async () => {
    const fetchImpl = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('réseau'))
      .mockResolvedValueOnce(ok(argumentaire));
    await demarrer(fetchImpl).terminee;

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(el('argumentaire-texte').hidden).toBe(false);
  });

  it('sur 503, attend Retry-After puis relit une seule fois (BR6.13)', async () => {
    vi.useFakeTimers();
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(indisponible('5'))
      .mockResolvedValueOnce(ok(argumentaire));
    const { terminee } = demarrer(fetchImpl);

    await vi.advanceTimersByTimeAsync(4900);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(200);
    await terminee;

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(el('argumentaire-texte').hidden).toBe(false);
  });

  it('affiche Indisponible avec un message clair après deux échecs, sans plus de relecture', async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn().mockResolvedValue(indisponible('5'));
    const { terminee } = demarrer(fetchImpl);
    await vi.advanceTimersByTimeAsync(6000);
    await terminee;

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(el('argumentaire-indisponible').hidden).toBe(false);
    expect(el('argumentaire-indisponible').textContent).toMatch(/pas disponible/);
    expect(el('argumentaire-chargement').hidden).toBe(true);
    expect(el('argumentaire-texte').hidden).toBe(true);
  });

  it('borne l’attente d’un Retry-After excessif pour tenir dans 25 s au total', async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn().mockResolvedValue(indisponible('120'));
    const { terminee } = demarrer(fetchImpl);
    await vi.advanceTimersByTimeAsync(5100);
    await terminee;

    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('laisse le vote et la carte utilisables dans l’état Indisponible (BR6.12)', async () => {
    await demarrer(vi.fn().mockRejectedValue(new TypeError('réseau')), 1000).terminee;

    expect(el('argumentaire-indisponible').hidden).toBe(false);
    expect(el('vote-form').hidden).toBe(false);
    expect(el<HTMLButtonElement>('vote-submit-button').disabled).toBe(false);
    expect(
      document.querySelector('[data-testid="carte-section"], [data-testid="carte"]'),
    ).not.toBeNull();
  });

  it('traite une réponse 200 de forme inattendue comme indisponible', async () => {
    await demarrer(vi.fn(async () => ok({ autre: 1 }))).terminee;

    expect(el('argumentaire-indisponible').hidden).toBe(false);
  });
});
