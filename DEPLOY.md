# Rapid Crisis Response - AWS Deployment Outputs

## Credentials Status
- Access Key ID: AKIAR7RQ4U2BW7L3CA7O
- Region: eu-north-1
- Status: Configured

## Deployment Readiness
- Terraform config: Ready
- ECS templates: Ready
- ECR repositories: Pending creation

## To Deploy
1. Install AWS CLI + Terraform (if not done)
2. Run: cd infra/terraform && terraform init
3. Deploy: terraform apply -var="db_password=<secure-password>"

## Files Created
- infra/terraform/main.tf - Full AWS infrastructure
- infra/terraform/variables.tf - Variables
- infra/aws/credentials - AWS config for CLI
- backend/api/.env - API environment config

## Estimated AWS Costs (monthly, eu-north-1)
- ECS Fargate: $500-1,500
- RDS PostgreSQL: $200-500
- ElastiCache: $100-300
- ALB: $20-50
Total: ~$820-2,350/month