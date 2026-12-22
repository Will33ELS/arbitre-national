import { DynamoDBClient, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from 'aws-lambda';
import { mockClient } from 'aws-sdk-client-mock';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handler } from '../../src/vote/handler';

const dynamoMock = mockClient(DynamoDBClient);

const IP_VISITEUR = '203.0.113.9';
const AGENT_VISITEUR = 'Mozilla/5.0 (test visiteur)';

function evenement(
  corps: string | undefined,
  entetes: Record<string, string> = {},
  base64 = false,
): APIGatewayProxyEventV2 {
  return {
    version: '2.0',
    routeKey: 'POST /api/votes',
    rawPath: '/prod/api/votes',
    rawQueryString: '',
    headers: { 'user-agent': AGENT_VISITEUR, ...entetes },
    requestContext: {
      http: {
        method: 'POST',
        path: '/prod/api/votes',
        protocol: 'HTTP/1.1',
        sourceIp: IP_VISITEUR,
        userAgent: AGENT_VISITEUR,
      },
    },
    body: corps,
    isBase64Encoded: base64,
  } as unknown as APIGatewayProxyEventV2;
}

const voteValide = JSON.stringify({ camp: 'chocolatine', codeDepartement: '75' });

async function appeler(event: APIGatewayProxyEventV2) {
  return (await handler(event)) as APIGatewayProxyStructuredResultV2;
}

describe('Lambda de vote', () => {
  let sorties: string[];

  beforeEach(() => {
    dynamoMock.reset();
    process.env.TABLE_RESULTATS = 'table-resultats-test';
    sorties = [];
    vi.spyOn(console, 'log').mockImplementation((ligne: unknown) => {
      sorties.push(String(ligne));
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.TABLE_RESULTATS;
  });

  it('répond 201 et incrémente le compteur sur un vote valide', async () => {
    dynamoMock.on(UpdateItemCommand).resolves({});

    const reponse = await appeler(evenement(voteValide));

    expect(reponse.statusCode).toBe(201);
    const appels = dynamoMock.commandCalls(UpdateItemCommand);
    expect(appels).toHaveLength(1);
    expect(appels[0]!.args[0].input.TableName).toBe('table-resultats-test');
    expect(appels[0]!.args[0].input.Key).toEqual({ codeDepartement: { S: '75' } });
  });

  it('accepte un corps encodé en base64', async () => {
    dynamoMock.on(UpdateItemCommand).resolves({});
    const corps = Buffer.from(voteValide, 'utf8').toString('base64');

    const reponse = await appeler(evenement(corps, {}, true));

    expect(reponse.statusCode).toBe(201);
  });

  it('répond 400 donnees_invalides sans écriture sur un corps invalide', async () => {
    const reponse = await appeler(
      evenement(JSON.stringify({ camp: 'brioche', codeDepartement: '75' })),
    );

    expect(reponse.statusCode).toBe(400);
    expect(JSON.parse(reponse.body!)).toEqual({
      code: 'donnees_invalides',
      message: 'Les données envoyées sont invalides.',
    });
    expect(dynamoMock.commandCalls(UpdateItemCommand)).toHaveLength(0);
  });

  it('répond 400 version_non_geree sans écriture pour une version inconnue', async () => {
    const reponse = await appeler(evenement(voteValide, { 'x-api-version': '2' }));

    expect(reponse.statusCode).toBe(400);
    expect(JSON.parse(reponse.body!).code).toBe('version_non_geree');
    expect(dynamoMock.commandCalls(UpdateItemCommand)).toHaveLength(0);
  });

  it('répond 500 erreur_interne sans détail interne sur une erreur de stockage', async () => {
    dynamoMock.on(UpdateItemCommand).rejects(new Error('table secrète arn:aws:dynamodb:...'));

    const reponse = await appeler(evenement(voteValide));

    expect(reponse.statusCode).toBe(500);
    expect(JSON.parse(reponse.body!)).toEqual({
      code: 'erreur_interne',
      message: 'Une erreur interne est survenue.',
    });
    expect(reponse.body).not.toContain('secrète');
  });

  it('répond 500 erreur_interne si la table n’est pas configurée', async () => {
    delete process.env.TABLE_RESULTATS;

    const reponse = await appeler(evenement(voteValide));

    expect(reponse.statusCode).toBe(500);
    expect(JSON.parse(reponse.body!).code).toBe('erreur_interne');
    expect(dynamoMock.commandCalls(UpdateItemCommand)).toHaveLength(0);
  });

  it('journalise en JSON, sans adresse IP, identifiant de visiteur, camp ni département', async () => {
    dynamoMock.on(UpdateItemCommand).resolvesOnce({}).rejectsOnce(new Error('panne'));

    await appeler(evenement(voteValide));
    await appeler(evenement(voteValide));
    await appeler(evenement('pas du json'));

    expect(sorties.length).toBeGreaterThanOrEqual(3);
    for (const ligne of sorties) {
      const journal = JSON.parse(ligne);
      expect(typeof journal.niveau).toBe('string');
      expect(typeof journal.evenement).toBe('string');
      expect(ligne).not.toContain(IP_VISITEUR);
      expect(ligne).not.toContain(AGENT_VISITEUR);
      expect(ligne).not.toContain('chocolatine');
      expect(ligne).not.toContain('"75"');
    }
    expect(sorties.map((l) => JSON.parse(l).niveau)).toContain('error');
  });
});
