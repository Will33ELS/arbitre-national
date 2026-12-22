// Panneau de l'argumentaire IA neutre (u3-argumentaire) : états Chargement, Affiche et Indisponible.
// Module sans dépendance, indépendant du vote et de la carte ; il s'initialise seul dans la page.

const URL_ARGUMENTAIRE = '/api/argumentaire';
const DELAI_ESSAI_MS = 10000;
const ATTENTE_PAR_DEFAUT_MS = 5000;
const ATTENTE_MAX_MS = 5000; // 10 s + 5 s + 10 s = 25 s au plus (BR6.13)

/**
 * @typedef {{ versionArgumentaire: string, texte: string, dateGeneration: string }} Argumentaire
 * @typedef {{
 *   racine?: Document,
 *   fetchImpl?: (url: string, init: object) => Promise<Response>,
 *   delaiMs?: number,
 * }} OptionsArgumentaire
 */

/** Réponse 503 : l'API invite à relire après `Retry-After` ; l'attente est bornée. */
function attenteAvantNouvelEssai(reponse) {
  const secondes = Number(reponse.headers?.get?.('Retry-After'));
  const ms = Number.isFinite(secondes) && secondes > 0 ? secondes * 1000 : ATTENTE_PAR_DEFAUT_MS;
  return Math.min(ms, ATTENTE_MAX_MS);
}

function pause(ms) {
  return new Promise((resoudre) => setTimeout(resoudre, ms));
}

/** @returns {boolean} */
function estArgumentaire(corps) {
  return (
    corps !== null &&
    typeof corps === 'object' &&
    typeof corps.texte === 'string' &&
    corps.texte.trim() !== '' &&
    typeof corps.dateGeneration === 'string'
  );
}

/** Un essai de lecture, avec délai maximal ; renvoie l'argumentaire, ou `{ attenteMs }` si à retenter. */
async function essayer(fetchImpl, delaiMs) {
  const controleur = new AbortController();
  const minuterie = setTimeout(() => controleur.abort(), delaiMs);
  try {
    const reponse = await fetchImpl(URL_ARGUMENTAIRE, {
      method: 'GET',
      headers: { 'X-Api-Version': '1' },
      signal: controleur.signal,
    });
    if (reponse.status === 200) {
      const corps = await reponse.json();
      return estArgumentaire(corps) ? corps : { attenteMs: 0, definitif: true };
    }
    return { attenteMs: reponse.status === 503 ? attenteAvantNouvelEssai(reponse) : 0 };
  } catch {
    return { attenteMs: 0 }; // échec réseau ou délai dépassé
  } finally {
    clearTimeout(minuterie);
  }
}

function formaterDate(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** @param {OptionsArgumentaire} options */
export function initialiserArgumentaire({
  racine = document,
  fetchImpl = globalThis.fetch.bind(globalThis),
  delaiMs = DELAI_ESSAI_MS,
}) {
  const trouver = (id) => racine.querySelector(`[data-testid="${id}"]`);
  const chargement = trouver('argumentaire-chargement');
  const zoneTexte = trouver('argumentaire-texte');
  const indisponible = trouver('argumentaire-indisponible');

  function afficherIndisponible() {
    chargement.hidden = true;
    zoneTexte.hidden = true;
    indisponible.hidden = false;
  }

  function afficher({ texte, dateGeneration }) {
    const contenu = trouver('argumentaire-contenu');
    contenu.replaceChildren();
    for (const bloc of texte.split(/\n\s*\n/)) {
      if (bloc.trim() === '') continue;
      const paragraphe = racine.createElement('p');
      paragraphe.textContent = bloc.trim(); // texte brut, jamais interprété comme du HTML (BR6.14)
      contenu.append(paragraphe);
    }
    trouver('argumentaire-date').textContent = `Généré le ${formaterDate(dateGeneration)}`;
    chargement.hidden = true;
    indisponible.hidden = true;
    zoneTexte.hidden = false;
  }

  async function charger() {
    let resultat = await essayer(fetchImpl, delaiMs);
    if (!estArgumentaire(resultat) && !resultat.definitif) {
      if (resultat.attenteMs > 0) await pause(resultat.attenteMs);
      resultat = await essayer(fetchImpl, delaiMs);
    }
    if (estArgumentaire(resultat)) afficher(resultat);
    else afficherIndisponible();
  }

  chargement.hidden = false;
  zoneTexte.hidden = true;
  indisponible.hidden = true;
  return { terminee: charger() };
}

// Dans la page, le module s'initialise seul ; sous test, la page est chargée après l'import.
if (
  typeof document !== 'undefined' &&
  document.querySelector('[data-testid="argumentaire-section"]')
) {
  initialiserArgumentaire({});
}
