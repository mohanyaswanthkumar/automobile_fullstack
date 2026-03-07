# AutoVault — Deployment Guide

## Your Repo Structure After Adding devops/

```
automobile_fullstack/          ← GitHub root
├── .idea/
├── Automobile-Backend/        ← YOUR existing backend
│   ├── service-registry/
│   ├── api-gateway/
│   ├── user-service/
│   ├── vehicle-service/
│   ├── cart-service/
│   ├── order-service/
│   └── service-request-service/
├── autovault/                 ← YOUR existing React frontend
│   ├── src/
│   ├── public/
│   └── package.json
└── devops/                    ← ADD THIS ENTIRE FOLDER ✅
    ├── .gitignore
    ├── terraform/
    │   ├── environments/prod/
    │   │   ├── main.tf
    │   │   ├── variables.tf
    │   │   ├── outputs.tf
    │   │   └── terraform.tfvars.example
    │   └── modules/
    │       ├── security-groups/
    │       ├── ec2/
    │       ├── rds/
    │       ├── s3/
    │       └── alb/
    ├── ansible/
    │   ├── ansible.cfg
    │   ├── inventory/hosts.yml
    │   ├── playbooks/
    │   │   ├── deploy-all.yml
    │   │   ├── deploy-microservices.yml
    │   │   └── deploy-monitoring.yml
    │   ├── roles/
    │   │   ├── java/
    │   │   ├── microservices/
    │   │   ├── prometheus/
    │   │   └── grafana/
    │   └── vars/
    │       └── secrets.yml.example   ← copy to secrets.yml, fill, NEVER commit
    ├── jenkins/
    │   └── pipelines/Jenkinsfile
    └── scripts/
        ├── bootstrap-terraform-state.sh
        └── generate-ansible-vars.py
```

---

## Prerequisites — Install on your laptop/Jenkins machine

```bash
# Terraform
wget https://releases.hashicorp.com/terraform/1.7.0/terraform_1.7.0_linux_amd64.zip
unzip terraform_1.7.0_linux_amd64.zip && sudo mv terraform /usr/local/bin/

# Ansible
pip3 install ansible pyyaml

# AWS CLI v2
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o awscliv2.zip
unzip awscliv2.zip && sudo ./aws/install
```

---

## Step-by-Step Deployment

### 1. AWS setup
```bash
aws configure
# Access Key ID:     (from IAM user)
# Secret Access Key: (from IAM user)
# Default region:    ap-south-1
# Output format:     json

# Verify
aws sts get-caller-identity
```

### 2. Create EC2 Key Pair
```bash
aws ec2 create-key-pair \
    --key-name autovault-key \
    --region ap-south-1 \
    --query 'KeyMaterial' \
    --output text > ~/.ssh/autovault-key.pem
chmod 600 ~/.ssh/autovault-key.pem
```

### 3. Get your VPC and Subnet IDs
```bash
# Default VPC
aws ec2 describe-vpcs --filters Name=isDefault,Values=true \
    --query 'Vpcs[0].VpcId' --output text

# Subnets in that VPC (pick 2 from different AZs)
aws ec2 describe-subnets --filters Name=vpcId,Values=YOUR_VPC_ID \
    --query 'Subnets[*].[SubnetId,AvailabilityZone]' --output table
```

### 4. Create Terraform state bucket (one-time)
```bash
cd devops/scripts
bash bootstrap-terraform-state.sh
```

### 5. Configure Terraform variables
```bash
cd devops/terraform/environments/prod
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars — fill vpc_id, subnet IDs, key_name, db_password
```

### 6. Provision infrastructure with Terraform
```bash
cd devops/terraform/environments/prod
terraform init
terraform plan     # review what will be created
terraform apply    # type 'yes' — takes ~10 minutes
```

After apply, note all the printed IPs and endpoints.

### 7. Configure Ansible secrets
```bash
cd devops/ansible/vars
cp secrets.yml.example secrets.yml
# Fill in all IPs from Terraform output + passwords
```

### 8. Update frontend API URL
In `autovault/src/api/axios.js` (or wherever you set baseURL):
```js
baseURL: process.env.REACT_APP_API_BASE_URL || 'http://YOUR_ALB_DNS_HERE'
```

### 9. Deploy backend via Ansible
```bash
cd devops/ansible
ansible-playbook playbooks/deploy-all.yml -e @vars/secrets.yml
```

### 10. Build and deploy frontend
```bash
# Build
cd autovault
REACT_APP_API_BASE_URL=http://YOUR_ALB_DNS npm run build

# Get bucket name
BUCKET=$(cd ../devops/terraform/environments/prod && terraform output -raw frontend_bucket_name)
CF_ID=$(cd ../devops/terraform/environments/prod && terraform output -raw cloudfront_id)

# Deploy to S3
aws s3 sync build/ s3://$BUCKET --delete \
    --cache-control "max-age=31536000" --exclude "index.html"
aws s3 cp build/index.html s3://$BUCKET/index.html \
    --cache-control "no-cache,no-store,must-revalidate"

# Invalidate CloudFront
aws cloudfront create-invalidation --distribution-id $CF_ID --paths "/*"
```

---

## After Deployment — Access URLs

| Service     | URL                                         |
|-------------|---------------------------------------------|
| Frontend    | `terraform output cloudfront_url`           |
| API Backend | `http://ALB_DNS` (from terraform output)    |
| Eureka      | `http://SERVICE_REGISTRY_IP:8761`           |
| Prometheus  | `http://PROMETHEUS_IP:9090`                 |
| Grafana     | `http://GRAFANA_IP:3000` (admin/password)   |

---

## Jenkins CI/CD Setup

1. Install Jenkins (on EC2 or locally)
2. Install plugins: **Git, Pipeline, AWS Steps, SSH Agent, Credentials Binding**
3. Add Jenkins Credentials:

| Credential ID              | Type           | Value |
|----------------------------|----------------|-------|
| `github-credentials`       | Username+token | GitHub PAT |
| `aws-credentials`          | AWS credentials| Access key + secret |
| `autovault-ec2-ssh-key`    | SSH private key| ~/.ssh/autovault-key.pem |
| `ansible-secrets-yml`      | Secret file    | devops/ansible/vars/secrets.yml |
| `terraform-tfvars`         | Secret file    | devops/terraform/.../terraform.tfvars |
| `autovault-s3-bucket`      | Secret text    | bucket name from terraform output |
| `autovault-cloudfront-id`  | Secret text    | cloudfront ID from terraform output |

4. New Item → Pipeline → point SCM to your repo, script path: `devops/jenkins/pipelines/Jenkinsfile`
5. GitHub webhook: `http://JENKINS_IP:8080/github-webhook/` → triggers on push to main

---

## Estimated AWS Cost (ap-south-1 / Mumbai)

| Resource           | Count | ~Monthly |
|--------------------|-------|----------|
| EC2 t3.small × 9   | 9     | $135     |
| RDS db.t3.micro × 5| 5     | $75      |
| ALB                | 1     | $20      |
| Elastic IPs        | 9     | $32      |
| S3 + CloudFront    | -     | $5       |
| **Total**          |       | **~$267**|

> **Save money**: Stop EC2s when not in use. Use `t3.micro` for dev.
> RDS db.t3.micro is free-tier eligible for the first year.
