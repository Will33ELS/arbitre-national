import {
  BedrockRuntimeClient,
  InvokeModelCommand,
  type InvokeModelCommandOutput,
} from '@aws-sdk/client-bedrock-runtime';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { mockClient } from 'aws-sdk-client-mock';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BUDGET_MS,
  DELAI_APPEL_MS,
  RESERVE_NOUVELLE_TENTATIVE_MS,
  genererTexte,
} from '../../src/argumentaire/generation';

const bedrockMock = mockClient(BedrockRuntimeClient);
const dynamoMock = mockClient(DynamoDBClient);
const client = new BedrockRuntimeClient({ region: 'eu-west-1' });
const PROFIL = 'eu.anthropic.claude-test-profil';

// Textes littéraux renvoyés par Bedrock simulé.
const PHRASE = 'Le pain et la viennoiserie de la boulangerie sont un usage de la région';
function paragraphe(nombre: number): string {
  const mots: string[] = [];
  while (mots.length < nombre) mots.push(...PHRASE.split(' '));
  return `${mots.slice(0, nombre).join(' ')}.`;
}
const TEXTE_VALIDE = `${paragraphe(90)}\n\n${paragraphe(90)}`;
const TEXTE_TROP_COURT = `${paragraphe(30)}\n\n${paragraphe(30)}`;
const TEXTE_AVEC_OPINION = `Meilleur ${paragraphe(89)}\n\n${paragraphe(90)}`;

function corpsModele(corps: unknown): InvokeModelCommandOutput['body'] {
  // Le runtime renvoie un Uint8Array enrichi ; le code testé ne lit que les octets.
  return new TextEncoder().encode(
    JSON.stringify(corps),
  ) as unknown as InvokeModelCommandOutput['body'];
}

function reponseModele(texte: string) {
  return { body: corpsModele({ content: [{ type: 'text', text: texte }] }) };
}

function corpsEnvoye(index: number): { messages: { content: { text: string }[] }[] } {
  const commande = bedrockMock.commandCalls(InvokeModelCommand)[index]!.args[0].input;
  return JSON.parse(String(commande.body));
}

describe('génération par Bedrock (BR6.2, BR6.5, BR6.15, BR6.17)', () => {
  beforeEach(() => {
    bedrockMock.reset();
    dynamoMock.reset();
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renvoie un texte valide dès la première génération, avec le modèle de la configuration', async () => {
    bedrockMock.on(InvokeModelCommand).resolves(reponseModele(TEXTE_VALIDE));

    const resultat = await genererTexte(client, { modeleId: PROFIL });

    expect(resultat).toEqual({ ok: true, texte: TEXTE_VALIDE });
    const appels = bedrockMock.commandCalls(InvokeModelCommand);
    expect(appels).toHaveLength(1);
    expect(appels[0]!.args[0].input.modelId).toBe(PROFIL);
    expect(appels[0]!.args[0].input.contentType).toBe('application/json');
    const corps = JSON.parse(String(appels[0]!.args[0].input.body));
    expect(corps.anthropic_version).toBe('bedrock-2023-05-31');
    expect(corps.max_tokens).toBeGreaterThan(300);
    expect(corps.messages[0].role).toBe('user');
  });

  it('refuse un texte hors contrôle, puis relance une seule fois avec les écarts rappelés', async () => {
    bedrockMock
      .on(InvokeModelCommand)
      .resolvesOnce(reponseModele(TEXTE_TROP_COURT))
      .resolvesOnce(reponseModele(TEXTE_VALIDE));

    const resultat = await genererTexte(client, { modeleId: PROFIL });

    expect(resultat).toEqual({ ok: true, texte: TEXTE_VALIDE });
    expect(bedrockMock.commandCalls(InvokeModelCommand)).toHaveLength(2);
    const premiere = corpsEnvoye(0).messages[0]!.content[0]!.text;
    const seconde = corpsEnvoye(1).messages[0]!.content[0]!.text;
    expect(seconde.startsWith(premiere)).toBe(true);
    expect(seconde).toContain('Le texte compte 60 mots');
  });

  it('échoue sans texte après deux refus du contrôle, sans nouvelle génération ni écriture', async () => {
    bedrockMock
      .on(InvokeModelCommand)
      .resolvesOnce(reponseModele(TEXTE_AVEC_OPINION))
      .resolvesOnce(reponseModele(TEXTE_TROP_COURT));

    const resultat = await genererTexte(client, { modeleId: PROFIL });

    expect(resultat).toEqual({ ok: false, raison: 'refusee_controle' });
    expect(bedrockMock.commandCalls(InvokeModelCommand)).toHaveLength(2);
    expect(dynamoMock.calls()).toHaveLength(0);
  });

  it('échoue sur une erreur de Bedrock, sans nouvelle tentative', async () => {
    bedrockMock.on(InvokeModelCommand).rejects(new Error('modèle indisponible'));

    const resultat = await genererTexte(client, { modeleId: PROFIL });

    expect(resultat).toEqual({ ok: false, raison: 'echec_bedrock' });
    expect(bedrockMock.commandCalls(InvokeModelCommand)).toHaveLength(1);
  });

  it('échoue sur une réponse sans texte exploitable', async () => {
    bedrockMock.on(InvokeModelCommand).resolves({ body: corpsModele({ content: [] }) });

    expect(await genererTexte(client, { modeleId: PROFIL })).toEqual({
      ok: false,
      raison: 'echec_bedrock',
    });
  });

  it('limite chaque appel à 10 s : un appel sans réponse échoue à ce délai (BR6.17)', async () => {
    vi.useFakeTimers();
    bedrockMock.on(InvokeModelCommand).callsFake(() => new Promise(() => {}));

    const attente = genererTexte(client, { modeleId: PROFIL });
    await vi.advanceTimersByTimeAsync(DELAI_APPEL_MS - 1);
    const avant = await Promise.race([attente, Promise.resolve('en_cours')]);
    await vi.advanceTimersByTimeAsync(1);

    expect(avant).toBe('en_cours');
    expect(await attente).toEqual({ ok: false, raison: 'echec_bedrock' });
    expect([DELAI_APPEL_MS, BUDGET_MS, RESERVE_NOUVELLE_TENTATIVE_MS]).toEqual([
      10_000, 25_000, 10_000,
    ]);
  });

  it('borne l’appel au temps restant du budget quand il est inférieur à 10 s', async () => {
    vi.useFakeTimers();
    bedrockMock.on(InvokeModelCommand).callsFake(() => new Promise(() => {}));

    const attente = genererTexte(client, { modeleId: PROFIL, budgetMs: 4000 });
    await vi.advanceTimersByTimeAsync(4000);

    expect(await attente).toEqual({ ok: false, raison: 'echec_bedrock' });
  });

  it('ne relance pas s’il reste moins de 10 s dans le budget de 25 s (BR6.5, BR6.17)', async () => {
    let maintenant = 0;
    bedrockMock.on(InvokeModelCommand).callsFake(() => {
      maintenant += 16_000; // le premier appel consomme 16 s : il reste 9 s
      return reponseModele(TEXTE_TROP_COURT);
    });

    const resultat = await genererTexte(client, {
      modeleId: PROFIL,
      maintenant: () => maintenant,
    });

    expect(resultat).toEqual({ ok: false, raison: 'budget_epuise' });
    expect(bedrockMock.commandCalls(InvokeModelCommand)).toHaveLength(1);
  });

  it('relance quand il reste exactement 10 s (BR6.5, BR6.17)', async () => {
    let maintenant = 0;
    bedrockMock.on(InvokeModelCommand).callsFake(() => {
      maintenant += 15_000; // il reste 10 s
      return reponseModele(maintenant > 15_000 ? TEXTE_VALIDE : TEXTE_TROP_COURT);
    });

    const resultat = await genererTexte(client, { modeleId: PROFIL, maintenant: () => maintenant });

    expect(resultat).toEqual({ ok: true, texte: TEXTE_VALIDE });
    expect(bedrockMock.commandCalls(InvokeModelCommand)).toHaveLength(2);
  });
});
