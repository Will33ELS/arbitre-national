# Compteurs de votes : une ligne par département, sans donnée personnelle.
resource "aws_dynamodb_table" "resultats" {
  name         = "${var.nom_projet}-resultats"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "codeDepartement"

  attribute {
    name = "codeDepartement"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  # Chiffrement au repos par la clé détenue par AWS (par défaut) : pas de clé KMS gérée à créer ni à autoriser.
}
