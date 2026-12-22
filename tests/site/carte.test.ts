import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { calculerResultats } from '../../src/shared/calcul';
import { listerDepartements } from '../../src/shared/referentiel';
import { initialiserCarte } from '../../site/carte.js';

const codes = listerDepartements().map((d) => d.codeDepartement);

type Compteurs = Record<string, [pain: number, chocolatine: number]>;

/** Réponse de GET /api/resultats construite avec le calcul du serveur (jamais recalculée côté site). */
function resultats(compteurs: Compteurs = {}) {
  return {
    departements: calculerResultats(
      Object.entries(compteurs).map(([codeDepartement, [pain, chocolatine]]) => ({
        codeDepartement,
        compteurPainAuChocolat: pain,
        compteurChocolatine: chocolatine,
      })),
    ),
  };
}

const reponseOk = (corps: unknown) => ({ ok: true, status: 200, json: async () => corps });
const reponseKo = (status: number) => ({ ok: false, status, json: async () => ({}) });

function chargerPage(): void {
  const html = readFileSync(resolve(process.cwd(), 'site/index.html'), 'utf8');
  const page = new DOMParser().parseFromString(html, 'text/html');
  document.body.innerHTML = page.body.innerHTML;
}

function el<T extends Element = HTMLElement>(testid: string): T {
  const element = document.querySelector<T>(`[data-testid="${testid}"]`);
  if (!element) throw new Error(`élément absent : ${testid}`);
  return element;
}

const zone = (code: string) => el<SVGPathElement>(`carte-zone-${code}`);

type FetchSimule = NonNullable<Parameters<typeof initialiserCarte>[0]>['fetchImpl'];
const instances: ReturnType<typeof initialiserCarte>[] = [];

function demarrer(fetchImpl: unknown, options: { delaiMs?: number } = {}) {
  const carte = initialiserCarte({
    racine: document,
    fetchImpl: fetchImpl as FetchSimule,
    ...options,
  });
  instances.push(carte);
  return carte;
}

async function demarrerAvec(compteurs: Compteurs = {}) {
  const fetchImpl = vi.fn().mockResolvedValue(reponseOk(resultats(compteurs)));
  await demarrer(fetchImpl).chargementInitial;
  return fetchImpl;
}

describe('carte de France', () => {
  beforeEach(() => {
    chargerPage();
  });

  afterEach(() => {
    vi.useRealTimers();
    for (const carte of instances.splice(0)) carte.arreter();
  });

  describe('zones et couleurs (AC2.1.1, AC2.1.2, AC2.3.1, AC2.4.1)', () => {
    it('porte une zone avec identifiant pour chacun des 101 départements', () => {
      const zones = [...document.querySelectorAll('[data-testid^="carte-zone-"]')];

      expect(zones).toHaveLength(101);
      expect(zones.map((z) => z.getAttribute('data-testid'))).toEqual(
        expect.arrayContaining(codes.map((c) => `carte-zone-${c}`)),
      );
      expect(zone('33').id).toBe('zone-33');
      expect(zone('2A').id).toBe('zone-2A');
    });

    it('colore chaque zone selon campMajoritaire sans recalculer', async () => {
      await demarrerAvec({ '33': [38, 62], '75': [70, 30] });

      expect(zone('33').classList.contains('camp-chocolatine')).toBe(true);
      expect(zone('75').classList.contains('camp-pain-au-chocolat')).toBe(true);
      expect(zone('33').classList.contains('camp-pain-au-chocolat')).toBe(false);
    });

    it('colore en neutre une égalité et un département sans vote', async () => {
      await demarrerAvec({ '18': [5, 5] });

      expect(zone('18').classList.contains('camp-neutre')).toBe(true);
      expect(zone('01').classList.contains('camp-neutre')).toBe(true);
      expect(zone('18').classList.contains('camp-chocolatine')).toBe(false);
    });

    it('rend sélectionnables les encarts Corse et outre-mer comme les autres zones', () => {
      const corse = el('carte-encart-corse');
      const outreMer = el('carte-encart-outre-mer');

      expect([...corse.querySelectorAll('[data-testid^="carte-zone-"]')]).toHaveLength(2);
      expect([...outreMer.querySelectorAll('[data-testid^="carte-zone-"]')]).toHaveLength(5);
      for (const code of ['2A', '2B', '971', '972', '973', '974', '976', '33']) {
        expect(zone(code).getAttribute('role')).toBe('button');
        expect(zone(code).getAttribute('tabindex')).toBe('0');
      }
    });
  });

  describe('accessibilité (AC2.6.2)', () => {
    it('donne un nom accessible « Gironde, chocolatine 62 % » et ses variantes', async () => {
      await demarrerAvec({ '33': [38, 62], '75': [70, 30], '18': [4, 4] });

      expect(zone('33').getAttribute('aria-label')).toBe('Gironde, chocolatine 62 %');
      expect(zone('75').getAttribute('aria-label')).toBe('Paris, pain au chocolat 70 %');
      expect(zone('18').getAttribute('aria-label')).toBe('Cher, égalité');
      expect(zone('01').getAttribute('aria-label')).toBe('Ain, aucun vote');
    });

    it('ne s’appuie pas sur la couleur seule : un motif par camp, repris par la feuille de style', () => {
      const css = readFileSync(resolve(process.cwd(), 'site/carte.css'), 'utf8');

      for (const motif of ['pain-au-chocolat', 'chocolatine', 'neutre']) {
        expect(document.querySelector(`pattern#motif-${motif}`)).not.toBeNull();
        expect(css).toMatch(
          new RegExp(`\\.camp-${motif}\\s*\\{[^}]*fill:\\s*url\\(#motif-${motif}\\)`),
        );
      }
    });

    it('affiche une légende à trois entrées avec libellé, couleur et motif', () => {
      const entrees = [...el('carte-legende').querySelectorAll('[data-testid^="carte-legende-"]')];

      expect(entrees.map((e) => e.getAttribute('data-testid'))).toEqual([
        'carte-legende-pain-au-chocolat',
        'carte-legende-chocolatine',
        'carte-legende-neutre',
      ]);
      expect(entrees.map((e) => e.textContent?.trim())).toEqual([
        'Pain au chocolat',
        'Chocolatine',
        'Égalité / aucun vote',
      ]);
      for (const entree of entrees) {
        expect(entree.querySelector('svg .legende-echantillon')).not.toBeNull();
      }
    });
  });

  describe('panneau de détail (AC2.2.1, AC1.1.2, AC2.6.1)', () => {
    const panneau = () => el('carte-panneau');
    const texte = () => panneau().textContent ?? '';

    it.each(['mouseenter', 'click', 'touchstart', 'focus'])(
      's’ouvre sur « %s » avec le nom du département',
      async (evenement) => {
        await demarrerAvec({ '33': [19, 31] });
        expect(panneau().hidden).toBe(true);

        zone('33').dispatchEvent(new Event(evenement));

        expect(panneau().hidden).toBe(false);
        expect(el('carte-panneau-titre').textContent).toBe('Gironde');
      },
    );

    it('prend le focus quand il s’ouvre au toucher (mobile)', async () => {
      await demarrerAvec({ '33': [19, 31] });

      zone('33').dispatchEvent(new Event('touchstart'));

      expect(document.activeElement).toBe(panneau());
    });

    it('affiche les pourcentages arrondis des deux camps, sans nombre de votes', async () => {
      await demarrerAvec({ '33': [19, 31] });

      zone('33').dispatchEvent(new Event('click'));

      expect(el('carte-panneau-pain-au-chocolat').textContent).toBe('Pain au chocolat 38 %');
      expect(el('carte-panneau-chocolatine').textContent).toBe('Chocolatine 62 %');
      expect(texte()).not.toMatch(/\b(19|31|50)\b/);
      expect(el('carte-panneau-aucun-vote').hidden).toBe(true);
    });

    it('affiche les deux pourcentages en cas d’égalité', async () => {
      await demarrerAvec({ '18': [4, 4] });

      zone('18').dispatchEvent(new Event('click'));

      expect(el('carte-panneau-titre').textContent).toBe('Cher');
      expect(el('carte-panneau-pain-au-chocolat').textContent).toBe('Pain au chocolat 50 %');
      expect(el('carte-panneau-chocolatine').textContent).toBe('Chocolatine 50 %');
      expect(el('carte-panneau-aucun-vote').hidden).toBe(true);
    });

    it('affiche « Aucun vote pour l’instant » à la place des pourcentages', async () => {
      await demarrerAvec({});

      zone('01').dispatchEvent(new Event('click'));

      expect(el('carte-panneau-aucun-vote').hidden).toBe(false);
      expect(el('carte-panneau-aucun-vote').textContent).toBe('Aucun vote pour l’instant');
      expect(el('carte-panneau-pain-au-chocolat').hidden).toBe(true);
      expect(el('carte-panneau-chocolatine').hidden).toBe(true);
      expect(texte()).not.toContain('%');
    });

    it('se ferme avec Échap et rend le focus à la zone, ou sur un clic ailleurs', async () => {
      await demarrerAvec({ '33': [19, 31] });
      zone('33').dispatchEvent(new Event('click'));
      el<HTMLButtonElement>('carte-panneau-choisir-button').focus();

      el('carte-panneau-choisir-button').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );

      expect(panneau().hidden).toBe(true);
      expect(document.activeElement).toBe(zone('33'));

      zone('33').dispatchEvent(new Event('click'));
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(panneau().hidden).toBe(true);
    });

    it('« Choisir ce département » émet departement-choisi avec le code', async () => {
      await demarrerAvec({ '2A': [1, 0] });
      const recus: unknown[] = [];
      document.addEventListener('departement-choisi', (e) => recus.push((e as CustomEvent).detail));
      zone('2A').dispatchEvent(new Event('click'));

      el('carte-panneau-choisir-button').click();

      expect(el('carte-panneau-choisir-button').textContent?.trim()).toBe('Choisir ce département');
      expect(recus).toEqual([{ codeDepartement: '2A' }]);
    });

    it('suit l’ordre de tabulation : zone, puis « Choisir », puis zone suivante', async () => {
      await demarrerAvec({ '33': [19, 31] });
      const touche = (cible: Element, shiftKey = false) => {
        const evenement = new KeyboardEvent('keydown', {
          key: 'Tab',
          shiftKey,
          bubbles: true,
          cancelable: true,
        });
        cible.dispatchEvent(evenement);
        return evenement.defaultPrevented;
      };
      const bouton = el<HTMLButtonElement>('carte-panneau-choisir-button');
      zone('33').focus();
      expect(panneau().hidden).toBe(false);

      expect(touche(zone('33'))).toBe(true);
      expect(document.activeElement).toBe(bouton);

      expect(touche(bouton, true)).toBe(true);
      expect(document.activeElement).toBe(zone('33'));

      touche(bouton);
      expect(document.activeElement).toBe(zone('34'));
    });
  });

  describe('tableau des résultats et états (AC2.6.1, AC2.6.2, AC2.3.1)', () => {
    const lignes = () =>
      [...document.querySelectorAll('[data-testid="carte-tableau-corps"] tr')].map((tr) =>
        [...tr.querySelectorAll('td')].map((td) => td.textContent?.trim()),
      );

    it('propose le lien « Passer la carte » avant la carte ; il ouvre le tableau et lui donne le focus', async () => {
      await demarrerAvec({ '33': [19, 31] });
      const lien = el<HTMLAnchorElement>('carte-lien-passer');
      const region = el('carte-tableau-region');

      expect(lien.textContent?.trim()).toBe('Passer la carte');
      expect(lien.getAttribute('href')).toBe('#carte-tableau-region');
      expect(
        lien.compareDocumentPosition(el('carte-conteneur')) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(region.hidden).toBe(true);

      lien.click();

      expect(region.hidden).toBe(false);
      expect(document.activeElement).toBe(region);
    });

    it('affiche un tableau trié par code, avec titre et en-têtes, derrière une commande', async () => {
      const inverse = { departements: resultats({ '33': [19, 31] }).departements.reverse() };
      await demarrer(vi.fn().mockResolvedValue(reponseOk(inverse))).chargementInitial;
      const commande = el<HTMLButtonElement>('carte-tableau-toggle');

      expect(commande.textContent?.trim()).toBe('Voir le tableau des résultats');
      expect(commande.getAttribute('aria-expanded')).toBe('false');
      commande.click();
      expect(commande.getAttribute('aria-expanded')).toBe('true');
      expect(el('carte-tableau-region').hidden).toBe(false);

      expect(el('carte-tableau').querySelector('caption')?.textContent).toMatch(/par département/);
      const entetes = [...el('carte-tableau').querySelectorAll('thead th')];
      expect(entetes.map((th) => th.textContent?.trim())).toEqual([
        'Code',
        'Département',
        'Pain au chocolat',
        'Chocolatine',
        'Camp majoritaire',
      ]);
      expect(entetes.every((th) => th.getAttribute('scope') === 'col')).toBe(true);
      expect(lignes().map((l) => l[0])).toEqual(codes);
      expect(lignes().find((l) => l[0] === '33')).toEqual([
        '33',
        'Gironde',
        '38 %',
        '62 %',
        'Chocolatine',
      ]);
    });

    it('garde les 101 lignes à 0 % et signale « Aucun vote pour l’instant » quand tout est à zéro', async () => {
      await demarrerAvec({});

      expect(lignes()).toHaveLength(101);
      expect(lignes().every((l) => l[2] === '0 %' && l[3] === '0 %')).toBe(true);
      expect(el('carte-tableau-vide').hidden).toBe(false);
      expect(el('carte-tableau-vide').textContent).toBe('Aucun vote pour l’instant');
    });

    it('masque ce message dès qu’un département a des votes', async () => {
      await demarrerAvec({ '75': [1, 0] });

      expect(el('carte-tableau-vide').hidden).toBe(true);
    });

    it('passe de Chargement à Données avec l’état annoncé', async () => {
      let terminer: (valeur: unknown) => void = () => {};
      const fetchImpl = vi.fn().mockReturnValue(new Promise((resolve) => (terminer = resolve)));
      const { chargementInitial } = demarrer(fetchImpl);

      expect(el('carte-section').dataset.etat).toBe('chargement');
      expect(el('carte-chargement').hidden).toBe(false);
      expect(el('carte-chargement').textContent).toContain('Chargement de la carte');
      expect(el('carte-chargement').getAttribute('role')).toBe('status');
      expect(el('carte-donnees').hidden).toBe(true);

      terminer(reponseOk(resultats({ '33': [19, 31] })));
      await chargementInitial;

      expect(el('carte-section').dataset.etat).toBe('donnees');
      expect(el('carte-chargement').hidden).toBe(true);
      expect(el('carte-donnees').hidden).toBe(false);
      expect(el('carte-erreur').hidden).toBe(true);
    });

    it('affiche l’erreur avec « Réessayer » et laisse le vote possible', async () => {
      const fetchImpl = vi.fn().mockRejectedValue(new Error('réseau coupé'));
      await demarrer(fetchImpl).chargementInitial;

      expect(el('carte-section').dataset.etat).toBe('erreur');
      expect(el('carte-erreur').hidden).toBe(false);
      expect(el('carte-erreur').getAttribute('role')).toBe('alert');
      expect(el('carte-erreur-message').textContent).toMatch(/carte/);
      expect(el('carte-retry-button').textContent?.trim()).toBe('Réessayer');
      expect(el('carte-donnees').hidden).toBe(true);
      expect(el('carte-section').contains(el('vote-form'))).toBe(false);
      expect(el('vote-form').hidden).toBe(false);
      expect(el<HTMLButtonElement>('vote-submit-button').disabled).toBe(false);

      fetchImpl.mockResolvedValue(reponseOk(resultats({ '33': [19, 31] })));
      el('carte-retry-button').click();

      await vi.waitFor(() => expect(el('carte-section').dataset.etat).toBe('donnees'));
      expect(zone('33').getAttribute('aria-label')).toBe('Gironde, chocolatine 62 %');
    });
  });

  describe('lecture des résultats et actualisation après un vote (AC2.5.1, AC2.5.2, NFR2.1, NFR7.1)', () => {
    it('lit /api/resultats avec l’en-tête X-Api-Version: 1 et un délai maximal', async () => {
      const fetchImpl = await demarrerAvec({});

      expect(fetchImpl).toHaveBeenCalledTimes(1);
      const [url, init] = fetchImpl.mock.calls[0]!;
      expect(url).toBe('/api/resultats');
      expect(init.headers['X-Api-Version']).toBe('1');
      expect(init.signal).toBeInstanceOf(AbortSignal);
    });

    it('abandonne une lecture après 10 secondes, retente une fois, puis affiche l’erreur', async () => {
      vi.useFakeTimers();
      const fetchImpl = vi.fn(
        (_url: string, init: { signal: AbortSignal }) =>
          new Promise((_resolve, reject) => {
            init.signal.addEventListener('abort', () => reject(new Error('délai dépassé')));
          }),
      );
      demarrer(fetchImpl);

      await vi.advanceTimersByTimeAsync(9999);
      expect(fetchImpl).toHaveBeenCalledTimes(1);
      expect(el('carte-section').dataset.etat).toBe('chargement');
      await vi.advanceTimersByTimeAsync(1);
      expect(fetchImpl).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(10000);

      expect(el('carte-section').dataset.etat).toBe('erreur');
      expect(fetchImpl).toHaveBeenCalledTimes(2);
    });

    it('réussit à la nouvelle tentative automatique après un premier échec', async () => {
      const fetchImpl = vi
        .fn()
        .mockResolvedValueOnce(reponseKo(500))
        .mockResolvedValueOnce(reponseOk(resultats({ '33': [19, 31] })));

      await demarrer(fetchImpl).chargementInitial;

      expect(fetchImpl).toHaveBeenCalledTimes(2);
      expect(el('carte-section').dataset.etat).toBe('donnees');
    });

    it.each([
      [
        'pourcentage supérieur à 100',
        (d: Record<string, unknown>) => (d.pourcentageChocolatine = 140),
      ],
      ['camp inconnu', (d: Record<string, unknown>) => (d.campMajoritaire = '<img>')],
      [
        'pourcentage non numérique',
        (d: Record<string, unknown>) => (d.pourcentageChocolatine = '50'),
      ],
    ])('refuse une réponse hors contrat : %s', async (_cas, alterer) => {
      const horsContrat = resultats({ '33': [19, 31] });
      alterer(horsContrat.departements[0] as unknown as Record<string, unknown>);
      const fetchImpl = vi.fn().mockResolvedValue(reponseOk(horsContrat));

      await demarrer(fetchImpl).chargementInitial;

      expect(el('carte-section').dataset.etat).toBe('erreur');
      expect(zone('01').getAttribute('aria-label')).toBe('Ain');
    });

    it('relit une seule fois après « vote-confirme » et redessine en moins de 2 s sans rechargement', async () => {
      const fetchImpl = vi
        .fn()
        .mockResolvedValueOnce(reponseOk(resultats({ '13': [1, 0] })))
        .mockResolvedValueOnce(reponseOk(resultats({ '13': [1, 3] })));
      await demarrer(fetchImpl).chargementInitial;
      const zoneAvant = zone('13');
      expect(zoneAvant.classList.contains('camp-pain-au-chocolat')).toBe(true);
      const debut = performance.now();

      document.dispatchEvent(new CustomEvent('vote-confirme'));

      await vi.waitFor(() => expect(zone('13').classList.contains('camp-chocolatine')).toBe(true));
      expect(performance.now() - debut).toBeLessThan(2000);
      expect(fetchImpl).toHaveBeenCalledTimes(2);
      expect(zone('13')).toBe(zoneAvant);
      expect(zone('13').classList.contains('camp-pain-au-chocolat')).toBe(false);
      expect(el('carte-section').dataset.etat).toBe('donnees');
      expect(
        document.querySelector('[data-testid="carte-tableau-ligne-13"] td:nth-child(4)')
          ?.textContent,
      ).toBe('75 %');
    });

    it('garde la confirmation du vote et affiche l’erreur de la carte si la relecture échoue', async () => {
      const fetchImpl = vi
        .fn()
        .mockResolvedValueOnce(reponseOk(resultats({})))
        .mockRejectedValue(new Error('réseau coupé'));
      await demarrer(fetchImpl).chargementInitial;
      el('vote-confirmation').hidden = false;

      document.dispatchEvent(new CustomEvent('vote-confirme'));

      await vi.waitFor(() => expect(el('carte-section').dataset.etat).toBe('erreur'));
      expect(el('vote-confirmation').hidden).toBe(false);
      expect(el('carte-retry-button').textContent?.trim()).toBe('Réessayer');
    });
  });
});
