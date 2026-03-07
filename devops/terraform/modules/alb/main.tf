# ALB in front of API Gateway EC2
resource "aws_lb" "autovault" {
  name               = "${var.env}-autovault-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [var.sg_alb_id]
  subnets            = var.public_subnet_ids
  tags               = { Name = "${var.env}-autovault-alb", Env = var.env, ManagedBy = "Terraform" }
}

resource "aws_lb_target_group" "api_gateway" {
  name        = "${var.env}-api-gateway-tg"
  port        = 8080
  protocol    = "HTTP"
  vpc_id      = var.vpc_id
  target_type = "ip"

  health_check {
    path                = "/actuator/health"
    protocol            = "HTTP"
    matcher             = "200"
    interval            = 30
    timeout             = 10
    healthy_threshold   = 2
    unhealthy_threshold = 3
  }
  tags = { Name = "${var.env}-api-gateway-tg", Env = var.env }
}

resource "aws_lb_target_group_attachment" "api_gateway" {
  target_group_arn = aws_lb_target_group.api_gateway.arn
  target_id        = var.api_gateway_ip
  port             = 8080
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.autovault.arn
  port              = 80
  protocol          = "HTTP"
  default_action { type = "forward"; target_group_arn = aws_lb_target_group.api_gateway.arn }
}
