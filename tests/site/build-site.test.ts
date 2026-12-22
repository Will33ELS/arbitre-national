import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { beforeAll, describe, expect, it } from 'vitest';

// Contrôles de la construction du site (NFR3.2, NFR5.4, NFR5.5, NFR7.3) : on lance le vrai script.
const racine = process.cwd();
const dossierSite = resolve(racine, 'dist/site');

function fichiers(dossier: string): string[] {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    return statSync(chemin).isDirectory() ? fichiers(chemin) : [chemin];
  });
}

let page = '';
let fond = '';

describe('construction du site', () => {
  beforeAll(() => {
    execFileSync('bash', ['scripts/build.sh'], { cwd: racine, stdio: 'pipe' });
    page = readFileSync(join(dossierSite, 'index.html'), 'utf8');
    const debut = page.indexOf('<!-- fond-carte:debut -->');
    const fin = page.indexOf('<!-- fond-carte:fin -->');
    fond = debut >= 0 && fin > debut ? page.slice(debut, fin) : '';
  }, 120_000);

  it('pèse au plus 300 Ko compressé au total (NFR3.2)', () => {
    const total = fichiers(dossierSite).reduce(
      (somme, chemin) => somme + gzipSync(readFileSync(chemin)).length,
      0,
    );

    expect(total).toBeGreaterThan(0);
    expect(total).toBeLessThanOrEqual(300 * 1024);
  });

  it('ne contient ni script ni style en ligne, ni attribut style (NFR5.4)', () => {
    expect(page).toContain('<svg');
    expect(page).not.toMatch(/<script(?![^>]*\ssrc=)/i);
    expect(page).not.toMatch(/<style/i);
    expect(page).not.toMatch(/\sstyle\s*=/i);
    expect(page).not.toMatch(/\son[a-z]+\s*=/i);
  });

  it('a un fond de carte sans aucune référence externe (NFR5.5)', () => {
    expect(fond.length).toBeGreaterThan(1000);
    expect(fond).not.toMatch(/<script|<style|<image|<use|<foreignObject/i);
    const urls = [...fond.matchAll(/(?:https?:)?\/\/[^\s"')]+/g)].map((m) => m[0]);
    expect(urls.filter((url) => url !== 'http://www.w3.org/2000/svg')).toEqual([]);
    expect(fond).not.toMatch(/xlink:href|\shref\s*=\s*"(?!#)/i);
  });

  it('référence carte.js et carte.css par des noms à empreinte, présents dans dist/site (NFR7.3)', () => {
    const js = page.match(/src="(carte\.[0-9a-f]{8}\.js)"/)?.[1];
    const css = page.match(/href="(carte\.[0-9a-f]{8}\.css)"/)?.[1];

    expect(js).toBeDefined();
    expect(css).toBeDefined();
    expect(existsSync(join(dossierSite, js!))).toBe(true);
    expect(existsSync(join(dossierSite, css!))).toBe(true);
    expect(page).not.toMatch(/(?:src|href)="carte\.(?:js|css)"/);
  });

  it('référence argumentaire.js par un nom à empreinte, présent dans dist/site (NFR7.3)', () => {
    const js = page.match(/src="(argumentaire\.[0-9a-f]{8}\.js)"/)?.[1];

    expect(js).toBeDefined();
    expect(existsSync(join(dossierSite, js!))).toBe(true);
    expect(page).not.toMatch(/src="argumentaire\.js"/);
  });

  it('garde le panneau de l’argumentaire sans script ni style en ligne (NFR3.1, NFR5.4)', () => {
    const debut = page.indexOf('data-testid="argumentaire-section"');
    const fin = page.indexOf('</section>', debut);

    expect(debut).toBeGreaterThan(-1);
    const panneau = page.slice(debut, fin);
    expect(panneau).not.toMatch(/<script|<style|\sstyle\s*=|\son[a-z]+\s*=/i);
  });

  it('construit la Lambda de l’argumentaire en un fichier, SDK externe (dist/argumentaire/index.js)', () => {
    const chemin = join(racine, 'dist/argumentaire/index.js');

    expect(existsSync(chemin)).toBe(true);
    const code = readFileSync(chemin, 'utf8');
    // Le SDK Bedrock et DynamoDB sont fournis par le runtime Node.js 22 : ils restent externes.
    expect(code).toContain('@aws-sdk/client-bedrock-runtime');
    expect(code).toContain('@aws-sdk/client-dynamodb');
    expect(statSync(chemin).size).toBeLessThan(200 * 1024);
  });

  it('publie Pico.css auto-hébergé, sans feuille de style externe (NFR5.5)', () => {
    expect(existsSync(join(dossierSite, 'pico.min.css'))).toBe(true);
    expect(page).toContain('href="pico.min.css"');
    expect(page).not.toMatch(/<link[^>]+href="(?:https?:)?\/\//i);
    expect(page).not.toMatch(/<script[^>]+src="(?:https?:)?\/\//i);
  });
});
