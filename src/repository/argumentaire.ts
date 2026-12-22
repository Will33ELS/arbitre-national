import {
  ConditionalCheckFailedException,
  DeleteItemCommand,
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
  UpdateItemCommand,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';

/** Entrée d'argumentaire telle que stockée (ArgumentaireEnCache : aucune donnée personnelle). */
export interface Argumentaire {
  versionArgumentaire: number;
  texte: string;
  dateGeneration: string;
}

const CLE_ARGUMENTAIRE = 'argumentaire';
const CLE_VERROU = 'verrou';

/** Durée de vie du verrou : supérieure aux 25 s de la Lambda, elle sert aussi de temps de repos. */
export const DUREE_VERROU_MS = 30_000;

/** Un seul client, délai de 2 s et 2 essais par appel (budget total de la fonction : 25 s). */
export function creerClientArgumentaire(config: DynamoDBClientConfig = {}): DynamoDBClient {
  return new DynamoDBClient({
    ...config,
    maxAttempts: 2,
    requestHandler: { requestTimeout: 2000, connectionTimeout: 2000 },
  });
}

/** Lit la ligne `argumentaire` (lecture cohérente) ; `null` si aucune entrée n'existe (BR6.2). */
export async function lireArgumentaire(
  client: DynamoDBClient,
  table: string,
): Promise<Argumentaire | null> {
  const { Item: item } = await client.send(
    new GetItemCommand({
      TableName: table,
      Key: { cle: { S: CLE_ARGUMENTAIRE } },
      ConsistentRead: true,
    }),
  );
  if (!item) return null;
  return {
    versionArgumentaire: Number(item.versionArgumentaire?.N ?? '0'),
    texte: item.texte?.S ?? '',
    dateGeneration: item.dateGeneration?.S ?? '',
  };
}

function estRefusConditionnel(erreur: unknown): boolean {
  return erreur instanceof ConditionalCheckFailedException;
}

/**
 * Prend le verrou par écriture conditionnelle : la ligne doit être absente ou expirée (BR6.9).
 * Renvoie `false` si un verrou non expiré existe ; toute autre erreur du stockage remonte.
 * Les dates sont des chaînes ISO 8601 en UTC, comparables dans l'ordre lexicographique.
 */
export async function prendreVerrou(
  client: DynamoDBClient,
  table: string,
  jeton: string,
  maintenant: Date = new Date(),
): Promise<boolean> {
  try {
    await client.send(
      new PutItemCommand({
        TableName: table,
        Item: {
          cle: { S: CLE_VERROU },
          jeton: { S: jeton },
          expireLe: { S: new Date(maintenant.getTime() + DUREE_VERROU_MS).toISOString() },
        },
        ConditionExpression: 'attribute_not_exists(cle) OR expireLe < :maintenant',
        ExpressionAttributeValues: { ':maintenant': { S: maintenant.toISOString() } },
      }),
    );
    return true;
  } catch (erreur) {
    if (estRefusConditionnel(erreur)) return false;
    throw erreur;
  }
}

/**
 * Remplace l'entrée en une seule écriture atomique (BR6.10) : le texte et la date sont remplacés
 * et `ADD` augmente la version de 1 (elle vaut 1 si l'entrée n'existait pas). Renvoie la version.
 */
export async function remplacerArgumentaire(
  client: DynamoDBClient,
  table: string,
  texte: string,
  maintenant: Date = new Date(),
): Promise<number> {
  const { Attributes: attributs } = await client.send(
    new UpdateItemCommand({
      TableName: table,
      Key: { cle: { S: CLE_ARGUMENTAIRE } },
      UpdateExpression: 'SET texte = :texte, dateGeneration = :date ADD versionArgumentaire :un',
      ExpressionAttributeValues: {
        ':texte': { S: texte },
        ':date': { S: maintenant.toISOString() },
        ':un': { N: '1' },
      },
      ReturnValues: 'UPDATED_NEW',
    }),
  );
  return Number(attributs?.versionArgumentaire?.N ?? '0');
}

/**
 * Supprime le verrou seulement s'il porte encore le jeton de cette exécution. Appelée après une
 * génération réussie uniquement : après un échec, le verrou reste posé jusqu'à son expiration.
 */
export async function libererVerrou(
  client: DynamoDBClient,
  table: string,
  jeton: string,
): Promise<boolean> {
  try {
    await client.send(
      new DeleteItemCommand({
        TableName: table,
        Key: { cle: { S: CLE_VERROU } },
        ConditionExpression: 'jeton = :jeton',
        ExpressionAttributeValues: { ':jeton': { S: jeton } },
      }),
    );
    return true;
  } catch (erreur) {
    if (estRefusConditionnel(erreur)) return false;
    throw erreur;
  }
}
