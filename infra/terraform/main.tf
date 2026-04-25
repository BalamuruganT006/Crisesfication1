# Rapid Crisis Response System - AWS Deployment Terraform
# Region: eu-north-1 (Stockholm)

terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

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

locals {
  name_prefix = "${var.project_name}-${var.environment}"
  tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

# ECR Repositories
resource "aws_ecr_repository" "api" {
  name = "${local.name_prefix}-api"
  tags = local.tags
}

resource "aws_ecr_repository" "ml" {
  name = "${local.name_prefix}-ml"
  tags = local.tags
}

# ECS Cluster
resource "aws_ecs_cluster" "main" {
  name = local.name_prefix
  tags = local.tags

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

# RDS PostgreSQL with PostGIS
resource "aws_db_subnet_group" "main" {
  name       = local.name_prefix
  subnet_ids = aws_subnet.database.*.id
  tags       = local.tags
}

resource "aws_security_group" "rds" {
  name        = "${local.name_prefix}-rds"
  description = "RDS PostgreSQL security group"
  vpc_id     = aws_vpc.main.id
  tags       = local.tags

  ingress {
    from_port   = 5432
    to_port    = 5432
    protocol  = "tcp"
    cidr_blocks = [aws_vpc.main.cidr_block]
  }
}

resource "aws_db_instance" "postgres" {
  identifier     = local.name_prefix
  engine         = "postgres"
  engine_version = "15.4"
  instance_class = "db.t3.micro"
  allocated_storage = 20

  db_name  = "crisis_response"
  username = "crisis_admin"
  password = var.db_password

  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.rds.id]

  backup_retention_period = 7
  skip_final_snapshot   = true

  tags = local.tags
}

# ElastiCache Redis
resource "aws_elasticache_subnet_group" "main" {
  name       = local.name_prefix
  subnet_ids = aws_subnet.database.*.id
}

resource "aws_security_group" "redis" {
  name        = "${local.name_prefix}-redis"
  description = "Redis security group"
  vpc_id     = aws_vpc.main.id
  tags       = local.tags

  ingress {
    from_port   = 6379
    to_port    = 6379
    protocol  = "tcp"
    cidr_blocks = [aws_vpc.main.cidr_block]
  }
}

resource "aws_elasticache_replication_group" "main" {
  replication_group_id = local.name_prefix
  engine           = "redis"
  node_type        = "cache.t3.micro"
  num_node_groups  = 1

  port                 = 6379
  parameter_group_name = "default.redis7"
  subnet_group_name   = aws_elasticache_subnet_group.main.name
  security_group_ids = [aws_security_group.redis.id]

  automatic_failover_enabled = false
  multi_az_enabled      = false

  at_rest_encryption_enabled = true
  transit_encryption_enabled = true

  tags = local.tags
}

# VPC and Networking
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_supports  = true
  tags                = local.tags
}

resource "aws_subnet" "public" {
  count             = 2
  vpc_id           = aws_vpc.main.id
  cidr_block       = "10.0.${count.index + 1}.0/24"
  availability_zone = data.aws_availability_zones.available.names[count.index]
  tags            = local.tags
}

resource "aws_subnet" "database" {
  count             = 2
  vpc_id           = aws_vpc.main.id
  cidr_block       = "10.0.${count.index + 10}.0/24"
  availability_zone = data.aws_availability_zones.available.names[count.index]
  tags            = local.tags
}

# ECS Task Definitions
resource "aws_ecs_task_definition" "api" {
  family                   = "${local.name_prefix}-api"
  network_mode            = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                    = "256"
  memory                 = "512"

  container_definitions = jsonencode([
    {
      name  = "api"
      image = "${aws_ecr_repository.api.repository_url}:latest"
      portMappings = [
        {
          containerPort = 8000
          protocol    = "tcp"
        }
      ]
      environment = [
        { name = "DATABASE_URL", value = "postgresql://${aws_db_instance.postgres.endpoint}/crisis_response" },
        { name = "REDIS_URL", value = "redis://${aws_elasticache_replication_group.main.primary_endpoint_address}" }
      ]
      essential = true
    }
  ])
}

resource "aws_ecs_task_definition" "ml" {
  family                   = "${local.name_prefix}-ml"
  network_mode            = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                    = "256"
  memory                 = "512"

  container_definitions = jsonencode([
    {
      name  = "ml"
      image = "${aws_ecr_repository.ml.repository_url}:latest"
      portMappings = [
        {
          containerPort = 8001
          protocol    = "tcp"
        }
      ]
      environment = [
        { name = "REDIS_URL", value = "redis://${aws_elasticache_replication_group.main.primary_endpoint_address}" }
      ]
      essential = true
    }
  ])
}

# ECS Services
resource "aws_ecs_service" "api" {
  name            = "${local.name_prefix}-api"
  cluster        = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.api.arn
  desired_count  = 2
  launch_type    = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.public.*.id
    security_groups = [aws_security_group.ecs.id]
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.api.arn
    container_name = "api"
    container_port = 8000
  }

  depends_on = [aws_lb_listener.http]
}

resource "aws_ecs_service" "ml" {
  name            = "${local.name_prefix}-ml"
  cluster        = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.ml.arn
  desired_count  = 1
  launch_type    = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.public.*.id
    security_groups = [aws_security_group.ecs.id]
  }
}

# Application Load Balancer
resource "aws_security_group" "ecs" {
  name        = "${local.name_prefix}-ecs"
  description = "ECS security group"
  vpc_id     = aws_vpc.main.id
  tags       = local.tags

  ingress {
    from_port   = 80
    to_port    = 80
    protocol  = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 443
    to_port    = 443
    protocol  = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port    = 0
    protocol  = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_lb" "main" {
  name               = local.name_prefix
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.ecs.id]
  subnets           = aws_subnet.public.*.id
  tags              = local.tags
}

resource "aws_lb_target_group" "api" {
  name     = "${local.name_prefix}-api"
  port     = 80
  protocol = "HTTP"
  vpc_id   = aws_vpc.main.id

  health_check {
    enabled             = true
    healthy_threshold   = 2
    interval            = 30
    matcher             = "200"
    path                = "/health"
    timeout             = 5
    unhealthy_threshold = 2
  }
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.main.arn
  port             = "80"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}

# Variables
variable "db_password" {
  description = "Database password"
  type        = string
  sensitive  = true
}

# Outputs
output "api_url" {
  description = "API URL"
  value       = aws_lb.main.dns_name
}

output "database_endpoint" {
  description = "Database endpoint"
  value       = aws_db_instance.postgres.endpoint
}

output "redis_endpoint" {
  description = "Redis endpoint"
  value       = aws_elasticache_replication_group.main.primary_endpoint_address
}

output "ecr_api_url" {
  description = "API ECR Repository URL"
  value       = aws_ecr_repository.api.repository_url
}

output "ecr_ml_url" {
  description = "ML ECR Repository URL"
  value       = aws_ecr_repository.ml.repository_url
}

# Data
data "aws_availability_zones" "available" {
  state = "available"
}