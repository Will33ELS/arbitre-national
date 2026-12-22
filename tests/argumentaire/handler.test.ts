import {
  BedrockRuntimeClient,
  InvokeModelCommand,
  type InvokeModelCommandOutput,
} from '@aws-sdk/client-bedrock-runtime';
import {
  ConditionalCheckFailedException,
  DeleteItemCommand,
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
  UpdateItemCommand,
} from '@aws-sdk/client-dynamodb';
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from 'aws-lambda';
import { mockClient } from 'aws-sdk-client-mock';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handler } from '../../src/argumentaire/handler';

const dynamoMock = mockClient(DynamoDBClient);
const bedrockMock = mockClient(BedrockRuntimeClient);

// Clés fabriquées pour les tests : jamais une vraie clé d'administration.
const CLE = 'cle-de-test-'.padEnd(40, 'x');
const CLE_FAUSSE = 'fausse-cle-'.padEnd(40, 'y');

const PHRASE = 'Le pain et la viennoiserie de la boulangerie sont un usage de la région';
function paragraphe(nombre: number): string {
  const mots: string[] = [];
  while (mots.length < nombre) mots.push(...PHRASE.split(' '));
  return `${mots.slice(0, nombre).join(' ')}.`;
}
const TEXTE_GENERE = `${paragraphe(90)}\n\n${paragraphe(90)}`;
const ENTREE_EN_CACHE = {
  cle: { S: 'argumentaire' },
  versionArgumentaire: { N: '2' },
  texte: { S: 'Texte déjà en cache.' },
  dateGeneration: { S: '2026-12-22T09:00:00.000Z' },
};

function evenement(
  routeKey: 'GET /api/argumentaire' | 'POST /api/argumentaire/regeneration',
  entetes: Record<string, string> = {},
): APIGatewayProxyEventV2 {
  const [methode, chemin] = routeKey.split(' ') as [string, string];
  return {
    version: '2.0',
    routeKey,
    rawPath: `/prod${chemin}`,
    rawQueryString: '',
    headers: entetes,
    requestContext: {
      http: {
        method: methode,
        path: `/prod${chemin}`,
        protocol: 'HTTP/1.1',
        sourceIp: '203.0.113.9',
        userAgent: 'test',
      },
    },
    isBase64Encoded: false,
  } as unknown as APIGatewayProxyEventV2;
}

const lire = () => evenement('GET /api/argumentaire');
const regenerer = (entetes: Record<string, string> = {}) =>
  evenement('POST /api/argumentaire/regeneration', entetes);

async function appeler(event: APIGatewayProxyEventV2) {
  return (await handler(event)) as APIGatewayProxyStructuredResultV2;
}

function refusConditionnel() {
  return new ConditionalCheckFailedException({ message: 'condition non remplie', $metadata: {} });
}

function modeleRepond(texte: string) {
  bedrockMock.on(InvokeModelCommand).resolves({
    body: new TextEncoder().encode(
      JSON.stringify({ content: [{ type: 'text', text: texte }] }),
    ) as unknown as InvokeModelCommandOutput['body'],
  });
}

describe('Lambda de l’argumentaire', () => {
  let sorties: string[];

  beforeEach(() => {
    dynamoMock.reset();
    bedrockMock.reset();
    process.env.TABLE_ARGUMENTAIRE = 'table-argumentaire-test';
    process.env.PROFIL_INFERENCE_BEDROCK = 'eu.anthropic.claude-test-profil';
    process.env.CLE_ADMINISTRATION = CLE;
    sorties = [];
    vi.spyOn(console, 'log').mockImplementation((ligne: unknown) => {
      sorties.push(String(ligne));
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.TABLE_ARGUMENTAIRE;
    delete process.env.PROFIL_INFERENCE_BEDROCK;
    delete process.env.CLE_ADMINISTRATION;
  });

  describe('GET /api/argumentaire', () => {
    it('sert l’entrée en cache sans appeler Bedrock, version en chaîne (BR6.1, C3)', async () => {
      dynamoMock.on(GetItemCommand).resolves({ Item: ENTREE_EN_CACHE });

      const reponse = await appeler(lire());

      expect(reponse.statusCode).toBe(200);
      expect(JSON.parse(reponse.body!)).toEqual({
        versionArgumentaire: '2',
        texte: 'Texte déjà en cache.',
        dateGeneration: '2026-12-22T09:00:00.000Z',
      });
      expect(reponse.headers).toMatchObject({ 'Cache-Control': 'public, max-age=60' });
      expect(bedrockMock.calls()).toHaveLength(0);
      expect(dynamoMock.commandCalls(PutItemCommand)).toHaveLength(0);
    });

    it('cache vide : prend le verrou, génère, écrit l’entrée, libère le verrou et répond 200 (BR6.2)', async () => {
      dynamoMock.on(GetItemCommand).resolves({});
      dynamoMock.on(PutItemCommand).resolves({});
      dynamoMock
        .on(UpdateItemCommand)
        .resolves({ Attributes: { versionArgumentaire: { N: '1' } } });
      dynamoMock.on(DeleteItemCommand).resolves({});
      modeleRepond(TEXTE_GENERE);

      const reponse = await appeler(lire());

      expect(reponse.statusCode).toBe(200);
      const corps = JSON.parse(reponse.body!);
      expect(corps.versionArgumentaire).toBe('1');
      expect(corps.texte).toBe(TEXTE_GENERE);
      expect(corps.dateGeneration).toMatch(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);
      expect(bedrockMock.commandCalls(InvokeModelCommand)).toHaveLength(1);
      expect(bedrockMock.commandCalls(InvokeModelCommand)[0]!.args[0].input.modelId).toBe(
        'eu.anthropic.claude-test-profil',
      );
      const jeton = dynamoMock.commandCalls(PutItemCommand)[0]!.args[0].input.Item!.jeton!.S;
      const liberation = dynamoMock.commandCalls(DeleteItemCommand)[0]!.args[0].input;
      expect(liberation.ExpressionAttributeValues![':jeton']!.S).toBe(jeton);
    });

    it('cache vide et verrou actif : 503 argumentaire_indisponible, Retry-After 5, sans Bedrock (BR6.9, NFR1.5)', async () => {
      dynamoMock.on(GetItemCommand).resolves({});
      dynamoMock.on(PutItemCommand).rejects(refusConditionnel());

      const reponse = await appeler(lire());

      expect(reponse.statusCode).toBe(503);
      expect(JSON.parse(reponse.body!).code).toBe('argumentaire_indisponible');
      expect(reponse.headers).toMatchObject({ 'Retry-After': '5', 'Cache-Control': 'no-store' });
      expect(bedrockMock.calls()).toHaveLength(0);
    });

    it('cache vide et génération en échec : 503 sans rien écrire, verrou laissé en place (BR6.6, BR6.9)', async () => {
      dynamoMock.on(GetItemCommand).resolves({});
      dynamoMock.on(PutItemCommand).resolves({});
      bedrockMock.on(InvokeModelCommand).rejects(new Error('modèle indisponible'));

      const reponse = await appeler(lire());

      expect(reponse.statusCode).toBe(503);
      expect(JSON.parse(reponse.body!).code).toBe('argumentaire_indisponible');
      expect(reponse.body).not.toContain('modèle indisponible');
      expect(dynamoMock.commandCalls(UpdateItemCommand)).toHaveLength(0);
      expect(dynamoMock.commandCalls(DeleteItemCommand)).toHaveLength(0);
    });

    it('renvoie l’entrée apparue entre-temps sans générer (relecture après le verrou, BR6.9)', async () => {
      dynamoMock.on(GetItemCommand).resolvesOnce({}).resolves({ Item: ENTREE_EN_CACHE });
      dynamoMock.on(PutItemCommand).resolves({});
      dynamoMock.on(DeleteItemCommand).resolves({});

      const reponse = await appeler(lire());

      expect(reponse.statusCode).toBe(200);
      expect(JSON.parse(reponse.body!).versionArgumentaire).toBe('2');
      expect(bedrockMock.calls()).toHaveLength(0);
    });

    it('répond 500 erreur_interne si la lecture du cache échoue', async () => {
      dynamoMock.on(GetItemCommand).rejects(new Error('table inaccessible'));

      const reponse = await appeler(lire());

      expect(reponse.statusCode).toBe(500);
      expect(JSON.parse(reponse.body!).code).toBe('erreur_interne');
      expect(reponse.body).not.toContain('inaccessible');
      expect(bedrockMock.calls()).toHaveLength(0);
    });
  });

  describe('POST /api/argumentaire/regeneration', () => {
    it('refuse sans clé : 401 non_autorise, sans verrou ni Bedrock (BR6.8)', async () => {
      const reponse = await appeler(regenerer());

      expect(reponse.statusCode).toBe(401);
      expect(JSON.parse(reponse.body!).code).toBe('non_autorise');
      expect(bedrockMock.calls()).toHaveLength(0);
      expect(dynamoMock.calls()).toHaveLength(0);
    });

    it('refuse une fausse clé sans jamais la journaliser', async () => {
      const reponse = await appeler(regenerer({ 'x-cle-administration': CLE_FAUSSE }));

      expect(reponse.statusCode).toBe(401);
      expect(bedrockMock.calls()).toHaveLength(0);
      const journal = sorties.join('\n');
      expect(journal).toContain('non_autorise');
      expect(journal).not.toContain(CLE_FAUSSE);
      expect(journal).not.toContain(CLE);
    });

    it('échoue fermé : clé configurée trop courte, même avec la clé identique (NFR3.2)', async () => {
      process.env.CLE_ADMINISTRATION = 'courte';

      const reponse = await appeler(regenerer({ 'x-cle-administration': 'courte' }));

      expect(reponse.statusCode).toBe(401);
      expect(bedrockMock.calls()).toHaveLength(0);
    });

    it('avec la clé juste : régénère et répond 200 avec la version augmentée de 1 (BR6.10)', async () => {
      dynamoMock.on(PutItemCommand).resolves({});
      dynamoMock
        .on(UpdateItemCommand)
        .resolves({ Attributes: { versionArgumentaire: { N: '3' } } });
      dynamoMock.on(DeleteItemCommand).resolves({});
      modeleRepond(TEXTE_GENERE);

      const reponse = await appeler(regenerer({ 'x-cle-administration': CLE }));

      expect(reponse.statusCode).toBe(200);
      const corps = JSON.parse(reponse.body!);
      expect(corps.versionArgumentaire).toBe('3');
      expect(corps.texte).toBe(TEXTE_GENERE);
      expect(reponse.headers).toMatchObject({ 'Cache-Control': 'no-store' });
      expect(dynamoMock.commandCalls(GetItemCommand)).toHaveLength(0);
      expect(dynamoMock.commandCalls(DeleteItemCommand)).toHaveLength(1);
    });

    it('verrou pris ou temps de repos : 409 generation_en_cours, sans Bedrock (BR6.9)', async () => {
      dynamoMock.on(PutItemCommand).rejects(refusConditionnel());

      const reponse = await appeler(regenerer({ 'x-cle-administration': CLE }));

      expect(reponse.statusCode).toBe(409);
      expect(JSON.parse(reponse.body!).code).toBe('generation_en_cours');
      expect(bedrockMock.calls()).toHaveLength(0);
    });

    it('en cas d’échec : 503, l’ancien texte reste en cache, le verrou reste posé (BR6.6)', async () => {
      dynamoMock.on(PutItemCommand).resolves({});
      bedrockMock.on(InvokeModelCommand).rejects(new Error('délai dépassé'));

      const reponse = await appeler(regenerer({ 'x-cle-administration': CLE }));

      expect(reponse.statusCode).toBe(503);
      expect(JSON.parse(reponse.body!).code).toBe('argumentaire_indisponible');
      expect(dynamoMock.commandCalls(UpdateItemCommand)).toHaveLength(0);
      expect(dynamoMock.commandCalls(DeleteItemCommand)).toHaveLength(0);
    });

    it('répond 503 sans modifier l’ancien texte si l’écriture du stockage échoue (BR6.10)', async () => {
      dynamoMock.on(PutItemCommand).resolves({});
      dynamoMock.on(UpdateItemCommand).rejects(new Error('écriture impossible'));
      modeleRepond(TEXTE_GENERE);

      const reponse = await appeler(regenerer({ 'x-cle-administration': CLE }));

      expect(reponse.statusCode).toBe(503);
      expect(JSON.parse(reponse.body!).code).toBe('argumentaire_indisponible');
      expect(reponse.body).not.toContain('impossible');
    });
  });

  describe('commun aux deux routes', () => {
    it('répond 400 version_non_geree sans rien lire ni appeler pour une version inconnue', async () => {
      const lecture = await appeler(evenement('GET /api/argumentaire', { 'x-api-version': '9' }));
      const ecriture = await appeler(
        regenerer({ 'x-api-version': '9', 'x-cle-administration': CLE }),
      );

      expect(lecture.statusCode).toBe(400);
      expect(ecriture.statusCode).toBe(400);
      expect(JSON.parse(lecture.body!).code).toBe('version_non_geree');
      expect(dynamoMock.calls()).toHaveLength(0);
      expect(bedrockMock.calls()).toHaveLength(0);
    });

    it('répond 500 erreur_interne si la configuration est incomplète', async () => {
      delete process.env.TABLE_ARGUMENTAIRE;

      const reponse = await appeler(lire());

      expect(reponse.statusCode).toBe(500);
      expect(dynamoMock.calls()).toHaveLength(0);
    });

    it('journalise en JSON, sans clé ni texte complet (BR6.16)', async () => {
      dynamoMock.on(PutItemCommand).resolves({});
      dynamoMock
        .on(UpdateItemCommand)
        .resolves({ Attributes: { versionArgumentaire: { N: '1' } } });
      dynamoMock.on(DeleteItemCommand).resolves({});
      modeleRepond(TEXTE_GENERE);

      await appeler(regenerer({ 'x-cle-administration': CLE }));

      expect(sorties.length).toBeGreaterThan(0);
      const lignes = sorties.map((ligne) => JSON.parse(ligne));
      expect(lignes.map((ligne) => ligne.evenement)).toContain('generation_reussie');
      const journal = sorties.join('\n');
      expect(journal).not.toContain(CLE);
      expect(journal).not.toContain(paragraphe(90));
      expect(journal).not.toContain('203.0.113.9');
    });
  });
});
