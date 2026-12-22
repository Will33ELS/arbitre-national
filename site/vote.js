// Comportement du site de vote (u1-tranche-vote) : formulaire, envoi, états et indicateur local.
// Module sans dépendance, testable sous jsdom ; il s'initialise seul dans la page (voir bas de fichier).

const CLE_INDICATEUR = 'aVote';
const URL_VOTES = '/api/votes';
const DELAI_ENVOI_MS = 10000;
const DELAI_CONFIRMATION_MS = 10000;

const MESSAGES = {
  validation: 'Choisissez un camp et un département avant de valider.',
  reseau: 'Votre vote n’a pas pu être envoyé. Vérifiez votre connexion, puis réessayez.',
  refuse: 'Votre vote n’a pas été accepté. Vérifiez vos choix, puis réessayez.',
  limite: 'Trop de votes ont été envoyés pour le moment. Réessayez plus tard.',
  serveur: 'Le service rencontre un problème. Veuillez réessayer.',
  departements: 'La liste des départements n’a pas pu être chargée. Rechargez la page.',
};

/**
 * @typedef {{ codeDepartement: string, nom: string }} Departement
 * @typedef {{
 *   racine?: Document,
 *   departements: readonly Departement[],
 *   fetchImpl?: (url: string, init: object) => Promise<{ status: number }>,
 *   stockage?: Pick<Storage, 'getItem' | 'setItem'>,
 *   delaiMs?: number,
 *   delaiConfirmationMs?: number,
 * }} OptionsVote
 */

function aDejaVote(stockage) {
  try {
    return stockage.getItem(CLE_INDICATEUR) === 'true';
  } catch {
    return false; // stockage indisponible : on propose le formulaire (BR2.5)
  }
}

function poserIndicateur(stockage) {
  try {
    stockage.setItem(CLE_INDICATEUR, 'true');
  } catch {
    // stockage indisponible : le vote reste compté côté serveur, seul l'indicateur manque
  }
}

function messagePourStatut(statut) {
  if (statut === 429) return MESSAGES.limite;
  if (statut === 400) return MESSAGES.refuse;
  return statut === 0 ? MESSAGES.reseau : MESSAGES.serveur;
}

/** Envoie le vote une seule fois, avec un délai maximal ; aucune nouvelle tentative automatique. */
async function envoyerVote(fetchImpl, choix, delaiMs) {
  const controleur = new AbortController();
  const minuterie = setTimeout(() => controleur.abort(), delaiMs);
  try {
    return await fetchImpl(URL_VOTES, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Version': '1' },
      body: JSON.stringify(choix),
      signal: controleur.signal,
    });
  } finally {
    clearTimeout(minuterie);
  }
}

function remplirDepartements(select, departements) {
  for (const { codeDepartement, nom } of departements) {
    const option = select.ownerDocument.createElement('option');
    option.value = codeDepartement;
    option.textContent = `${codeDepartement} – ${nom}`;
    select.append(option);
  }
}

/** @param {OptionsVote} options */
export function initialiserVote({
  racine = document,
  departements,
  fetchImpl = globalThis.fetch.bind(globalThis),
  stockage = globalThis.localStorage,
  delaiMs = DELAI_ENVOI_MS,
  delaiConfirmationMs = DELAI_CONFIRMATION_MS,
}) {
  const ecoute = new AbortController();
  const trouver = (id) => racine.querySelector(`[data-testid="${id}"]`);
  const formulaire = trouver('vote-form');
  const select = trouver('vote-departement-select');
  const boutonValider = trouver('vote-submit-button');
  const boutonReessayer = trouver('vote-retry-button');
  const blocErreur = trouver('vote-erreur');
  const messageErreur = trouver('vote-erreur-message');
  const messageValidation = trouver('vote-validation-message');
  let enCours = false;

  remplirDepartements(select, departements);

  if (aDejaVote(stockage)) {
    formulaire.hidden = true;
    trouver('vote-deja-vote').hidden = false;
    return { arreter: () => {} };
  }

  function lireChoix() {
    const camp = formulaire.querySelector('input[name="camp"]:checked')?.value;
    return camp && select.value ? { camp, codeDepartement: select.value } : null;
  }

  function afficherErreur(statut) {
    messageErreur.textContent = messagePourStatut(statut);
    boutonReessayer.hidden = statut === 429; // sur 429, Valider reste proposé (BR2.6)
    blocErreur.hidden = false;
  }

  function confirmer() {
    poserIndicateur(stockage);
    formulaire.hidden = true;
    blocErreur.hidden = true;
    const confirmation = trouver('vote-confirmation');
    confirmation.hidden = false;
    // la confirmation reste affichée 10 s, puis le message permanent « déjà voté » la remplace
    setTimeout(() => {
      confirmation.hidden = true;
      trouver('vote-deja-vote').hidden = false;
    }, delaiConfirmationMs);
    // la carte relit les résultats (u2) ; aucun état partagé entre les deux modules
    racine.dispatchEvent(new CustomEvent('vote-confirme'));
  }

  async function soumettre() {
    if (enCours) return;
    blocErreur.hidden = true;
    const choix = lireChoix();
    messageValidation.textContent = choix ? '' : MESSAGES.validation;
    messageValidation.hidden = choix !== null;
    if (!choix) return;

    enCours = true;
    boutonValider.disabled = true;
    boutonReessayer.disabled = true;
    try {
      const reponse = await envoyerVote(fetchImpl, choix, delaiMs);
      if (reponse.status === 201) confirmer();
      else afficherErreur(reponse.status);
    } catch {
      afficherErreur(0);
    } finally {
      enCours = false;
      boutonValider.disabled = false;
      boutonReessayer.disabled = false;
    }
  }

  formulaire.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    void soumettre();
  });
  boutonReessayer.addEventListener('click', () => void soumettre());

  // Signal de la carte (u2) : préremplit le sélecteur, sauf si le formulaire n'est plus utilisable.
  racine.addEventListener(
    'departement-choisi',
    (evenement) => {
      const code = evenement.detail?.codeDepartement;
      if (formulaire.hidden || enCours || typeof code !== 'string') return;
      if ([...select.options].some((option) => option.value === code)) select.value = code;
    },
    { signal: ecoute.signal },
  );

  return { arreter: () => ecoute.abort() };
}

async function demarrer() {
  const reponse = await fetch('departements.json');
  if (!reponse.ok) throw new Error('référentiel indisponible');
  initialiserVote({ departements: await reponse.json() });
}

// Dans la page, le module s'initialise seul ; sous test, la page est chargée après l'import.
if (typeof document !== 'undefined' && document.querySelector('[data-testid="vote-form"]')) {
  demarrer().catch(() => {
    const message = document.querySelector('[data-testid="vote-erreur-message"]');
    const bloc = document.querySelector('[data-testid="vote-erreur"]');
    const reessayer = document.querySelector('[data-testid="vote-retry-button"]');
    if (message && bloc && reessayer) {
      message.textContent = MESSAGES.departements;
      reessayer.hidden = true;
      bloc.hidden = false;
    }
  });
}
