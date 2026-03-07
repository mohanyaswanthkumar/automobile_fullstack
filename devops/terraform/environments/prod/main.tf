terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws    = { source = "hashicorp/aws", version = "~> 5.0" }
    random = { source = "hashicorp/random", version = "~> 3.0" }
  }
  # Remote state — run bootstrap-terraform-state.sh once before terraform init
  backend "s3" {
    bucket = "autovault-terraform-state"
    key    = "prod/terraform.tfstate"
    region = "ap-south-1"
  }
}

provider "aws" { region = var.aws_region }

module "security_groups" {
  source = "../../modules/security-groups"
  env    = var.env
  vpc_id = var.vpc_id
}

module "ec2" {
  source          = "../../modules/ec2"
  env             = var.env
  ami_id          = var.ami_id
  key_name        = var.key_name
  subnet_id       = var.public_subnet_id
  instance_type   = var.instance_type
  sg_microservice = module.security_groups.sg_microservice_id
  sg_monitoring   = module.security_groups.sg_monitoring_id
}

module "rds" {
  source      = "../../modules/rds"
  env         = var.env
  subnet_ids  = var.private_subnet_ids
  sg_rds_id   = module.security_groups.sg_rds_id
  db_password = var.db_password
}

module "s3" {
  source = "../../modules/s3"
  env    = var.env
}

module "alb" {
  source            = "../../modules/alb"
  env               = var.env
  vpc_id            = var.vpc_id
  public_subnet_ids = var.public_subnet_ids
  sg_alb_id         = module.security_groups.sg_alb_id
  api_gateway_ip    = module.ec2.api_gateway_private_ip
}
