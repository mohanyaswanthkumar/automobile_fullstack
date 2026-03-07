variable "aws_region"          { type = string; default = "ap-south-1" }
variable "env"                  { type = string; default = "prod" }
variable "vpc_id"               { type = string }
variable "public_subnet_id"     { type = string }
variable "public_subnet_ids"    { type = list(string) }
variable "private_subnet_ids"   { type = list(string) }
variable "ami_id"               { type = string; default = "ami-0f58b397bc5c1f2e8" } # Ubuntu 22.04 Mumbai
variable "key_name"             { type = string }
variable "instance_type"        { type = string; default = "t3.small" }
variable "db_password"          { type = string; sensitive = true }
