output "users_endpoint"            { value = aws_db_instance.autovault["users"].endpoint }
output "vehicles_endpoint"         { value = aws_db_instance.autovault["vehicles"].endpoint }
output "cart_endpoint"             { value = aws_db_instance.autovault["cart"].endpoint }
output "orders_endpoint"           { value = aws_db_instance.autovault["orders"].endpoint }
output "service_requests_endpoint" { value = aws_db_instance.autovault["service_requests"].endpoint }

output "all_endpoints" {
  value = {
    users            = aws_db_instance.autovault["users"].endpoint
    vehicles         = aws_db_instance.autovault["vehicles"].endpoint
    cart             = aws_db_instance.autovault["cart"].endpoint
    orders           = aws_db_instance.autovault["orders"].endpoint
    service_requests = aws_db_instance.autovault["service_requests"].endpoint
  }
}
