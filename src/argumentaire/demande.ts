import { rappelDesEcarts, type Ecart } from './controle';

/**
 * Texte fixe de la demande au modèle (BR6.3) : il décrit le débat seulement. Aucune donnée venant
 * d'un visiteur, aucun résultat de vote et aucune donnée personnelle n'y entre, jamais.
 */
const DEMANDE_DE_BASE = `Tu rédiges un court texte en français sur un débat culturel bien connu : comment appeler la viennoiserie feuilletée garnie de chocolat, « pain au chocolat » ou « chocolatine » ?

Matière à utiliser : « pain au chocolat » est l'appellation courante à Paris, dans le nord et dans le centre de la France ; « chocolatine » est l'appellation courante dans le Sud-Ouest, notamment en Occitanie. Chaque camp défend son mot avec attachement et humour. N'invente ni chiffre, ni date précise, ni citation.

Consignes :
- Écris exactement deux paragraphes séparés par une ligne vide : le premier présente l'appellation « pain au chocolat » (origines, usages régionaux), le second présente « chocolatine » (origines, usages régionaux).
- Les deux paragraphes ont une longueur proche.
- Le texte entier compte entre 150 et 250 mots.
- Le ton est neutre et sans parti pris : ne dis jamais qu'une appellation est supérieure, plus juste ou plus vraie que l'autre, et ne donne pas d'ordre au lecteur.
- N'utilise ni titre, ni liste, ni mise en forme.
- Réponds uniquement par le texte.`;

/** Demande de départ, ou nouvelle tentative avec les écarts du texte refusé rappelés (BR6.5). */
export function construireDemande(ecarts: readonly Ecart[] = []): string {
  return ecarts.length === 0 ? DEMANDE_DE_BASE : `${DEMANDE_DE_BASE}\n\n${rappelDesEcarts(ecarts)}`;
}
