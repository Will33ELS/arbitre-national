# Second fournisseur AWS de u3-argumentaire : la fonction, la table et l'API de l'argumentaire
# sont en eu-west-1 (Bedrock et son profil d'inférence UE), le reste de l'application reste dans
# la région de `var.region` (infrastructure-specification).
provider "aws" {
  alias  = "ouest"
  region = var.region_argumentaire

  default_tags {
    tags = {
      Projet = var.nom_projet
    }
  }
}
