# ─── 9 EC2 Instances: 7 microservices + prometheus + grafana ───
locals {
  services = {
    "service-registry" = { port = 8761 }
    "api-gateway"      = { port = 8080 }
    "userservice"      = { port = 8081 }
    "vehicleservice"   = { port = 8082 }
    "cartservice"      = { port = 8083 }
    "orderservice"     = { port = 8084 }
    "servicerequest"   = { port = 8085 }
  }
}

resource "aws_instance" "microservice" {
  for_each                    = local.services
  ami                         = var.ami_id
  instance_type               = var.instance_type
  key_name                    = var.key_name
  subnet_id                   = var.subnet_id
  vpc_security_group_ids      = [var.sg_microservice]
  associate_public_ip_address = true

  root_block_device { volume_size = 20; volume_type = "gp3" }

  user_data = <<-USERDATA
    #!/bin/bash
    apt-get update -y
    apt-get install -y openjdk-17-jdk curl wget
    mkdir -p /opt/autovault/${each.key}
    mkdir -p /var/log/autovault/${each.key}
  USERDATA

  tags = { Name = "${var.env}-${each.key}", Service = each.key, Env = var.env, ManagedBy = "Terraform" }
}

resource "aws_instance" "prometheus" {
  ami                         = var.ami_id
  instance_type               = "t3.small"
  key_name                    = var.key_name
  subnet_id                   = var.subnet_id
  vpc_security_group_ids      = [var.sg_monitoring]
  associate_public_ip_address = true
  root_block_device { volume_size = 20; volume_type = "gp3" }
  tags = { Name = "${var.env}-prometheus", Env = var.env, ManagedBy = "Terraform" }
}

resource "aws_instance" "grafana" {
  ami                         = var.ami_id
  instance_type               = "t3.small"
  key_name                    = var.key_name
  subnet_id                   = var.subnet_id
  vpc_security_group_ids      = [var.sg_monitoring]
  associate_public_ip_address = true
  root_block_device { volume_size = 10; volume_type = "gp3" }
  tags = { Name = "${var.env}-grafana", Env = var.env, ManagedBy = "Terraform" }
}

# Elastic IPs — stable public IPs that survive reboots
resource "aws_eip" "microservice" {
  for_each = local.services
  instance = aws_instance.microservice[each.key].id
  domain   = "vpc"
  tags     = { Name = "${var.env}-eip-${each.key}" }
}

resource "aws_eip" "prometheus" {
  instance = aws_instance.prometheus.id
  domain   = "vpc"
  tags     = { Name = "${var.env}-eip-prometheus" }
}

resource "aws_eip" "grafana" {
  instance = aws_instance.grafana.id
  domain   = "vpc"
  tags     = { Name = "${var.env}-eip-grafana" }
}
