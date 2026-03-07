#!/bin/bash
# Run this ONCE before the first terraform init/apply.
# Creates the S3 bucket used to store Terraform state remotely.
set -e
REGION="ap-south-1"
BUCKET="autovault-terraform-state"
echo "Creating S3 bucket: $BUCKET in $REGION ..."
aws s3api create-bucket \
    --bucket "$BUCKET" \
    --region "$REGION" \
    --create-bucket-configuration LocationConstraint="$REGION"
aws s3api put-bucket-versioning \
    --bucket "$BUCKET" \
    --versioning-configuration Status=Enabled
aws s3api put-public-access-block \
    --bucket "$BUCKET" \
    --public-access-block-configuration \
      BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
echo "Done. Now run:"
echo "  cd devops/terraform/environments/prod"
echo "  terraform init"
