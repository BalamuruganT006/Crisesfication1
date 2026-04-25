# AWS Infrastructure Configuration for Crisis Response System
# This file describes the AWS resources needed for the system

/terraform/
├── main.tf                 # Main Terraform config
├── variables.tf            # Variables
├── ecs.tf                 # ECS cluster and services
├── rds.tf                 # PostgreSQL with PostGIS
├── elasticache.tf         # Redis cluster
├── ecr.tf                # Container registry
├── alb.tf                # Application Load Balancer
├── route53.tf            # DNS configuration
├── cloudwatch.tf         # Monitoring and logging
└── outputs.tf             # Output values

# Quick Start Commands (when credentials available):
# 
# 1. Initialize Terraform
#   cd terraform
#   terraform init
#
# 2. Plan deployment
#   terraform plan -var-file="prod.tfvars"
#
# 3. Apply (creates all resources)
#   terraform apply -var-file="prod.tfvars"
#
# Estimated Monthly Costs (3-region redundancy):
# - ECS Fargate: $1,500-3,000
# - RDS Aurora PostgreSQL: $2,000-5,000
# - ElastiCache Redis: $500-1,500
# - ALB: $200-500
# - Data transfer: $500-2,000
# Total: ~$4,700-12,000/month