output "sg_alb_id"          { value = aws_security_group.alb.id }
output "sg_microservice_id" { value = aws_security_group.microservice.id }
output "sg_monitoring_id"   { value = aws_security_group.monitoring.id }
output "sg_rds_id"          { value = aws_security_group.rds.id }
