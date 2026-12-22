import { spawnSync } from 'node:child_process';
import { accessSync, constants, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Contrôles du test de fumée (NFR8.10) : le script réel exige un déploiement, il n'est donc pas lancé
// ici contre AWS. On vérifie sa présence, sa syntaxe, ses refus d'entrée et son usage de `curl` seul.
const script = join(process.cwd(), 'scripts', 'test-fumee.sh');
const source = () => readFileSync(script, 'utf8');

/** Lance le script avec un environnement minimal (aucune variable AWS) ; les cas testés échouent avant tout appel réseau. */
function lancer(args: string[], env: Record<string, string> = {}) {
  return spawnSync('bash', [script, ...args], {
    encoding: 'utf8',
    env: { PATH: '/usr/bin:/bin', ...env },
  });
}

describe('scripts/test-fumee.sh', () => {
  it('existe, est exécutable et passe `bash -n`', () => {
    expect(() => accessSync(script, constants.X_OK)).not.toThrow();

    const syntaxe = spawnSync('bash', ['-n', script], { encoding: 'utf8' });

    expect(syntaxe.status).toBe(0);
    expect(syntaxe.stderr).toBe('');
  });

  it('refuse l’absence d’argument avec un code non nul et un message d’usage', () => {
    const resultat = lancer([]);

    expect(resultat.status).not.toBe(0);
    expect(resultat.stderr).toMatch(/usage/i);
    expect(resultat.stderr).toContain('URL');
  });

  it('refuse une URL qui n’est pas en http(s) sans appeler le réseau', () => {
    const resultat = lancer(['d1234.cloudfront.net']);

    expect(resultat.status).not.toBe(0);
    expect(resultat.stderr).toMatch(/https?:\/\//);
  });

  it('n’utilise que curl, vise les trois routes, accepte une URL sans barre finale et n’écrit aucune clé', () => {
    const texte = source();

    expect(texte).toMatch(/set -euo pipefail/);
    expect(texte).toContain('${1%/}');
    expect(texte).toContain('/api/votes');
    expect(texte).toContain('/api/resultats');
    expect(texte).toContain('/api/argumentaire');
    expect(texte).toContain('argumentaire_indisponible');
    for (const interdit of ['wget', 'aws ', 'terraform', 'python', 'node ', 'jq ']) {
      expect(texte, interdit).not.toContain(interdit);
    }
    // aucune clé d'administration : ni l'en-tête, ni la route de régénération, ni la variable
    expect(texte).not.toMatch(/X-Cle-Administration|CLE_ADMINISTRATION|regeneration/i);
  });
});
