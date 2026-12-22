import { DynamoDBClient, ScanCommand, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { mockClient } from 'aws-sdk-client-mock';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  creerClientEcriture,
  creerClientLecture,
  incrementerCompteur,
  lireCompteurs,
} from '../../src/repository/compteurs';

const dynamoMock = mockClient(DynamoDBClient);
const MAINTENANT = new Date('2026-12-22T10:00:00.000Z');

describe('accès aux compteurs', () => {
  beforeEach(() => {
    dynamoMock.reset();
  });

  it('incrémente de façon atomique (ADD) le compteur du camp, avec création à zéro et horodatage', async () => {
    dynamoMock.on(UpdateItemCommand).resolves({});

    await incrementerCompteur(
      new DynamoDBClient({ region: 'eu-west-3' }),
      'table-test',
      'chocolatine',
      '75',
      MAINTENANT,
    );

    const appels = dynamoMock.commandCalls(UpdateItemCommand);
    expect(appels).toHaveLength(1);
    const entree = appels[0]!.args[0].input;
    expect(entree.TableName).toBe('table-test');
    expect(entree.Key).toEqual({ codeDepartement: { S: '75' } });
    expect(entree.UpdateExpression).toBe(
      'SET derniereMiseAJour = :maj ADD #camp :un, #autre :zero',
    );
    expect(entree.ExpressionAttributeNames).toEqual({
      '#camp': 'compteurChocolatine',
      '#autre': 'compteurPainAuChocolat',
    });
    expect(entree.ExpressionAttributeValues).toEqual({
      ':un': { N: '1' },
      ':zero': { N: '0' },
      ':maj': { S: '2026-12-22T10:00:00.000Z' },
    });
  });

  it('incrémente le compteur du pain au chocolat quand le camp est pain-au-chocolat', async () => {
    dynamoMock.on(UpdateItemCommand).resolves({});

    await incrementerCompteur(
      new DynamoDBClient({ region: 'eu-west-3' }),
      'table-test',
      'pain-au-chocolat',
      '2A',
      MAINTENANT,
    );

    const entree = dynamoMock.commandCalls(UpdateItemCommand)[0]!.args[0].input;
    expect(entree.ExpressionAttributeNames).toEqual({
      '#camp': 'compteurPainAuChocolat',
      '#autre': 'compteurChocolatine',
    });
  });

  it('remonte l’erreur de stockage à l’écriture, sans la masquer', async () => {
    dynamoMock.on(UpdateItemCommand).rejects(new Error('panne DynamoDB'));

    await expect(
      incrementerCompteur(new DynamoDBClient({ region: 'eu-west-3' }), 't', 'chocolatine', '75'),
    ).rejects.toThrow('panne DynamoDB');
  });

  it('lit les compteurs par un Scan fortement cohérent et convertit les attributs', async () => {
    dynamoMock.on(ScanCommand).resolves({
      Items: [
        {
          codeDepartement: { S: '75' },
          compteurPainAuChocolat: { N: '3' },
          compteurChocolatine: { N: '5' },
          derniereMiseAJour: { S: '2026-12-22T10:00:00.000Z' },
        },
        { codeDepartement: { S: '2A' } },
      ],
    });

    const lignes = await lireCompteurs(new DynamoDBClient({ region: 'eu-west-3' }), 'table-test');

    const entree = dynamoMock.commandCalls(ScanCommand)[0]!.args[0].input;
    expect(entree.TableName).toBe('table-test');
    expect(entree.ConsistentRead).toBe(true);
    expect(lignes).toEqual([
      {
        codeDepartement: '75',
        compteurPainAuChocolat: 3,
        compteurChocolatine: 5,
        derniereMiseAJour: '2026-12-22T10:00:00.000Z',
      },
      { codeDepartement: '2A', compteurPainAuChocolat: 0, compteurChocolatine: 0 },
    ]);
  });

  it('suit la pagination du Scan jusqu’à la dernière page', async () => {
    dynamoMock
      .on(ScanCommand)
      .resolvesOnce({
        Items: [{ codeDepartement: { S: '01' } }],
        LastEvaluatedKey: { codeDepartement: { S: '01' } },
      })
      .resolvesOnce({ Items: [{ codeDepartement: { S: '02' } }] });

    const lignes = await lireCompteurs(new DynamoDBClient({ region: 'eu-west-3' }), 't');

    expect(lignes.map((l) => l.codeDepartement)).toEqual(['01', '02']);
    expect(dynamoMock.commandCalls(ScanCommand)[1]!.args[0].input.ExclusiveStartKey).toEqual({
      codeDepartement: { S: '01' },
    });
  });

  it('remonte l’erreur de stockage à la lecture', async () => {
    dynamoMock.on(ScanCommand).rejects(new Error('lecture impossible'));

    await expect(lireCompteurs(new DynamoDBClient({ region: 'eu-west-3' }), 't')).rejects.toThrow(
      'lecture impossible',
    );
  });

  it('configure le client d’écriture sans nouvelle tentative et celui de lecture avec 3 essais', async () => {
    const ecriture = creerClientEcriture({ region: 'eu-west-3' });
    const lecture = creerClientLecture({ region: 'eu-west-3' });

    expect(await ecriture.config.maxAttempts()).toBe(1);
    expect(await lecture.config.maxAttempts()).toBe(3);
  });
});
