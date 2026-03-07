output "service_registry_public_ip" { value = aws_eip.microservice["service-registry"].public_ip }
output "api_gateway_public_ip"      { value = aws_eip.microservice["api-gateway"].public_ip }
output "api_gateway_private_ip"     { value = aws_instance.microservice["api-gateway"].private_ip }
output "user_service_public_ip"     { value = aws_eip.microservice["userservice"].public_ip }
output "vehicle_service_public_ip"  { value = aws_eip.microservice["vehicleservice"].public_ip }
output "cart_service_public_ip"     { value = aws_eip.microservice["cartservice"].public_ip }
output "order_service_public_ip"    { value = aws_eip.microservice["orderservice"].public_ip }
output "service_request_public_ip"  { value = aws_eip.microservice["servicerequest"].public_ip }
output "prometheus_public_ip"       { value = aws_eip.prometheus.public_ip }
output "grafana_public_ip"          { value = aws_eip.grafana.public_ip }

output "all_ips" {
  value = {
    service_registry = aws_eip.microservice["service-registry"].public_ip
    api_gateway      = aws_eip.microservice["api-gateway"].public_ip
    userservice      = aws_eip.microservice["userservice"].public_ip
    vehicleservice   = aws_eip.microservice["vehicleservice"].public_ip
    cartservice      = aws_eip.microservice["cartservice"].public_ip
    orderservice     = aws_eip.microservice["orderservice"].public_ip
    servicerequest   = aws_eip.microservice["servicerequest"].public_ip
    prometheus       = aws_eip.prometheus.public_ip
    grafana          = aws_eip.grafana.public_ip
  }
}
