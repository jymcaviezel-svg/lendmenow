# AWS Deployment Guide for Loan Application

This guide will help you deploy your loan application to AWS with email functionality.

## Prerequisites

1. **AWS Account** with appropriate permissions
2. **AWS CLI** installed and configured
3. **Node.js** and **npm** installed
4. **AWS CDK** installed globally (`npm install -g aws-cdk`)

## Step 1: Configure AWS

### 1.1 Set up AWS CLI
```bash
aws configure
```
Enter your AWS access key, secret key, default region (us-east-1), and output format.

### 1.2 Verify SES Setup
1. Go to AWS SES Console
2. Verify your email address (`jymcaviezel@gmail.com`)
3. Request production access if needed
4. Create SMTP credentials:
   - Go to SES → SMTP Settings → Create SMTP Credentials
   - Save the username and password

## Step 2: Deploy Infrastructure

### 2.1 Install Dependencies
```bash
npm install
```

### 2.2 Bootstrap CDK (First Time Only)
```bash
cdk bootstrap
```

### 2.3 Deploy the Infrastructure
```bash
cdk deploy
```

This will create:
- S3 bucket for static website hosting
- CloudFront distribution for CDN
- Lambda functions for API endpoints
- API Gateway for HTTP access
- SES email identity

## Step 3: Configure Environment Variables

### 3.1 Update Lambda Environment Variables
After deployment, go to AWS Lambda Console and update environment variables for each function:

**ContactFunction and SubmitFunction:**
- `EMAIL_FROM`: Your verified SES email
- `EMAIL_TO`: Your email address
- `SMTP_USER`: SES SMTP username
- `SMTP_PASS`: SES SMTP password

## Step 4: Update Frontend Configuration

### 4.1 Get API Gateway URL
From the CDK output, copy the `ApiEndpoint` URL.

### 4.2 Update App.tsx
Replace the placeholder in `src/App.tsx`:
```typescript
const apiBase =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? '/api'
    : 'https://your-api-gateway-url.amazonaws.com/prod'; // Replace with actual URL
```

## Step 5: Deploy Frontend

### 5.1 Build the Application
```bash
npm run build
```

### 5.2 Upload to S3
From the CDK output, get the S3 bucket name and upload the `dist` folder:
```bash
aws s3 sync dist/ s3://your-bucket-name --delete
```

## Step 6: Test the Application

1. Visit the CloudFront URL from CDK output
2. Test the contact form
3. Test the loan application form
4. Check your email for submissions

## Architecture Overview

```
User → CloudFront → S3 (Static Files)
User → API Gateway → Lambda Functions → SES (Email)
```

## Troubleshooting

### Email Not Sending
- Check SES verification status
- Verify SMTP credentials
- Check Lambda function logs

### API Not Working
- Verify API Gateway URL in frontend
- Check Lambda function logs
- Ensure CORS is configured

### Website Not Loading
- Check S3 bucket permissions
- Verify CloudFront distribution status
- Clear browser cache

## Cost Estimation

- **S3**: ~$0.023/GB/month
- **CloudFront**: ~$0.085/GB transferred
- **Lambda**: ~$0.20 per 1M requests
- **API Gateway**: ~$3.50 per million requests
- **SES**: Free for first 62,000 emails/month

## Security Notes

- Lambda functions have minimal IAM permissions
- SES email identity is verified
- S3 bucket has public read access for static hosting
- Consider adding authentication for production use