terraform {
  required_version = ">= 1.6"
  required_providers {
    aws    = { source = "hashicorp/aws", version = "~> 6.0" }
    random = { source = "hashicorp/random", version = "~> 3.6" }
  }
  # Recommended once the AWS account exists: keep state in S3 so it isn't lost with one laptop.
  # backend "s3" {
  #   bucket       = "anzeyl-terraform-state-<account-id>"
  #   key          = "site/terraform.tfstate"
  #   region       = "ap-south-1"
  #   use_lockfile = true
  #   encrypt      = true
  # }
}

provider "aws" {
  region = var.region
  default_tags { tags = { Project = "anzeyl-site", ManagedBy = "terraform" } }
}

# CloudFront certificates must live in us-east-1.
provider "aws" {
  alias  = "use1"
  region = "us-east-1"
  default_tags { tags = { Project = "anzeyl-site", ManagedBy = "terraform" } }
}
