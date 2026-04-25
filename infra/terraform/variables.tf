variable "aws_region" {
  description = "AWS Region"
  type        = string
  default    = "eu-north-1"
}

variable "project_name" {
  description = "Project name for tagging"
  type        = string
  default    = "crisis-response"
}

variable "environment" {
  description = "Environment (prod/staging)"
  type        = string
  default    = "prod"
}

variable "db_password" {
  description = "Database password"
  type        = string
  sensitive  = true
}