import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Contrôles statiques des fichiers Terraform de u3-argumentaire : aucune connexion à AWS.
const dossier = join(process.cwd(), 'terraform');
// Les espaces d'alignement de `terraform fmt` sont réduits à un seul : les contrôles n'en dépendent pas.
const lire = (fichier: string) =>
  readFileSync(join(dossier, fichier), 'utf8').replace(/[ \t]+/g, ' ');

/** Extrait le bloc `{ ... }` qui suit `debut` (accolades équilibrées). */
function bloc(source: string, debut: string): string {
  const index = source.indexOf(debut);
  if (index < 0) throw new Error(`bloc absent : ${debut}`);
  const ouverture = source.indexOf('{', index);
  let profondeur = 0;
  for (let i = ouverture; i < source.length; i++) {
    if (source[i] === '{') profondeur++;
    if (source[i] === '}' && --profondeur === 0) return source.slice(ouverture, i + 1);
  }
  throw new Error(`bloc non fermé : ${debut}`);
}

describe('Terraform de l’argumentaire', () => {
  it('déclare un second fournisseur aws d’alias ouest en eu-west-1', () => {
    const ouest = lire('ouest.tf');

    expect(ouest).toMatch(/provider "aws" \{[^}]*alias = "ouest"/s);
    expect(bloc(ouest, 'provider "aws"')).toContain('region = var.region_argumentaire');
    expect(lire('variables.tf')).toMatch(
      /variable "region_argumentaire"[^}]*default = "eu-west-1"/s,
    );
  });

  it('crée la table de u3 à la demande, avec récupération à un instant donné, en eu-west-1', () => {
    const argumentaire = lire('argumentaire.tf');
    const table = bloc(argumentaire, 'resource "aws_dynamodb_table" "argumentaire"');

    expect(table).toContain('provider = aws.ouest');
    expect(table).toContain('billing_mode = "PAY_PER_REQUEST"');
    expect(table).toContain('hash_key = "cle"');
    expect(table).toMatch(/point_in_time_recovery \{\s*enabled = true/);
    expect(table).toMatch(/server_side_encryption \{\s*enabled = true/);
  });

  it('retire la table argumentaire et la sortie table_argumentaire d’eu-west-3', () => {
    expect(lire('dynamodb.tf')).not.toContain('"argumentaire"');
    const sorties = lire('outputs.tf');
    expect(sorties).not.toMatch(/output "table_argumentaire"/);
    for (const nom of [
      'api_argumentaire_id',
      'api_argumentaire_url',
      'nom_stage_api_argumentaire',
      'nom_lambda_argumentaire',
      'table_argumentaire_eu_west_1',
    ]) {
      expect(sorties).toContain(`output "${nom}"`);
    }
  });

  it('déclare cle_administration sensible, validée à 32 caractères au moins, sans valeur par défaut', () => {
    const variable = bloc(lire('variables.tf'), 'variable "cle_administration"');

    expect(variable).toContain('sensitive = true');
    expect(variable).toMatch(/length\(var\.cle_administration\) >= 32/);
    expect(variable).not.toMatch(/default\s*=/);
  });

  it('limite le rôle IAM à Bedrock InvokeModel, aux quatre actions DynamoDB et à ses journaux', () => {
    const politique = bloc(
      lire('argumentaire.tf'),
      'data "aws_iam_policy_document" "argumentaire"',
    );

    expect(politique).toContain('"bedrock:InvokeModel"');
    expect(politique).not.toMatch(/bedrock:\*|"\*"/);
    for (const action of ['GetItem', 'PutItem', 'UpdateItem', 'DeleteItem']) {
      expect(politique).toContain(`"dynamodb:${action}"`);
    }
    expect(politique).toContain('aws_dynamodb_table.argumentaire.arn');
    expect(politique).toContain('"logs:CreateLogStream", "logs:PutLogEvents"');
    expect(politique).toContain('aws_cloudwatch_log_group.argumentaire.arn');
  });

  it('limite POST /api/argumentaire/regeneration à 1 req/s sur l’étape prod', () => {
    const argumentaire = lire('argumentaire.tf');
    const etape = bloc(argumentaire, 'resource "aws_apigatewayv2_stage" "argumentaire"');

    expect(argumentaire).toContain('route_key = "GET /api/argumentaire"');
    expect(argumentaire).toContain('route_key = "POST /api/argumentaire/regeneration"');
    expect(etape).toContain('route_key = "POST /api/argumentaire/regeneration"');
    expect(etape).toContain('throttling_rate_limit = 1');
    expect(etape).toContain('throttling_burst_limit = 1');
  });

  it('conserve les journaux 14 jours et configure la fonction (délai 25 s, secret en variable)', () => {
    const argumentaire = lire('argumentaire.tf');

    expect(bloc(argumentaire, 'resource "aws_cloudwatch_log_group" "argumentaire"')).toContain(
      'retention_in_days = var.retention_journaux_jours',
    );
    expect(lire('variables.tf')).toMatch(
      /variable "retention_journaux_jours"[^}]*default\s*=\s*14/s,
    );
    const fonction = bloc(argumentaire, 'resource "aws_lambda_function" "argumentaire"');
    expect(fonction).toContain('timeout = 25');
    expect(fonction).toContain('CLE_ADMINISTRATION = var.cle_administration');
    expect(argumentaire).not.toMatch(/cle_administration\s*=\s*"/);
  });

  it('réoriente /api/argumentaire vers eu-west-1 sans chaîne de requête, et place la régénération avant', () => {
    const cloudfront = lire('cloudfront.tf');
    const regeneration = cloudfront.indexOf('path_pattern = "/api/argumentaire/regeneration"');
    const lecture = cloudfront.indexOf('path_pattern = "/api/argumentaire"\n');

    expect(cloudfront).toContain('origin_id = "argumentaire"');
    expect(cloudfront).toContain('"/${aws_apigatewayv2_stage.argumentaire.name}"');
    expect(cloudfront).toMatch(
      /path_pattern\s*=\s*"\/api\/argumentaire"\s*\n\s*target_origin_id\s*=\s*"argumentaire"/,
    );
    expect(regeneration).toBeGreaterThan(-1);
    expect(regeneration).toBeLessThan(lecture);
    expect(bloc(cloudfront, 'resource "aws_cloudfront_cache_policy" "argumentaire"')).toContain(
      'query_string_behavior = "none"',
    );
    expect(
      bloc(cloudfront, 'resource "aws_cloudfront_origin_request_policy" "argumentaire"'),
    ).toContain('query_string_behavior = "none"');
  });

  it('ajoute la réponse d’erreur 503 sans mise en cache', () => {
    const erreur = bloc(lire('cloudfront.tf'), 'custom_error_response');

    expect(erreur).toContain('error_code = 503');
    expect(erreur).toContain('error_caching_min_ttl = 0');
  });
});
