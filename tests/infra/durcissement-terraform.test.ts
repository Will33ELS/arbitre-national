import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Contrôles statiques des fichiers Terraform de u4-durcissement : aucune connexion à AWS.
const racine = process.cwd();
const dossier = join(racine, 'terraform');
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

describe('Terraform du durcissement', () => {
  it('limite POST /api/votes par les variables de débit et de pointe sur l’étape de l’API de vote (NFR3.1)', () => {
    const etape = bloc(lire('apigw.tf'), 'resource "aws_apigatewayv2_stage" "prod"');
    const reglage = bloc(etape, 'route_settings');

    expect(reglage).toContain('route_key = "POST /api/votes"');
    expect(reglage).toContain('throttling_rate_limit = var.limite_votes_debit');
    expect(reglage).toContain('throttling_burst_limit = var.limite_votes_pointe');
    // la clé de la limite est exactement celle de la route
    expect(lire('apigw.tf')).toMatch(
      /resource "aws_apigatewayv2_route" "vote" \{[^}]*route_key = "POST \/api\/votes"/s,
    );
  });

  it('déclare les variables de limite à 5 et 10, validées strictement positives (NFR3.1)', () => {
    const variables = lire('variables.tf');
    const debit = bloc(variables, 'variable "limite_votes_debit"');
    const pointe = bloc(variables, 'variable "limite_votes_pointe"');

    expect(debit).toContain('type = number');
    expect(debit).toMatch(/default\s*=\s*5\b/);
    expect(debit).toMatch(/validation \{\s*condition = var\.limite_votes_debit > 0/);
    expect(pointe).toContain('type = number');
    expect(pointe).toMatch(/default\s*=\s*10\b/);
    expect(pointe).toMatch(/validation \{\s*condition = var\.limite_votes_pointe > 0/);
  });

  it('laisse la route d’administration de l’argumentaire limitée à 1 par seconde (NFR3.1)', () => {
    const etape = bloc(lire('argumentaire.tf'), 'resource "aws_apigatewayv2_stage" "argumentaire"');
    const reglage = bloc(etape, 'route_settings');

    expect(reglage).toContain('route_key = "POST /api/argumentaire/regeneration"');
    expect(reglage).toContain('throttling_rate_limit = 1');
    expect(reglage).toContain('throttling_burst_limit = 1');
    // la route de vote n'est limitée que dans l'étape de l'API de vote
    expect(etape).not.toContain('POST /api/votes');
  });

  it('n’utilise aucune réponse de passerelle personnalisée, absente des API HTTP (NFR3.3)', () => {
    for (const fichier of readdirSync(dossier).filter((nom) => nom.endsWith('.tf'))) {
      expect(lire(fichier), fichier).not.toContain('aws_api_gateway_gateway_response');
    }
    expect(lire('apigw.tf')).toContain('protocol_type = "HTTP"');
    expect(lire('argumentaire.tf')).toContain('protocol_type = "HTTP"');
  });

  it('conserve les journaux 14 jours via retention_journaux_jours, sans IP ni agent utilisateur (NFR4.3)', () => {
    const apigw = lire('apigw.tf');
    const journaux = bloc(apigw, 'resource "aws_cloudwatch_log_group" "acces_api"');
    const format = bloc(
      bloc(apigw, 'resource "aws_apigatewayv2_stage" "prod"'),
      'access_log_settings',
    );

    expect(journaux).toContain('retention_in_days = var.retention_journaux_jours');
    expect(lire('variables.tf')).toMatch(
      /variable "retention_journaux_jours"[^}]*default\s*=\s*14/s,
    );
    for (const fichier of ['apigw.tf', 'argumentaire.tf']) {
      const formatAcces = bloc(lire(fichier), 'access_log_settings');
      expect(formatAcces, fichier).not.toMatch(/sourceIp|userAgent|identity|xForwardedFor/i);
    }
    expect(format).toContain('$context.requestId');
    expect(format).toContain('$context.routeKey');
  });

  it('ne laisse dans le dépôt ni état Terraform ni fichier de variables, et les ignore (NFR3.3, NFR5.2)', () => {
    const fichiersInterdits: string[] = [];
    const parcourir = (chemin: string) => {
      for (const entree of readdirSync(chemin, { withFileTypes: true })) {
        if (entree.name === 'node_modules' || entree.name === '.git') continue;
        const complet = join(chemin, entree.name);
        if (entree.isDirectory()) {
          if (entree.name === '.terraform') continue; // fournisseurs téléchargés par `terraform init`
          parcourir(complet);
        } else if (/\.tfstate(\.backup)?$/.test(entree.name) || entree.name.endsWith('.tfvars')) {
          fichiersInterdits.push(complet);
        }
      }
    };
    parcourir(racine);

    expect(fichiersInterdits).toEqual([]);
    expect(existsSync(join(dossier, 'terraform.tfvars'))).toBe(false);
    const ignore = readFileSync(join(racine, '.gitignore'), 'utf8').split('\n');
    expect(ignore).toContain('*.tfstate*');
    expect(ignore).toContain('*.tfvars');
  });
});
