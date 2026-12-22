// Carte de France des résultats (u2-carte) : couleurs par camp, légende, panneau de détail, tableau.
// Module sans dépendance, testable sous jsdom ; il s'initialise seul dans la page (voir bas de fichier).
// Les pourcentages et le camp majoritaire viennent du serveur (GET /api/resultats) : jamais recalculés.

const URL_RESULTATS = '/api/resultats';
const DELAI_LECTURE_MS = 10000;

const NOM_DU_CAMP = { 'pain-au-chocolat': 'pain au chocolat', chocolatine: 'chocolatine' };
const LIBELLE_DU_CAMP = {
  'pain-au-chocolat': 'Pain au chocolat',
  chocolatine: 'Chocolatine',
  egalite: 'Égalité',
  'aucun-vote': 'Aucun vote',
};
const MESSAGE_ERREUR =
  'La carte n’a pas pu être chargée. Vous pouvez voter quand même, puis réessayer la carte.';
const CLASSE_DU_CAMP = {
  'pain-au-chocolat': 'camp-pain-au-chocolat',
  chocolatine: 'camp-chocolatine',
  egalite: 'camp-neutre',
  'aucun-vote': 'camp-neutre',
};

/** Ordre officiel des codes : 2A et 2B entre 19 et 21 ; les départements d'outre-mer à la fin. */
function cleDeTri(code) {
  if (code === '2A') return 20;
  if (code === '2B') return 20.5;
  return Number(code);
}

const estPourcentage = (valeur) => Number.isFinite(valeur) && valeur >= 0 && valeur <= 100;

/** Les valeurs venues de l'API sont contrôlées avant tout affichage (security-design). */
function validerResultats(corps) {
  const liste = corps?.departements;
  if (!Array.isArray(liste) || liste.length === 0) throw new Error('réponse hors contrat');
  for (const d of liste) {
    const valide =
      typeof d?.codeDepartement === 'string' &&
      typeof d.nom === 'string' &&
      Object.hasOwn(CLASSE_DU_CAMP, d.campMajoritaire) &&
      estPourcentage(d.pourcentagePainAuChocolat) &&
      estPourcentage(d.pourcentageChocolatine);
    if (!valide) throw new Error('réponse hors contrat');
  }
  return liste;
}

/** Nom accessible d'une zone : « Gironde, chocolatine 62 % », « Cher, égalité », « Ain, aucun vote ». */
function nomAccessible(resultat) {
  const { nom, campMajoritaire } = resultat;
  if (campMajoritaire === 'egalite') return `${nom}, égalité`;
  if (campMajoritaire === 'aucun-vote') return `${nom}, aucun vote`;
  const part =
    campMajoritaire === 'chocolatine'
      ? resultat.pourcentageChocolatine
      : resultat.pourcentagePainAuChocolat;
  return `${nom}, ${NOM_DU_CAMP[campMajoritaire]} ${part} %`;
}

/**
 * @param {{
 *   racine?: Document,
 *   fetchImpl?: (url: string, init: object) => Promise<{ ok: boolean, status: number, json: () => Promise<unknown> }>,
 *   delaiMs?: number,
 * }} options
 */
export function initialiserCarte({
  racine = document,
  fetchImpl = globalThis.fetch.bind(globalThis),
  delaiMs = DELAI_LECTURE_MS,
} = {}) {
  const trouver = (id) => racine.querySelector(`[data-testid="${id}"]`);
  const zoneDe = (code) => trouver(`carte-zone-${code}`);

  async function lireResultats() {
    const controleur = new AbortController();
    const minuterie = setTimeout(() => controleur.abort(), delaiMs);
    try {
      const reponse = await fetchImpl(URL_RESULTATS, {
        headers: { 'X-Api-Version': '1' },
        signal: controleur.signal,
      });
      if (!reponse.ok) throw new Error(`résultats indisponibles : ${reponse.status}`);
      return validerResultats(await reponse.json());
    } finally {
      clearTimeout(minuterie);
    }
  }

  /** @type {Map<string, ResultatDepartement>} */
  const resultatsParCode = new Map();
  const zones = [...racine.querySelectorAll('[data-testid^="carte-zone-"]')];
  const panneau = trouver('carte-panneau');
  const section = trouver('carte-section');
  const boutonChoisir = trouver('carte-panneau-choisir-button');
  let codeOuvert = null;
  let ignorerFocus = false;
  const ecoute = new AbortController(); // retire les écouteurs posés sur le document

  function dessiner(resultats) {
    resultatsParCode.clear();
    for (const resultat of resultats) {
      resultatsParCode.set(resultat.codeDepartement, resultat);
      const zone = zoneDe(resultat.codeDepartement);
      if (!zone) continue;
      zone.setAttribute('class', `zone ${CLASSE_DU_CAMP[resultat.campMajoritaire]}`);
      zone.setAttribute('aria-label', nomAccessible(resultat));
    }
  }

  function remplirPart(id, libelle, pourcentage, visible) {
    const ligne = trouver(id);
    ligne.hidden = !visible;
    ligne.textContent = visible ? `${libelle} ${pourcentage} %` : '';
  }

  function ouvrirPanneau(code, { prendreFocus = false } = {}) {
    const resultat = resultatsParCode.get(code);
    if (!resultat) return;
    const sansVote = resultat.campMajoritaire === 'aucun-vote';
    zoneDe(codeOuvert)?.classList.remove('zone-active');
    codeOuvert = code;
    zoneDe(code).classList.add('zone-active');
    trouver('carte-panneau-titre').textContent = resultat.nom;
    trouver('carte-panneau-aucun-vote').hidden = !sansVote;
    remplirPart(
      'carte-panneau-pain-au-chocolat',
      'Pain au chocolat',
      resultat.pourcentagePainAuChocolat,
      !sansVote,
    );
    remplirPart(
      'carte-panneau-chocolatine',
      'Chocolatine',
      resultat.pourcentageChocolatine,
      !sansVote,
    );
    panneau.hidden = false;
    if (prendreFocus) panneau.focus();
  }

  function fermerPanneau({ rendreFocus = false } = {}) {
    if (panneau.hidden) return;
    const zone = zoneDe(codeOuvert);
    panneau.hidden = true;
    zone?.classList.remove('zone-active');
    codeOuvert = null;
    if (rendreFocus && zone) {
      ignorerFocus = true; // le retour du focus ne doit pas rouvrir le panneau
      zone.focus();
      ignorerFocus = false;
    }
  }

  const estOuvertSur = (zone) => !panneau.hidden && codeOuvert === zone.dataset.code;

  function brancherZone(zone) {
    const code = zone.dataset.code;
    zone.addEventListener('mouseenter', () => ouvrirPanneau(code));
    zone.addEventListener('click', () => ouvrirPanneau(code));
    zone.addEventListener('touchstart', () => ouvrirPanneau(code, { prendreFocus: true }), {
      passive: true,
    });
    zone.addEventListener('focus', () => {
      if (!ignorerFocus) ouvrirPanneau(code);
    });
    zone.addEventListener('keydown', (evenement) => {
      if (evenement.key === 'Enter' || evenement.key === ' ') {
        evenement.preventDefault();
        ouvrirPanneau(code);
      } else if (evenement.key === 'Tab' && !evenement.shiftKey && estOuvertSur(zone)) {
        evenement.preventDefault(); // zone, puis « Choisir ce département »
        boutonChoisir.focus();
      }
    });
  }

  function brancherPanneau() {
    boutonChoisir.addEventListener('click', () => {
      if (codeOuvert === null) return;
      racine.dispatchEvent(
        new CustomEvent('departement-choisi', { detail: { codeDepartement: codeOuvert } }),
      );
    });
    boutonChoisir.addEventListener('keydown', (evenement) => {
      if (evenement.key !== 'Tab') return;
      const zone = zoneDe(codeOuvert);
      const suivante = zones[zones.indexOf(zone) + 1];
      if (evenement.shiftKey) zone?.focus();
      else if (suivante) suivante.focus();
      else return;
      evenement.preventDefault();
    });
    racine.addEventListener(
      'keydown',
      (evenement) => {
        if (evenement.key === 'Escape') fermerPanneau({ rendreFocus: true });
      },
      { signal: ecoute.signal },
    );
    racine.addEventListener(
      'click',
      (evenement) => {
        const cible = evenement.target;
        if (cible.closest?.('.zone') || panneau.contains(cible)) return;
        fermerPanneau();
      },
      { signal: ecoute.signal },
    );
  }

  /** Un seul état visible à la fois : chargement, données ou erreur (avec « Réessayer »). */
  function afficherEtat(etat) {
    section.dataset.etat = etat;
    section.setAttribute('aria-busy', String(etat === 'chargement'));
    trouver('carte-chargement').hidden = etat !== 'chargement';
    trouver('carte-erreur').hidden = etat !== 'erreur';
    trouver('carte-donnees').hidden = etat !== 'donnees';
  }

  function creerCellule(texte) {
    const cellule = racine.createElement('td');
    cellule.textContent = texte;
    return cellule;
  }

  function dessinerTableau(resultats) {
    const lignes = [...resultats]
      .sort((a, b) => cleDeTri(a.codeDepartement) - cleDeTri(b.codeDepartement))
      .map((resultat) => {
        const ligne = racine.createElement('tr');
        ligne.dataset.testid = `carte-tableau-ligne-${resultat.codeDepartement}`;
        ligne.append(
          creerCellule(resultat.codeDepartement),
          creerCellule(resultat.nom),
          creerCellule(`${resultat.pourcentagePainAuChocolat} %`),
          creerCellule(`${resultat.pourcentageChocolatine} %`),
          creerCellule(LIBELLE_DU_CAMP[resultat.campMajoritaire]),
        );
        return ligne;
      });
    trouver('carte-tableau-corps').replaceChildren(...lignes);
    trouver('carte-tableau-vide').hidden = !resultats.every(
      (resultat) => resultat.campMajoritaire === 'aucun-vote',
    );
  }

  function basculerTableau(ouvrir) {
    const region = trouver('carte-tableau-region');
    region.hidden = !ouvrir;
    trouver('carte-tableau-toggle').setAttribute('aria-expanded', String(ouvrir));
    return region;
  }

  function brancherTableau() {
    const commande = trouver('carte-tableau-toggle');
    commande.addEventListener('click', () => {
      basculerTableau(commande.getAttribute('aria-expanded') !== 'true');
    });
    trouver('carte-lien-passer').addEventListener('click', (evenement) => {
      evenement.preventDefault(); // le tableau est replié : on l'ouvre avant d'y aller
      basculerTableau(true).focus();
    });
    trouver('carte-retry-button').addEventListener('click', () => void charger());
  }

  zones.forEach(brancherZone);
  brancherPanneau();
  brancherTableau();

  /** Lit les résultats ; une seule nouvelle tentative automatique avant de déclarer l'échec. */
  async function lireAvecNouvelleTentative() {
    try {
      return await lireResultats();
    } catch {
      return lireResultats();
    }
  }

  let generation = 0; // seule la lecture la plus récente met la page à jour

  async function charger() {
    const courante = ++generation;
    if (section.dataset.etat === 'donnees') {
      // relecture après un vote : la carte reste affichée pendant la mise à jour
      section.dataset.etat = 'chargement';
      section.setAttribute('aria-busy', 'true');
    } else {
      afficherEtat('chargement');
    }
    try {
      const resultats = await lireAvecNouvelleTentative();
      if (courante !== generation) return;
      dessiner(resultats);
      dessinerTableau(resultats);
      if (codeOuvert !== null) ouvrirPanneau(codeOuvert);
      afficherEtat('donnees');
    } catch {
      if (courante !== generation) return;
      fermerPanneau();
      trouver('carte-erreur-message').textContent = MESSAGE_ERREUR;
      afficherEtat('erreur');
    }
  }

  // Signal du formulaire de vote (u1) : relecture unique des résultats, sans rechargement de page.
  racine.addEventListener('vote-confirme', () => void charger(), { signal: ecoute.signal });

  return { chargementInitial: charger(), arreter: () => ecoute.abort() };
}

// Dans la page, le module s'initialise seul ; sous test, la page est chargée après l'import.
if (typeof document !== 'undefined' && document.querySelector('[data-testid="carte-section"]')) {
  initialiserCarte();
}
