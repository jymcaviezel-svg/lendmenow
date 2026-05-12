#!/bin/bash

echo "🚀 Deploying Loan Application to AWS"

# Install CDK dependencies
echo "📦 Installing CDK dependencies..."
npm install --package-lock-only --package-lock-file package-cdk.json

# Build the React app
echo "🔨 Building React application..."
npm run build

# Bootstrap CDK (first time only)
echo "⚡ Bootstrapping CDK..."
cdk bootstrap

# Deploy infrastructure
echo "🏗️  Deploying AWS infrastructure..."
cdk deploy --require-approval never

echo "✅ Deployment complete!"
echo ""
echo "📋 Next steps:"
echo "1. Update the API Gateway URL in src/App.tsx"
echo "2. Configure SES SMTP credentials in Lambda environment variables"
echo "3. Upload the built files to the S3 bucket"
echo "4. Verify email sending works"