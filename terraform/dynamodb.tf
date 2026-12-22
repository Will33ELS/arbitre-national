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

  server_side_encryption {
    enabled = true
  }
}
