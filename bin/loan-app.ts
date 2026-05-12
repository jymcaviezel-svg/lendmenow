#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { LoanAppStack } from '../lib/loan-app-stack';

const app = new cdk.App();
new LoanAppStack(app, 'LoanAppStack', {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },
});