terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    # Sert uniquement à zipper le code des Lambdas ; ce n'est pas un service AWS.
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.4"
    }
  }
}

# Certificats ACM des distributions CloudFront : uniquement en us-east-1.
provider "aws" {
  alias  = "virginie"
  region = "us-east-1"

  default_tags {
    tags = {
      Projet = var.nom_projet
    }
  }
}

provider "aws" {
  region = var.region

  default_tags {
    tags = {
      Projet = var.nom_projet
    }
  }
}
