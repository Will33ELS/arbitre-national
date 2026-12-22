import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { listerDepartements } from '../../src/shared/referentiel';
import { initialiserVote } from '../../site/vote.js';

const departements = listerDepartements().map((d) => ({ ...d }));

type FetchSimule = NonNullable<Parameters<typeof initialiserVote>[0]['fetchImpl']>;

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

function choisir(camp: 'pain-au-chocolat' | 'chocolatine' | null, code: string): void {
  if (camp) el<HTMLInputElement>(`vote-camp-${camp}`).click();
  el<HTMLSelectElement>('vote-departement-select').value = code;
}

function valider(): void {
  el<HTMLButtonElement>('vote-submit-button').click();
}

const reponse = (status: number) => ({ status, ok: status >= 200 && status < 300 });

describe('site de vote', () => {
  beforeEach(() => {
    localStorage.clear();
    chargerPage();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function demarrer(fetchImpl: unknown, delaiMs?: number) {
    initialiserVote({
      racine: document,
      departements,
      fetchImpl: fetchImpl as FetchSimule,
      stockage: localStorage,
      delaiMs,
    });
  }

  it('propose la liste des 101 départements (AC1.1.2, BR2.7)', () => {
    demarrer(vi.fn());

    const options = [...el<HTMLSelectElement>('vote-departement-select').options];
    expect(options).toHaveLength(102);
    expect(options.map((o) => o.value)).toEqual([
      '',
      ...departements.map((d) => d.codeDepartement),
    ]);
    expect(options.find((o) => o.value === '2A')?.textContent).toContain('Corse-du-Sud');
  });

  it('n’envoie rien tant que le camp et le département ne sont pas choisis (BR2.1)', () => {
    const fetchImpl = vi.fn();
    demarrer(fetchImpl);

    valider();
    expect(el('vote-validation-message').hidden).toBe(false);

    choisir('chocolatine', '');
    valider();
    expect(el('vote-validation-message').hidden).toBe(false);

    choisir(null, '75');
    el<HTMLInputElement>('vote-camp-chocolatine').checked = false;
    valider();
    expect(el('vote-validation-message').hidden).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('envoie POST /api/votes puis confirme, masque le formulaire et pose l’indicateur (BR2.2)', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(reponse(201));
    demarrer(fetchImpl);
    choisir('pain-au-chocolat', '2A');

    valider();

    await vi.waitFor(() => expect(el('vote-confirmation').hidden).toBe(false));
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe('/api/votes');
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(init.headers['X-Api-Version']).toBe('1');
    expect(JSON.parse(init.body)).toEqual({ camp: 'pain-au-chocolat', codeDepartement: '2A' });
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(el('vote-form').hidden).toBe(true);
    expect(localStorage.getItem('aVote')).toBe('true');
  });

  it('affiche « déjà voté » sans formulaire quand l’indicateur existe à l’ouverture (BR2.4)', () => {
    localStorage.setItem('aVote', 'true');
    const fetchImpl = vi.fn();

    demarrer(fetchImpl);

    expect(el('vote-deja-vote').hidden).toBe(false);
    expect(el('vote-form').hidden).toBe(true);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('propose le formulaire quand le stockage du navigateur est vide (BR2.5)', () => {
    demarrer(vi.fn());

    expect(el('vote-form').hidden).toBe(false);
    expect(el('vote-deja-vote').hidden).toBe(true);
  });

  it('garde le choix, affiche l’erreur et permet de réessayer sans tentative automatique (BR2.3)', async () => {
    const fetchImpl = vi
      .fn()
      .mockRejectedValueOnce(new Error('réseau coupé'))
      .mockResolvedValueOnce(reponse(500))
      .mockResolvedValueOnce(reponse(201));
    demarrer(fetchImpl);
    choisir('chocolatine', '75');

    valider();
    await vi.waitFor(() => expect(el('vote-erreur').hidden).toBe(false));
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(el('vote-erreur-message').textContent).toContain('réessayez');
    expect(el<HTMLInputElement>('vote-camp-chocolatine').checked).toBe(true);
    expect(el<HTMLSelectElement>('vote-departement-select').value).toBe('75');
    expect(el('vote-form').hidden).toBe(false);
    expect(localStorage.getItem('aVote')).toBeNull();

    el('vote-retry-button').click();
    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledTimes(2));
    await vi.waitFor(() =>
      expect(el<HTMLButtonElement>('vote-submit-button').disabled).toBe(false),
    );
    expect(el('vote-erreur').hidden).toBe(false);

    el('vote-retry-button').click();
    await vi.waitFor(() => expect(el('vote-confirmation').hidden).toBe(false));
    expect(el('vote-erreur').hidden).toBe(true);
    expect(localStorage.getItem('aVote')).toBe('true');
  });

  it('invite à réessayer plus tard sur une réponse 429 et garde le choix (BR2.6)', async () => {
    demarrer(vi.fn().mockResolvedValue(reponse(429)));
    choisir('pain-au-chocolat', '13');

    valider();

    await vi.waitFor(() => expect(el('vote-erreur').hidden).toBe(false));
    expect(el('vote-erreur-message').textContent).toContain('plus tard');
    expect(el('vote-retry-button').hidden).toBe(true);
    expect(el('vote-form').hidden).toBe(false);
    expect(el<HTMLInputElement>('vote-camp-pain-au-chocolat').checked).toBe(true);
    expect(el<HTMLSelectElement>('vote-departement-select').value).toBe('13');
  });

  it('désactive Valider pendant l’envoi pour éviter un double clic (BR2.8)', async () => {
    let terminer: (valeur: { status: number; ok: boolean }) => void = () => {};
    const fetchImpl = vi.fn().mockReturnValue(new Promise((resolve) => (terminer = resolve)));
    demarrer(fetchImpl);
    choisir('chocolatine', '75');

    valider();
    valider();

    expect(el<HTMLButtonElement>('vote-submit-button').disabled).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    terminer(reponse(201));
    await vi.waitFor(() => expect(el('vote-confirmation').hidden).toBe(false));
  });

  it('abandonne l’envoi après 10 secondes et affiche l’erreur avec Réessayer (BR2.3)', async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn(
      (_url: string, init: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener('abort', () => reject(new Error('délai dépassé')));
        }),
    );
    demarrer(fetchImpl);
    choisir('chocolatine', '75');

    valider();
    await vi.advanceTimersByTimeAsync(9999);
    expect(el('vote-erreur').hidden).toBe(true);
    await vi.advanceTimersByTimeAsync(1);

    expect(el('vote-erreur').hidden).toBe(false);
    expect(el('vote-retry-button').hidden).toBe(false);
    expect(el<HTMLButtonElement>('vote-submit-button').disabled).toBe(false);
  });

  describe('signaux avec la carte (AC1.1.2, [Q2], [Q5])', () => {
    const choisirSurCarte = (codeDepartement: string) =>
      document.dispatchEvent(
        new CustomEvent('departement-choisi', { detail: { codeDepartement } }),
      );

    it('émet « vote-confirme » sur le document après une réponse 201', async () => {
      const recu = vi.fn();
      document.addEventListener('vote-confirme', recu);
      demarrer(vi.fn().mockResolvedValue(reponse(201)));
      choisir('chocolatine', '33');

      valider();

      await vi.waitFor(() => expect(recu).toHaveBeenCalledTimes(1));
      document.removeEventListener('vote-confirme', recu);
    });

    it('n’émet pas « vote-confirme » quand l’envoi échoue', async () => {
      const recu = vi.fn();
      document.addEventListener('vote-confirme', recu);
      demarrer(vi.fn().mockResolvedValue(reponse(500)));
      choisir('chocolatine', '33');

      valider();

      await vi.waitFor(() => expect(el('vote-erreur').hidden).toBe(false));
      expect(recu).not.toHaveBeenCalled();
      document.removeEventListener('vote-confirme', recu);
    });

    it('préremplit le sélecteur à la réception de « departement-choisi »', () => {
      demarrer(vi.fn());

      choisirSurCarte('2B');

      expect(el<HTMLSelectElement>('vote-departement-select').value).toBe('2B');
    });

    it('ignore le signal quand le formulaire est masqué, en cours d’envoi ou après un vote', async () => {
      let terminer: (valeur: { status: number; ok: boolean }) => void = () => {};
      const fetchImpl = vi.fn().mockReturnValue(new Promise((resolve) => (terminer = resolve)));
      demarrer(fetchImpl);
      choisir('chocolatine', '75');

      valider();
      choisirSurCarte('13');
      expect(el<HTMLSelectElement>('vote-departement-select').value).toBe('75');

      terminer(reponse(201));
      await vi.waitFor(() => expect(el('vote-confirmation').hidden).toBe(false));
      choisirSurCarte('13');
      expect(el<HTMLSelectElement>('vote-departement-select').value).toBe('75');
    });

    it('ignore le signal quand l’indicateur « déjà voté » existe à l’ouverture', () => {
      localStorage.setItem('aVote', 'true');
      demarrer(vi.fn());

      choisirSurCarte('13');

      expect(el<HTMLSelectElement>('vote-departement-select').value).toBe('');
    });

    it('affiche la confirmation 10 secondes puis « Vous avez déjà voté »', async () => {
      vi.useFakeTimers();
      demarrer(vi.fn().mockResolvedValue(reponse(201)));
      choisir('chocolatine', '75');

      valider();
      await vi.advanceTimersByTimeAsync(0);
      expect(el('vote-confirmation').hidden).toBe(false);
      await vi.advanceTimersByTimeAsync(9999);
      expect(el('vote-confirmation').hidden).toBe(false);
      expect(el('vote-deja-vote').hidden).toBe(true);
      await vi.advanceTimersByTimeAsync(1);

      expect(el('vote-confirmation').hidden).toBe(true);
      expect(el('vote-deja-vote').hidden).toBe(false);
    });
  });
});
