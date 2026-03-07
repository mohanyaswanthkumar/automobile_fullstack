variable "env"               { type = string }
variable "vpc_id"            { type = string }
variable "public_subnet_ids" { type = list(string) }
variable "sg_alb_id"         { type = string }
variable "api_gateway_ip"    { type = string }
