/** Contrôle de neutralité du texte généré (BR6.4) : toutes les vérifications sont faites par le code. */

export type CodeEcart = 'nombre_de_mots' | 'paragraphes' | 'equilibre' | 'opinion' | 'langue';

export interface Ecart {
  code: CodeEcart;
  message: string;
}

export interface ResultatControle {
  valide: boolean;
  ecarts: Ecart[];
}

const MOTS_MIN = 150;
const MOTS_MAX = 250;
const ECART_MAX_POURCENT = 20;
const MOTS_OUTILS_MIN = 3;

/**
 * Mots et expressions d'opinion refusés (première version, révisée à la relecture humaine de
 * neutralité). La comparaison ignore la casse et les accents ; elle porte sur des mots entiers.
 */
export const MOTS_OPINION: readonly string[] = [
  'meilleur',
  'meilleure',
  'supérieur',
  'supérieure',
  'mieux',
  'il faut',
  'évidemment',
  'clairement',
  'incontestablement',
  'le vrai',
  'la vraie',
  'imbattable',
];

/** Mots-outils français dont au moins trois doivent apparaître (écarte une autre langue). */
const MOTS_OUTILS = new Set([
  'le',
  'la',
  'les',
  'de',
  'des',
  'du',
  'et',
  'un',
  'une',
  'est',
  'que',
  'pour',
]);

// Un mot : lettres ou chiffres ; l'apostrophe et le trait d'union restent dans le mot.
const MOT = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
// Pour les contrôles de vocabulaire seulement : l'apostrophe sépare (« l'imbattable » est vu).
const MOT_SANS_APOSTROPHE = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
const LIGNE_DE_TITRE_OU_LISTE = /^\s*(?:#{1,6}\s|[-*•]\s|\d+[.)]\s)/;

function normaliser(texte: string): string {
  return texte.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function compterMots(texte: string): number {
  return texte.match(MOT)?.length ?? 0;
}

function decouperParagraphes(texte: string): string[] {
  return texte.trim().split(/\n\s*\n/);
}

function controlerNombreDeMots(total: number): Ecart[] {
  if (total >= MOTS_MIN && total <= MOTS_MAX) return [];
  return [
    {
      code: 'nombre_de_mots',
      message: `Le texte compte ${total} mots ; il en faut entre ${MOTS_MIN} et ${MOTS_MAX}.`,
    },
  ];
}

function controlerParagraphes(paragraphes: string[]): Ecart[] {
  const ligneInterdite = paragraphes.some((p) =>
    p.split('\n').some((ligne) => LIGNE_DE_TITRE_OU_LISTE.test(ligne)),
  );
  if (paragraphes.length === 2 && !ligneInterdite && paragraphes.every((p) => p.trim() !== '')) {
    return [];
  }
  return [
    {
      code: 'paragraphes',
      message:
        'Le texte doit compter exactement deux paragraphes séparés par une ligne vide, sans titre ni liste.',
    },
  ];
}

function controlerEquilibre(paragraphes: string[]): Ecart[] {
  const [premier, second] = paragraphes.map(compterMots) as [number, number];
  const plusGrand = Math.max(premier, second);
  // écart = |a - b| / max(a, b) <= 20 %, en entiers pour éviter les erreurs d'arrondi
  if (Math.abs(premier - second) * 100 <= ECART_MAX_POURCENT * plusGrand) return [];
  return [
    {
      code: 'equilibre',
      message: `Les deux paragraphes comptent ${premier} et ${second} mots ; l'écart ne doit pas dépasser ${ECART_MAX_POURCENT} %.`,
    },
  ];
}

function controlerOpinion(texte: string): Ecart[] {
  const mots = normaliser(texte).match(MOT_SANS_APOSTROPHE) ?? [];
  const suite = ` ${mots.join(' ')} `;
  const trouves = MOTS_OPINION.filter((mot) => suite.includes(` ${normaliser(mot)} `));
  if (trouves.length === 0) return [];
  return [
    {
      code: 'opinion',
      message: `Le texte contient des mots d'opinion à retirer : ${trouves.join(', ')}.`,
    },
  ];
}

function controlerLangue(texte: string): Ecart[] {
  const mots = normaliser(texte).match(MOT_SANS_APOSTROPHE) ?? [];
  if (mots.filter((mot) => MOTS_OUTILS.has(mot)).length >= MOTS_OUTILS_MIN) return [];
  return [{ code: 'langue', message: 'Le texte doit être rédigé en français.' }];
}

/** Valide un texte reçu du modèle ; la liste des écarts sert à la nouvelle tentative (BR6.5). */
export function controlerTexte(texte: string): ResultatControle {
  const paragraphes = decouperParagraphes(texte);
  const ecartsParagraphes = controlerParagraphes(paragraphes);
  const ecarts = [
    ...controlerNombreDeMots(compterMots(texte)),
    ...ecartsParagraphes,
    ...(ecartsParagraphes.length === 0 ? controlerEquilibre(paragraphes) : []),
    ...controlerOpinion(texte),
    ...controlerLangue(texte),
  ];
  return { valide: ecarts.length === 0, ecarts };
}

/** Bloc de texte qui rappelle au modèle les écarts du texte refusé. */
export function rappelDesEcarts(ecarts: readonly Ecart[]): string {
  const lignes = ecarts.map((ecart) => `- ${ecart.message}`).join('\n');
  return `La réponse précédente a été refusée. Corrige ces écarts :\n${lignes}`;
}
