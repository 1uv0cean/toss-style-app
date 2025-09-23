#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { ArgoStack } from '../lib/argo-stack';

const app = new cdk.App();
new ArgoStack(app, 'ArgoStackV2', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION
  },
});