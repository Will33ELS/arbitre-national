variable "region" {
  description = "Région AWS des ressources régionales (NFR5.2)."
  type        = string
  default     = "eu-west-3"
}

variable "nom_projet" {
  description = "Préfixe des noms de ressources."
  type        = string
  default     = "pain-choc-chocolatine"
}

variable "retention_journaux_jours" {
  description = "Durée de conservation des groupes de journaux CloudWatch (jours)."
  type        = number
  default     = 14
}

variable "nom_stage_api" {
  description = "Nom de l'étape API Gateway ; l'origine CloudFront de l'API porte le chemin /<nom>."
  type        = string
  default     = "prod"
}

variable "limite_votes_debit" {
  description = "Limite de débit de POST /api/votes (requêtes par seconde, globale, NFR3.1)."
  type        = number
  default     = 5

  validation {
    condition     = var.limite_votes_debit > 0
    error_message = "La limite de débit des votes doit être strictement positive."
  }
}

variable "limite_votes_pointe" {
  description = "Pointe autorisée de POST /api/votes (requêtes simultanées, NFR3.1)."
  type        = number
  default     = 10

  validation {
    condition     = var.limite_votes_pointe > 0
    error_message = "La pointe des votes doit être strictement positive."
  }
}

variable "region_argumentaire" {
  description = "Région AWS de la fonction, de la table et de l'API de l'argumentaire (Bedrock, profil d'inférence UE)."
  type        = string
  default     = "eu-west-1"
}

variable "cle_administration" {
  description = "Clé d'administration de la régénération de l'argumentaire (en-tête X-Cle-Administration). Fournie à l'exécution, jamais écrite dans le dépôt."
  type        = string
  sensitive   = true

  validation {
    condition     = length(var.cle_administration) >= 32
    error_message = "La clé d'administration doit compter au moins 32 caractères."
  }
}

variable "nom_domaine" {
  description = "Nom de domaine du site (production), par exemple arbitre-national.aws.william-aventin.fr. Vide : pas de domaine, URL CloudFront."
  type        = string
  default     = ""
}

variable "id_zone_route53" {
  description = "Identifiant de la zone hébergée Route 53 qui contient nom_domaine. Obligatoire avec nom_domaine."
  type        = string
  default     = ""

  validation {
    condition     = (var.nom_domaine == "") == (var.id_zone_route53 == "")
    error_message = "nom_domaine et id_zone_route53 vont ensemble : renseignez les deux, ou aucun."
  }
}

variable "modele_bedrock" {
  description = "Identifiant du modèle de base Bedrock (Claude Haiku) ; à confirmer avec scripts/verifier-bedrock.sh."
  type        = string
  default     = "anthropic.claude-haiku-4-5-20251001-v1:0"
}

variable "profil_inference_bedrock" {
  description = "Identifiant du profil d'inférence UE appelé par la fonction ; à confirmer avec scripts/verifier-bedrock.sh."
  type        = string
  default     = "eu.anthropic.claude-haiku-4-5-20251001-v1:0"
}
