// Génère le fond de carte SVG des départements et l'insère dans site/index.html, entre les
// marqueurs `<!-- fond-carte:debut -->` et `<!-- fond-carte:fin -->`.
//
//   node scripts/generer-fond-carte.mjs
//
// Source des tracés : projet « france-geojson » (Grégoire David), construit à partir des contours
// IGN Admin Express COG et publié sous Licence Ouverte (Etalab). La source et la licence sont
// rappelées en pied de page (site/index.html). Les noms et les zones viennent du référentiel
// unique `referentiel/departements.json`. Aucune dépendance : projection, simplification
// (Douglas-Peucker) et écriture sont faites ici. Le SVG produit ne contient ni script, ni style en
// ligne, ni référence externe (contrôlé à la construction par scripts/build.sh).
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const URL_SOURCE =
  'https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-avec-outre-mer.geojson';
const RACINE = resolve(import.meta.dirname, '..');
const FICHIER_PAGE = resolve(RACINE, 'site/index.html');
const DEBUT = '<!-- fond-carte:debut -->';
const FIN = '<!-- fond-carte:fin -->';

const LARGEUR = 620;
const HAUTEUR = 720;
const ECHELLE_METROPOLE = 56; // pixels par degré de latitude
const MARGE = 14;
const ENCART = { largeur: 112, hauteur: 118, ecart: 8, haut: 592 };
const OUTRE_MER = ['971', '972', '973', '974', '976'];

const echapper = (texte) =>
  texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function anneaux(geometrie) {
  const polygones = geometrie.type === 'Polygon' ? [geometrie.coordinates] : geometrie.coordinates;
  return polygones.flatMap((polygone) => polygone.slice(0, 1)); // contour extérieur seulement
}

function distanceAuSegment(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const longueur2 = dx * dx + dy * dy;
  const t =
    longueur2 === 0
      ? 0
      : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / longueur2));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function simplifier(points, tolerance) {
  if (points.length <= 2) return points;
  let pire = 0;
  let indice = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = distanceAuSegment(points[i], points[0], points[points.length - 1]);
    if (d > pire) {
      pire = d;
      indice = i;
    }
  }
  if (pire <= tolerance) return [points[0], points[points.length - 1]];
  const gauche = simplifier(points.slice(0, indice + 1), tolerance);
  return [...gauche.slice(0, -1), ...simplifier(points.slice(indice), tolerance)];
}

function aire(points) {
  let somme = 0;
  for (let i = 0; i < points.length - 1; i++) {
    somme += points[i][0] * points[i + 1][1] - points[i + 1][0] * points[i][1];
  }
  return Math.abs(somme) / 2;
}

/** Trace SVG d'un ensemble d'anneaux déjà projetés en pixels ; les îlots minuscules sont écartés. */
function tracer(anneauxPixels, tolerance) {
  const plusGrand = Math.max(...anneauxPixels.map(aire));
  const morceaux = [];
  for (const anneau of anneauxPixels) {
    const surface = aire(anneau);
    if (surface < 1.5 && surface < plusGrand) continue;
    let simple = simplifier(anneau, tolerance);
    if (simple.length < 4) simple = anneau; // petit territoire : on garde le tracé d'origine
    const dedoublonne = simple.filter(
      (p, i) => i === 0 || p[0] !== simple[i - 1][0] || p[1] !== simple[i - 1][1],
    );
    if (dedoublonne.length < 3) continue;
    morceaux.push(`M${dedoublonne.map(([x, y]) => `${x} ${y}`).join('L')}Z`);
  }
  return morceaux.join('');
}

const arrondir = (n) => Math.round(n * 10) / 10;

function projeterMetropole(anneauxGeo, repere) {
  return anneauxGeo.map((anneau) =>
    anneau.map(([lon, lat]) => [
      arrondir(MARGE + (lon - repere.lonMin) * repere.cosLat * ECHELLE_METROPOLE),
      arrondir(MARGE + (repere.latMax - lat) * ECHELLE_METROPOLE),
    ]),
  );
}

function limites(anneauxGeo) {
  const l = { lonMin: Infinity, lonMax: -Infinity, latMin: Infinity, latMax: -Infinity };
  for (const anneau of anneauxGeo) {
    for (const [lon, lat] of anneau) {
      l.lonMin = Math.min(l.lonMin, lon);
      l.lonMax = Math.max(l.lonMax, lon);
      l.latMin = Math.min(l.latMin, lat);
      l.latMax = Math.max(l.latMax, lat);
    }
  }
  return l;
}

/** Projette un territoire d'outre-mer dans sa case : il est mis à l'échelle de la case. */
function projeterDansCase(anneauxGeo, indice) {
  const { lonMin, lonMax, latMin, latMax } = limites(anneauxGeo);
  const cosLat = Math.cos((((latMin + latMax) / 2) * Math.PI) / 180);
  const zone = { x: MARGE + indice * (ENCART.largeur + ENCART.ecart), y: ENCART.haut };
  const dispo = { l: ENCART.largeur - 16, h: ENCART.hauteur - 34 };
  const echelle = Math.min(dispo.l / ((lonMax - lonMin) * cosLat), dispo.h / (latMax - latMin));
  const largeurUtilisee = (lonMax - lonMin) * cosLat * echelle;
  const decalX = zone.x + (ENCART.largeur - largeurUtilisee) / 2;
  const decalY = zone.y + 26;
  return anneauxGeo.map((anneau) =>
    anneau.map(([lon, lat]) => [
      arrondir(decalX + (lon - lonMin) * cosLat * echelle),
      arrondir(decalY + (latMax - lat) * echelle),
    ]),
  );
}

function zoneSvg({ codeDepartement: code, nom }, trace) {
  return (
    `<path id="zone-${code}" data-testid="carte-zone-${code}" data-code="${code}" ` +
    `class="zone camp-neutre" role="button" tabindex="0" aria-label="${echapper(nom)}" d="${trace}" />`
  );
}

const MOTIFS = `<defs>
  <pattern id="motif-pain-au-chocolat" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect class="motif-fond motif-fond-pain-au-chocolat" width="8" height="8" />
    <rect class="motif-trait" width="3" height="8" />
  </pattern>
  <pattern id="motif-chocolatine" width="8" height="8" patternUnits="userSpaceOnUse">
    <rect class="motif-fond motif-fond-chocolatine" width="8" height="8" />
    <circle class="motif-trait" cx="4" cy="4" r="1.7" />
  </pattern>
  <pattern id="motif-neutre" width="8" height="8" patternUnits="userSpaceOnUse">
    <rect class="motif-fond motif-fond-neutre" width="8" height="8" />
    <rect class="motif-trait" width="8" height="1.6" y="3.2" />
  </pattern>
</defs>`;

async function main() {
  const referentiel = JSON.parse(
    readFileSync(resolve(RACINE, 'referentiel/departements.json'), 'utf8'),
  );
  const reponse = await fetch(URL_SOURCE);
  if (!reponse.ok) throw new Error(`source indisponible : ${reponse.status}`);
  const geo = new Map(
    (await reponse.json()).features.map((f) => [f.properties.code, anneaux(f.geometry)]),
  );

  const metropolitains = referentiel.filter((d) => d.zone !== 'outre-mer');
  const repere = (() => {
    const l = limites(metropolitains.flatMap((d) => geo.get(d.codeDepartement)));
    return { lonMin: l.lonMin, latMax: l.latMax, cosLat: Math.cos((46.5 * Math.PI) / 180) };
  })();

  const trace = (departement, anneauxPixels, tolerance) => {
    if (!anneauxPixels.length) throw new Error(`tracé absent : ${departement.codeDepartement}`);
    return zoneSvg(departement, tracer(anneauxPixels, tolerance));
  };
  const metropole = metropolitains.filter((d) => d.zone === 'metropole');
  const corse = metropolitains.filter((d) => d.zone === 'corse');
  const projeterEtTracer = (d) =>
    trace(d, projeterMetropole(geo.get(d.codeDepartement), repere), 0.8);

  const encartsOutreMer = OUTRE_MER.map((code, indice) => {
    const departement = referentiel.find((d) => d.codeDepartement === code);
    const x = MARGE + indice * (ENCART.largeur + ENCART.ecart);
    return [
      `<rect class="encart-cadre" x="${x}" y="${ENCART.haut}" width="${ENCART.largeur}" height="${ENCART.hauteur}" rx="6" />`,
      `<text class="encart-titre" x="${x + 8}" y="${ENCART.haut + 17}">${echapper(departement.nom)}</text>`,
      trace(departement, projeterDansCase(geo.get(code), indice), 0.5),
    ].join('\n    ');
  });

  const fragment = [
    `<svg data-testid="carte-svg" class="carte-svg" viewBox="0 0 ${LARGEUR} ${HAUTEUR}" role="group" aria-label="Carte de France des départements" focusable="false">`,
    `  ${MOTIFS}`,
    `  <g data-testid="carte-metropole" id="metropole">`,
    ...metropole.map((d) => `    ${projeterEtTracer(d)}`),
    `  </g>`,
    `  <g data-testid="carte-encart-corse" id="encart-corse">`,
    ...corse.map((d) => `    ${projeterEtTracer(d)}`),
    `  </g>`,
    `  <g data-testid="carte-encart-outre-mer" id="encart-outre-mer">`,
    `    ${encartsOutreMer.join('\n    ')}`,
    `  </g>`,
    `</svg>`,
  ].join('\n');

  const page = readFileSync(FICHIER_PAGE, 'utf8');
  const debut = page.indexOf(DEBUT);
  const fin = page.indexOf(FIN);
  if (debut === -1 || fin === -1 || fin < debut) throw new Error('marqueurs fond-carte absents');
  const resultat = `${page.slice(0, debut + DEBUT.length)}\n${fragment}\n${page.slice(fin)}`;
  writeFileSync(FICHIER_PAGE, resultat);
  console.log(`Fond de carte écrit dans site/index.html (${fragment.length} octets de SVG).`);
}

main().catch((erreur) => {
  console.error(erreur);
  process.exit(1);
});
