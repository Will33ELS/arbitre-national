import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { journaliser, nomErreur } from '../shared/logger';
import { controlerTexte, type Ecart } from './controle';
import { construireDemande } from './demande';

/** Budget de temps de la génération : celui de la Lambda (BR6.17). */
export const BUDGET_MS = 25_000;
/** Délai maximal d'un appel à Bedrock (BR6.17). */
export const DELAI_APPEL_MS = 10_000;
/** Une nouvelle tentative n'est lancée que s'il reste au moins ce temps (BR6.5, BR6.17). */
export const RESERVE_NOUVELLE_TENTATIVE_MS = 10_000;

// 250 mots français tiennent largement dans 1 000 jetons.
const JETONS_MAX = 1000;

export type RaisonEchec = 'echec_bedrock' | 'refusee_controle' | 'budget_epuise';

export type ResultatGeneration = { ok: true; texte: string } | { ok: false; raison: RaisonEchec };

export interface OptionsGeneration {
  /** Identifiant du profil d'inférence UE (ou du modèle), lu de la configuration (BR6.15). */
  modeleId: string;
  budgetMs?: number;
  /** Horloge en millisecondes, injectable pour les tests. */
  maintenant?: () => number;
}

/** Client créé hors du gestionnaire, dans la région de la fonction ; aucun essai automatique. */
export function creerClientBedrock(): BedrockRuntimeClient {
  return new BedrockRuntimeClient({ maxAttempts: 1 });
}

/** Un appel d'invocation, interrompu au bout de `delaiMs` ; rejette sur délai ou erreur. */
async function invoquer(
  client: BedrockRuntimeClient,
  modeleId: string,
  demande: string,
  delaiMs: number,
): Promise<string> {
  const controleur = new AbortController();
  let minuterie: ReturnType<typeof setTimeout> | undefined;
  const delai = new Promise<never>((_, rejeter) => {
    minuterie = setTimeout(() => {
      controleur.abort();
      rejeter(new Error('delai_bedrock'));
    }, delaiMs);
  });
  const commande = new InvokeModelCommand({
    modelId: modeleId,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify({
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: JETONS_MAX,
      messages: [{ role: 'user', content: [{ type: 'text', text: demande }] }],
    }),
  });
  try {
    const reponse = await Promise.race([
      client.send(commande, { abortSignal: controleur.signal }),
      delai,
    ]);
    const corps = JSON.parse(new TextDecoder().decode(reponse.body)) as {
      content?: { type?: string; text?: string }[];
    };
    const texte = corps.content?.find((bloc) => bloc.type === 'text')?.text;
    if (!texte) throw new Error('reponse_sans_texte');
    return texte;
  } finally {
    clearTimeout(minuterie);
  }
}

/**
 * Génère un texte neutre : une première demande, puis une seule nouvelle génération avec les
 * écarts rappelés si le contrôle refuse le texte et s'il reste assez de temps (BR6.5, BR6.17).
 * Elle n'écrit rien : seul un texte valide est renvoyé, jamais un texte refusé (BR6.6).
 */
export async function genererTexte(
  client: BedrockRuntimeClient,
  { modeleId, budgetMs = BUDGET_MS, maintenant = Date.now }: OptionsGeneration,
): Promise<ResultatGeneration> {
  const fin = maintenant() + budgetMs;
  let ecarts: Ecart[] = [];

  for (const tentative of [1, 2]) {
    const restant = fin - maintenant();
    if (restant <= 0 || (tentative === 2 && restant < RESERVE_NOUVELLE_TENTATIVE_MS)) {
      journaliser('warn', 'budget_epuise', { tentative });
      return { ok: false, raison: 'budget_epuise' };
    }
    let texte: string;
    try {
      texte = await invoquer(
        client,
        modeleId,
        construireDemande(ecarts),
        Math.min(DELAI_APPEL_MS, restant),
      );
    } catch (erreur) {
      journaliser('error', 'echec_bedrock', { tentative, erreur: nomErreur(erreur) });
      return { ok: false, raison: 'echec_bedrock' };
    }
    const controle = controlerTexte(texte);
    if (controle.valide) return { ok: true, texte };
    ecarts = controle.ecarts;
    journaliser('warn', 'refusee_controle', {
      tentative,
      ecarts: ecarts.map((ecart) => ecart.code).join(','),
    });
  }
  return { ok: false, raison: 'refusee_controle' };
}
