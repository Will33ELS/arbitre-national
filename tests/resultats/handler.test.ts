import { DynamoDBClient, ScanCommand } from '@aws-sdk/client-dynamodb';
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from 'aws-lambda';
import { mockClient } from 'aws-sdk-client-mock';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handler } from '../../src/resultats/handler';

const dynamoMock = mockClient(DynamoDBClient);

function evenement(entetes: Record<string, string> = {}): APIGatewayProxyEventV2 {
  return {
    version: '2.0',
    routeKey: 'GET /api/resultats',
    rawPath: '/prod/api/resultats',
    rawQueryString: '',
    headers: entetes,
    requestContext: {
      http: {
        method: 'GET',
        path: '/prod/api/resultats',
        protocol: 'HTTP/1.1',
        sourceIp: '203.0.113.9',
        userAgent: 'test',
      },
    },
    isBase64Encoded: false,
  } as unknown as APIGatewayProxyEventV2;
}

async function appeler(event: APIGatewayProxyEventV2) {
  return (await handler(event)) as APIGatewayProxyStructuredResultV2;
}

describe('Lambda de résultats', () => {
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

  it('répond 200 avec les 101 départements et les calculs', async () => {
    dynamoMock.on(ScanCommand).resolves({
      Items: [
        {
          codeDepartement: { S: '75' },
          compteurPainAuChocolat: { N: '1' },
          compteurChocolatine: { N: '3' },
        },
      ],
    });

    const reponse = await appeler(evenement());

    expect(reponse.statusCode).toBe(200);
    const { departements } = JSON.parse(reponse.body!);
    expect(departements).toHaveLength(101);
    const paris = departements.find((d: { codeDepartement: string }) => d.codeDepartement === '75');
    expect(paris).toMatchObject({
      nom: 'Paris',
      compteurPainAuChocolat: 1,
      compteurChocolatine: 3,
      campMajoritaire: 'chocolatine',
      pourcentagePainAuChocolat: 25,
      pourcentageChocolatine: 75,
    });
  });

  it('lit la table configurée de façon fortement cohérente et ne met rien en cache', async () => {
    dynamoMock.on(ScanCommand).resolves({ Items: [] });

    const reponse = await appeler(evenement({ 'x-api-version': '1' }));

    const entree = dynamoMock.commandCalls(ScanCommand)[0]!.args[0].input;
    expect(entree.TableName).toBe('table-resultats-test');
    expect(entree.ConsistentRead).toBe(true);
    expect(reponse.headers).toMatchObject({ 'Cache-Control': 'no-store' });
  });

  it('présente à zéro les départements sans ligne quand la table est vide', async () => {
    dynamoMock.on(ScanCommand).resolves({ Items: [] });

    const { departements } = JSON.parse((await appeler(evenement())).body!);

    expect(departements).toHaveLength(101);
    expect(
      departements.every((d: { campMajoritaire: string }) => d.campMajoritaire === 'aucun-vote'),
    ).toBe(true);
  });

  it('répond 500 erreur_interne sur une erreur de lecture', async () => {
    dynamoMock.on(ScanCommand).rejects(new Error('lecture impossible'));

    const reponse = await appeler(evenement());

    expect(reponse.statusCode).toBe(500);
    expect(JSON.parse(reponse.body!)).toEqual({
      code: 'erreur_interne',
      message: 'Une erreur interne est survenue.',
    });
    expect(reponse.body).not.toContain('impossible');
    expect(sorties.map((l) => JSON.parse(l).niveau)).toContain('error');
  });

  it('répond 400 version_non_geree sans lire la table pour une version inconnue', async () => {
    const reponse = await appeler(evenement({ 'x-api-version': '9' }));

    expect(reponse.statusCode).toBe(400);
    expect(JSON.parse(reponse.body!).code).toBe('version_non_geree');
    expect(dynamoMock.commandCalls(ScanCommand)).toHaveLength(0);
  });

  it('répond 500 erreur_interne si la table n’est pas configurée', async () => {
    delete process.env.TABLE_RESULTATS;

    const reponse = await appeler(evenement());

    expect(reponse.statusCode).toBe(500);
    expect(dynamoMock.commandCalls(ScanCommand)).toHaveLength(0);
  });
});
