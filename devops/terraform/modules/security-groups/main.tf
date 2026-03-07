resource "aws_security_group" "alb" {
  name        = "${var.env}-autovault-alb-sg"
  description = "ALB - allow HTTP/HTTPS from internet"
  vpc_id      = var.vpc_id

  ingress { from_port = 80;  to_port = 80;  protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"] }
  ingress { from_port = 443; to_port = 443; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"] }
  egress  { from_port = 0;   to_port = 0;   protocol = "-1";  cidr_blocks = ["0.0.0.0/0"] }
  tags = { Name = "${var.env}-alb-sg", Env = var.env }
}

resource "aws_security_group" "microservice" {
  name        = "${var.env}-autovault-microservice-sg"
  description = "EC2 microservice instances"
  vpc_id      = var.vpc_id

  ingress { from_port = 22;   to_port = 22;   protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"]; description = "SSH" }
  ingress { from_port = 8080; to_port = 8090; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"]; description = "Spring Boot ports" }
  ingress { from_port = 8761; to_port = 8761; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"]; description = "Eureka" }
  egress  { from_port = 0;    to_port = 0;    protocol = "-1";  cidr_blocks = ["0.0.0.0/0"] }
  tags = { Name = "${var.env}-microservice-sg", Env = var.env }
}

resource "aws_security_group" "monitoring" {
  name        = "${var.env}-autovault-monitoring-sg"
  description = "Prometheus + Grafana"
  vpc_id      = var.vpc_id

  ingress { from_port = 22;   to_port = 22;   protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"] }
  ingress { from_port = 9090; to_port = 9090; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"]; description = "Prometheus" }
  ingress { from_port = 3000; to_port = 3000; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"]; description = "Grafana" }
  egress  { from_port = 0;    to_port = 0;    protocol = "-1";  cidr_blocks = ["0.0.0.0/0"] }
  tags = { Name = "${var.env}-monitoring-sg", Env = var.env }
}

resource "aws_security_group" "rds" {
  name        = "${var.env}-autovault-rds-sg"
  description = "MySQL - allow from microservices only"
  vpc_id      = var.vpc_id

  ingress {
    from_port       = 3306
    to_port         = 3306
    protocol        = "tcp"
    security_groups = [aws_security_group.microservice.id]
    description     = "MySQL from microservices"
  }
  egress { from_port = 0; to_port = 0; protocol = "-1"; cidr_blocks = ["0.0.0.0/0"] }
  tags = { Name = "${var.env}-rds-sg", Env = var.env }
}
