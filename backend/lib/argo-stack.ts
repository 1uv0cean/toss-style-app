import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import { Construct } from 'constructs';

export class ArgoStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // DynamoDB Tables
    const usersTable = new dynamodb.Table(this, 'UsersTable', {
      tableName: 'argo-users',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // Change to RETAIN for production
    });

    const questionsTable = new dynamodb.Table(this, 'QuestionsTable', {
      tableName: 'argo-questions',
      partitionKey: { name: 'questionId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.NUMBER },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for questions by status
    questionsTable.addGlobalSecondaryIndex({
      indexName: 'StatusIndex',
      partitionKey: { name: 'status', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.NUMBER },
    });

    // GSI for questions by category
    questionsTable.addGlobalSecondaryIndex({
      indexName: 'CategoryIndex',
      partitionKey: { name: 'category', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.NUMBER },
    });

    const votesTable = new dynamodb.Table(this, 'VotesTable', {
      tableName: 'argo-votes',
      partitionKey: { name: 'questionId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for votes by user
    votesTable.addGlobalSecondaryIndex({
      indexName: 'UserVotesIndex',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.NUMBER },
    });

    const transactionsTable = new dynamodb.Table(this, 'TransactionsTable', {
      tableName: 'argo-transactions',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'transactionId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const questionResultsTable = new dynamodb.Table(this, 'QuestionResultsTable', {
      tableName: 'argo-question-results',
      partitionKey: { name: 'questionId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const connectionsTable = new dynamodb.Table(this, 'ConnectionsTable', {
      tableName: 'argo-connections',
      partitionKey: { name: 'connectionId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: 'ttl',
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // S3 Bucket for images
    const imagesBucket = new s3.Bucket(this, 'ImagesBucket', {
      bucketName: `argo-images-${this.account}-${this.region}`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      cors: [
        {
          allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.PUT, s3.HttpMethods.POST],
          allowedOrigins: ['*'],
          allowedHeaders: ['*'],
        },
      ],
    });

    // CloudFront distribution for images
    const imageDistribution = new cloudfront.Distribution(this, 'ImageDistribution', {
      defaultBehavior: {
        origin: new origins.S3Origin(imagesBucket),
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      },
    });

    // Cognito User Pool
    const userPool = new cognito.UserPool(this, 'UserPool', {
      userPoolName: 'argo-users',
      selfSignUpEnabled: true,
      signInAliases: {
        email: true,
      },
      autoVerify: {
        email: true,
      },
      passwordPolicy: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
      },
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const userPoolClient = new cognito.UserPoolClient(this, 'UserPoolClient', {
      userPool,
      authFlows: {
        adminUserPassword: true,
        userPassword: true,
        userSrp: true,
      },
      generateSecret: false,
    });

    // Lambda Environment Variables
    const lambdaEnvironment = {
      USERS_TABLE_NAME: usersTable.tableName,
      QUESTIONS_TABLE_NAME: questionsTable.tableName,
      VOTES_TABLE_NAME: votesTable.tableName,
      TRANSACTIONS_TABLE_NAME: transactionsTable.tableName,
      QUESTION_RESULTS_TABLE_NAME: questionResultsTable.tableName,
      CONNECTIONS_TABLE_NAME: connectionsTable.tableName,
      IMAGES_BUCKET_NAME: imagesBucket.bucketName,
      CLOUDFRONT_DOMAIN: imageDistribution.distributionDomainName,
      USER_POOL_ID: userPool.userPoolId,
      USER_POOL_CLIENT_ID: userPoolClient.userPoolClientId,
    };

    // Lambda Functions
    const authLambda = new lambda.Function(this, 'AuthLambda', {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'auth.handler',
      code: lambda.Code.fromAsset('lambda/auth'),
      environment: lambdaEnvironment,
      timeout: cdk.Duration.seconds(30),
    });

    const questionLambda = new lambda.Function(this, 'QuestionLambda', {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'questions.handler',
      code: lambda.Code.fromAsset('lambda/questions'),
      environment: lambdaEnvironment,
      timeout: cdk.Duration.seconds(30),
    });

    const voteLambda = new lambda.Function(this, 'VoteLambda', {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'votes.handler',
      code: lambda.Code.fromAsset('lambda/votes'),
      environment: lambdaEnvironment,
      timeout: cdk.Duration.seconds(30),
    });

    const userLambda = new lambda.Function(this, 'UserLambda', {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'users.handler',
      code: lambda.Code.fromAsset('lambda/users'),
      environment: lambdaEnvironment,
      timeout: cdk.Duration.seconds(30),
    });

    // Grant permissions to Lambda functions
    usersTable.grantReadWriteData(authLambda);
    usersTable.grantReadWriteData(userLambda);
    usersTable.grantReadWriteData(questionLambda); // Add this line for question creation

    questionsTable.grantReadWriteData(questionLambda);
    questionsTable.grantReadData(voteLambda);

    votesTable.grantReadWriteData(voteLambda);
    votesTable.grantReadData(questionLambda);

    transactionsTable.grantReadWriteData(authLambda);
    transactionsTable.grantReadWriteData(questionLambda);
    transactionsTable.grantReadWriteData(userLambda);

    questionResultsTable.grantReadWriteData(questionLambda);
    questionResultsTable.grantReadWriteData(voteLambda);

    imagesBucket.grantReadWrite(questionLambda);
    imagesBucket.grantReadWrite(userLambda);

    // API Gateway
    const api = new apigateway.RestApi(this, 'ArgoApi', {
      restApiName: 'ARGO API',
      description: 'API for ARGO decision platform',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [
          'Content-Type',
          'X-Amz-Date',
          'Authorization',
          'X-Api-Key',
          'X-Amz-Security-Token',
        ],
      },
    });

    // Auth routes
    const authResource = api.root.addResource('auth');
    const authProxyResource = authResource.addResource('{proxy+}');
    authProxyResource.addMethod('ANY', new apigateway.LambdaIntegration(authLambda), {
      requestParameters: {
        'method.request.path.proxy': true,
      },
    });
    authResource.addMethod('ANY', new apigateway.LambdaIntegration(authLambda));

    // Questions routes
    const questionsResource = api.root.addResource('questions');
    questionsResource.addMethod('GET', new apigateway.LambdaIntegration(questionLambda));
    questionsResource.addMethod('POST', new apigateway.LambdaIntegration(questionLambda));

    const questionByIdResource = questionsResource.addResource('{id}');
    questionByIdResource.addMethod('GET', new apigateway.LambdaIntegration(questionLambda));

    const voteResource = questionByIdResource.addResource('vote');
    voteResource.addMethod('POST', new apigateway.LambdaIntegration(voteLambda));

    // Users routes
    const usersResource = api.root.addResource('users');
    const profileResource = usersResource.addResource('profile');
    profileResource.addMethod('GET', new apigateway.LambdaIntegration(userLambda));

    const transactionsResource = usersResource.addResource('transactions');
    transactionsResource.addMethod('GET', new apigateway.LambdaIntegration(userLambda));

    // Output important values
    new cdk.CfnOutput(this, 'ApiGatewayUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'UserPoolId', {
      value: userPool.userPoolId,
      description: 'Cognito User Pool ID',
    });

    new cdk.CfnOutput(this, 'UserPoolClientId', {
      value: userPoolClient.userPoolClientId,
      description: 'Cognito User Pool Client ID',
    });

    new cdk.CfnOutput(this, 'ImagesBucketName', {
      value: imagesBucket.bucketName,
      description: 'S3 Images Bucket Name',
    });

    new cdk.CfnOutput(this, 'CloudFrontDomain', {
      value: imageDistribution.distributionDomainName,
      description: 'CloudFront Distribution Domain',
    });
  }
}