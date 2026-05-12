#!/bin/bash

# Build the React app
echo "🔨 Building React application..."
npm run build

# Get the S3 bucket name from CDK outputs
BUCKET_NAME=$(cdk list | grep LoanAppStack | xargs cdk describe | grep LoanAppWebsiteBucket | awk '{print $2}' | tr -d '"')

if [ -z "$BUCKET_NAME" ]; then
    echo "❌ Could not find S3 bucket name. Make sure CDK is deployed."
    exit 1
fi

echo "📤 Uploading to S3 bucket: $BUCKET_NAME"
aws s3 sync dist/ s3://$BUCKET_NAME --delete

echo "✅ Upload complete!"
echo "🌐 Your website is now live at: https://$(aws cloudfront list-distributions | jq -r '.DistributionList.Items[] | select(.Comment == "LoanAppDistribution") | .DomainName')"