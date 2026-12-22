import {
  ConditionalCheckFailedException,
  DeleteItemCommand,
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
  UpdateItemCommand,
} from '@aws-sdk/client-dynamodb';
import { mockClient } from 'aws-sdk-client-mock';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  DUREE_VERROU_MS,
  libererVerrou,
  lireArgumentaire,
  prendreVerrou,
  remplacerArgumentaire,
} from '../../src/repository/argumentaire';

const dynamoMock = mockClient(DynamoDBClient);
const client = new DynamoDBClient({ region: 'eu-west-1' });
const TABLE = 'table-argumentaire-test';
const POSE = new Date('2026-12-22T10:00:00.000Z');

function refusConditionnel(): ConditionalCheckFailedException {
  return new ConditionalCheckFailedException({
    message: 'condition non remplie',
    $metadata: {},
  });
}

describe('accès à la table de l’argumentaire', () => {
  beforeEach(() => {
    dynamoMock.reset();
  });

  it('lit la ligne `argumentaire` de façon fortement cohérente (BR6.1)', async () => {
    dynamoMock.on(GetItemCommand).resolves({
      Item: {
        cle: { S: 'argumentaire' },
        versionArgumentaire: { N: '3' },
        texte: { S: 'Le texte.' },
        dateGeneration: { S: '2026-12-22T09:00:00.000Z' },
      },
    });

    const entree = await lireArgumentaire(client, TABLE);

    expect(entree).toEqual({
      versionArgumentaire: 3,
      texte: 'Le texte.',
      dateGeneration: '2026-12-22T09:00:00.000Z',
    });
    const appel = dynamoMock.commandCalls(GetItemCommand)[0]!.args[0].input;
    expect(appel.TableName).toBe(TABLE);
    expect(appel.Key).toEqual({ cle: { S: 'argumentaire' } });
    expect(appel.ConsistentRead).toBe(true);
  });

  it('renvoie null quand aucune entrée n’existe encore (BR6.2)', async () => {
    dynamoMock.on(GetItemCommand).resolves({});

    expect(await lireArgumentaire(client, TABLE)).toBeNull();
  });

  it('prend le verrou par écriture conditionnelle, valable 30 s (BR6.9)', async () => {
    dynamoMock.on(PutItemCommand).resolves({});

    const pris = await prendreVerrou(client, TABLE, 'jeton-a', POSE);

    expect(pris).toBe(true);
    const appel = dynamoMock.commandCalls(PutItemCommand)[0]!.args[0].input;
    expect(appel.TableName).toBe(TABLE);
    expect(appel.Item).toEqual({
      cle: { S: 'verrou' },
      jeton: { S: 'jeton-a' },
      expireLe: { S: '2026-12-22T10:00:30.000Z' },
    });
    expect(DUREE_VERROU_MS).toBe(30_000);
    // absent ou expiré : la ligne est reprise ; un verrou encore valide bloque l'écriture
    expect(appel.ConditionExpression).toBe('attribute_not_exists(cle) OR expireLe < :maintenant');
    expect(appel.ExpressionAttributeValues).toEqual({ ':maintenant': { S: POSE.toISOString() } });
  });

  it('refuse le verrou, sans erreur, quand un verrou non expiré existe', async () => {
    dynamoMock.on(PutItemCommand).rejects(refusConditionnel());

    expect(await prendreVerrou(client, TABLE, 'jeton-b', POSE)).toBe(false);
  });

  it('ne masque pas les autres erreurs du stockage en prenant le verrou', async () => {
    dynamoMock.on(PutItemCommand).rejects(new Error('table inaccessible'));

    await expect(prendreVerrou(client, TABLE, 'jeton-c', POSE)).rejects.toThrow(
      'table inaccessible',
    );
  });

  it('remplace l’entrée en une seule écriture atomique, version 1 à la première (BR6.10)', async () => {
    dynamoMock.on(UpdateItemCommand).resolves({ Attributes: { versionArgumentaire: { N: '1' } } });

    const version = await remplacerArgumentaire(client, TABLE, 'Nouveau texte.', POSE);

    expect(version).toBe(1);
    const appels = dynamoMock.commandCalls(UpdateItemCommand);
    expect(appels).toHaveLength(1);
    const appel = appels[0]!.args[0].input;
    expect(appel.Key).toEqual({ cle: { S: 'argumentaire' } });
    expect(appel.UpdateExpression).toBe(
      'SET texte = :texte, dateGeneration = :date ADD versionArgumentaire :un',
    );
    expect(appel.ExpressionAttributeValues).toEqual({
      ':texte': { S: 'Nouveau texte.' },
      ':date': { S: POSE.toISOString() },
      ':un': { N: '1' },
    });
    expect(appel.ReturnValues).toBe('UPDATED_NEW');
  });

  it('renvoie la version augmentée de 1 à chaque régénération', async () => {
    dynamoMock.on(UpdateItemCommand).resolves({ Attributes: { versionArgumentaire: { N: '4' } } });

    expect(await remplacerArgumentaire(client, TABLE, 'Autre texte.', POSE)).toBe(4);
  });

  it('libère le verrou seulement s’il porte encore le jeton de l’exécution', async () => {
    dynamoMock.on(DeleteItemCommand).resolves({});

    expect(await libererVerrou(client, TABLE, 'jeton-a')).toBe(true);

    const appel = dynamoMock.commandCalls(DeleteItemCommand)[0]!.args[0].input;
    expect(appel.Key).toEqual({ cle: { S: 'verrou' } });
    expect(appel.ConditionExpression).toBe('jeton = :jeton');
    expect(appel.ExpressionAttributeValues).toEqual({ ':jeton': { S: 'jeton-a' } });
  });

  it('laisse en place le verrou d’une autre exécution (jeton différent)', async () => {
    dynamoMock.on(DeleteItemCommand).rejects(refusConditionnel());

    expect(await libererVerrou(client, TABLE, 'jeton-a')).toBe(false);
  });

  it('garde le temps de repos de 30 s après un échec : verrou non libéré, repris seulement après expiration (BR6.9)', async () => {
    // Simule la condition de la table : la ligne `verrou` stockée bloque tant qu'elle n'est pas expirée.
    let expireLe: string | undefined;
    dynamoMock.on(PutItemCommand).callsFake((entree) => {
      const maintenant = entree.ExpressionAttributeValues[':maintenant'].S as string;
      if (expireLe !== undefined && !(expireLe < maintenant)) throw refusConditionnel();
      expireLe = entree.Item.expireLe.S as string;
      return {};
    });

    expect(await prendreVerrou(client, TABLE, 'jeton-a', POSE)).toBe(true);
    // la génération échoue : aucune libération n'est demandée, le verrou reste posé
    const apres29s = new Date(POSE.getTime() + 29_000);
    const apres31s = new Date(POSE.getTime() + 31_000);

    expect(await prendreVerrou(client, TABLE, 'jeton-b', apres29s)).toBe(false);
    expect(await prendreVerrou(client, TABLE, 'jeton-c', apres31s)).toBe(true);
    expect(dynamoMock.commandCalls(DeleteItemCommand)).toHaveLength(0);
  });
});
