import { timingSafeEqual } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleAutorisee, cleConfigurationValide } from '../../src/argumentaire/cle';

vi.mock('node:crypto', async (importOriginal) => {
  const reel = await importOriginal<typeof import('node:crypto')>();
  return { ...reel, timingSafeEqual: vi.fn(reel.timingSafeEqual) };
});

// Clé de test fabriquée sur place : jamais une vraie clé d'administration.
const CLE = 'k'.repeat(32) + '-test';

describe('clé d’administration (BR6.8, NFR3.2)', () => {
  beforeEach(() => {
    vi.mocked(timingSafeEqual).mockClear();
  });

  it('accepte la clé juste', () => {
    expect(cleAutorisee(CLE, CLE)).toBe(true);
  });

  it('refuse une clé absente, vide ou fausse', () => {
    expect(cleAutorisee(undefined, CLE)).toBe(false);
    expect(cleAutorisee('', CLE)).toBe(false);
    expect(cleAutorisee('x'.repeat(CLE.length), CLE)).toBe(false);
    expect(cleAutorisee(`${CLE}x`, CLE)).toBe(false);
  });

  it('refuse une clé reçue trop courte (moins de 32 caractères)', () => {
    expect(cleAutorisee(CLE.slice(0, 31), CLE)).toBe(false);
  });

  it('compare à temps constant, y compris pour des longueurs différentes', () => {
    cleAutorisee('court', CLE);
    cleAutorisee(`${CLE}-plus-longue`, CLE);

    const appels = vi.mocked(timingSafeEqual).mock.calls;
    expect(appels).toHaveLength(2);
    for (const [a, b] of appels) {
      expect((a as Buffer).length).toBe((b as Buffer).length);
    }
  });

  it('échoue fermé quand la clé de configuration est absente, vide ou de moins de 32 caractères', () => {
    const courte = 'a'.repeat(31);

    expect(cleConfigurationValide(undefined)).toBe(false);
    expect(cleConfigurationValide('')).toBe(false);
    expect(cleConfigurationValide(courte)).toBe(false);
    expect(cleConfigurationValide('a'.repeat(32))).toBe(true);
    expect(cleAutorisee(courte, courte)).toBe(false);
    expect(cleAutorisee('', '')).toBe(false);
    expect(cleAutorisee(undefined, undefined)).toBe(false);
  });
});
