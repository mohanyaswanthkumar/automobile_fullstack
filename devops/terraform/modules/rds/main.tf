# 5 RDS MySQL instances — one per microservice DB
resource "aws_db_subnet_group" "autovault" {
  name       = "${var.env}-autovault-db-subnet-group"
  subnet_ids = var.subnet_ids
  tags       = { Name = "${var.env}-autovault-db-subnet-group", Env = var.env }
}

locals {
  databases = {
    # key matches the spring.datasource db name in your application.properties
    users            = "automobile_users"
    vehicles         = "automobile_vehicles"
    cart             = "automobile_cart"
    orders           = "automobile_orders"
    service_requests = "automobile_service_requests"
  }
}

resource "aws_db_instance" "autovault" {
  for_each = local.databases

  identifier        = "${var.env}-autovault-${replace(each.key, "_", "-")}"
  engine            = "mysql"
  engine_version    = "8.0"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  storage_type      = "gp2"

  db_name  = each.value
  username = "admin"
  password = var.db_password

  db_subnet_group_name   = aws_db_subnet_group.autovault.name
  vpc_security_group_ids = [var.sg_rds_id]

  backup_retention_period = 7
  backup_window           = "02:00-03:00"
  maintenance_window      = "sun:04:00-sun:05:00"

  deletion_protection  = false
  skip_final_snapshot  = true
  multi_az             = false
  publicly_accessible  = false

  tags = { Name = "${var.env}-autovault-${each.key}", Env = var.env, ManagedBy = "Terraform" }
}
