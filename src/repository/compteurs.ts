import {
  DynamoDBClient,
  ScanCommand,
  UpdateItemCommand,
  type AttributeValue,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';

export type Camp = 'pain-au-chocolat' | 'chocolatine';

/** Ligne de compteurs d'un département telle que stockée (aucune donnée personnelle). */
export interface LigneCompteur {
  codeDepartement: string;
  compteurPainAuChocolat: number;
  compteurChocolatine: number;
  derniereMiseAJour?: string;
}

const ATTRIBUT_PAR_CAMP: Record<Camp, 'compteurPainAuChocolat' | 'compteurChocolatine'> = {
  'pain-au-chocolat': 'compteurPainAuChocolat',
  chocolatine: 'compteurChocolatine',
};

interface OptionsClient {
  delaiMs: number;
  essais: number;
}

function creerClient(config: DynamoDBClientConfig, { delaiMs, essais }: OptionsClient) {
  return new DynamoDBClient({
    ...config,
    maxAttempts: essais,
    requestHandler: { requestTimeout: delaiMs, connectionTimeout: delaiMs },
  });
}

/** Écriture : délai de 2 s, une seule tentative (pas de double comptage automatique). */
export function creerClientEcriture(config: DynamoDBClientConfig = {}): DynamoDBClient {
  return creerClient(config, { delaiMs: 2000, essais: 1 });
}

/** Lecture : délai de 1 s, 3 essais. */
export function creerClientLecture(config: DynamoDBClientConfig = {}): DynamoDBClient {
  return creerClient(config, { delaiMs: 1000, essais: 3 });
}

/**
 * Ajoute 1 au compteur du camp en une seule écriture atomique. `ADD` crée l'attribut à zéro
 * s'il est absent ; le second `ADD` (+0) crée aussi l'autre compteur à zéro (BR1.4, BR1.7).
 */
export async function incrementerCompteur(
  client: DynamoDBClient,
  table: string,
  camp: Camp,
  codeDepartement: string,
  maintenant: Date = new Date(),
): Promise<void> {
  const autre: Camp = camp === 'chocolatine' ? 'pain-au-chocolat' : 'chocolatine';
  await client.send(
    new UpdateItemCommand({
      TableName: table,
      Key: { codeDepartement: { S: codeDepartement } },
      UpdateExpression: 'SET derniereMiseAJour = :maj ADD #camp :un, #autre :zero',
      ExpressionAttributeNames: {
        '#camp': ATTRIBUT_PAR_CAMP[camp],
        '#autre': ATTRIBUT_PAR_CAMP[autre],
      },
      ExpressionAttributeValues: {
        ':un': { N: '1' },
        ':zero': { N: '0' },
        ':maj': { S: maintenant.toISOString() },
      },
    }),
  );
}

function lireNombre(valeur: AttributeValue | undefined): number {
  return valeur?.N === undefined ? 0 : Number(valeur.N);
}

function versLigne(item: Record<string, AttributeValue>): LigneCompteur {
  const ligne: LigneCompteur = {
    codeDepartement: item.codeDepartement?.S ?? '',
    compteurPainAuChocolat: lireNombre(item.compteurPainAuChocolat),
    compteurChocolatine: lireNombre(item.compteurChocolatine),
  };
  if (item.derniereMiseAJour?.S !== undefined) {
    ligne.derniereMiseAJour = item.derniereMiseAJour.S;
  }
  return ligne;
}

/** Lit toutes les lignes par `Scan` fortement cohérent (BR1.5). */
export async function lireCompteurs(
  client: DynamoDBClient,
  table: string,
): Promise<LigneCompteur[]> {
  const lignes: LigneCompteur[] = [];
  let depart: Record<string, AttributeValue> | undefined;
  do {
    const page = await client.send(
      new ScanCommand({ TableName: table, ConsistentRead: true, ExclusiveStartKey: depart }),
    );
    lignes.push(...(page.Items ?? []).map(versLigne));
    depart = page.LastEvaluatedKey;
  } while (depart !== undefined);
  return lignes;
}
