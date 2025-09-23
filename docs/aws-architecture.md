# ARGO AWS Architecture

## High-Level Architecture

```
[Mobile App] → [CloudFront] → [API Gateway] → [Lambda Functions] → [DynamoDB]
                                ↓                    ↓
                           [WebSocket API]     [S3 Bucket]
                                ↓                    ↓
                          [Lambda Functions]  [Image Storage]
                                ↓
                          [DynamoDB Streams]
```

## Core Services

### 1. API Gateway
**REST API Endpoints:**
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /questions` - List active questions
- `GET /questions/{id}` - Get question details
- `POST /questions` - Create new question
- `POST /questions/{id}/vote` - Submit vote
- `GET /users/profile` - Get user profile
- `GET /users/transactions` - Get transaction history
- `POST /users/withdraw` - Request withdrawal

**WebSocket API:**
- Connection management
- Real-time vote updates
- Question status broadcasts

### 2. Lambda Functions

#### Auth Service (`auth-lambda`)
```typescript
// Functions
- register(event) → Create user in DynamoDB + Cognito
- login(event) → Authenticate user, return JWT
- refreshToken(event) → Refresh access token
```

#### Question Service (`question-lambda`)
```typescript
// Functions
- createQuestion(event) → Validate + Store question + Deduct bounty
- getQuestions(event) → Query active questions with pagination
- getQuestionById(event) → Get question details + current votes
- closeQuestion(questionId) → Calculate results + Distribute rewards
```

#### Vote Service (`vote-lambda`)
```typescript
// Functions
- submitVote(event) → Validate + Store vote + Update question stats
- getVoteResults(questionId) → Calculate current vote percentages
```

#### User Service (`user-lambda`)
```typescript
// Functions
- getProfile(event) → Get user stats + transaction summary
- updateProfile(event) → Update user information
- getTransactions(event) → Get paginated transaction history
```

#### Payment Service (`payment-lambda`)
```typescript
// Functions
- processWithdrawal(event) → Validate + Process payout
- handleDeposit(event) → Process bounty payments
- calculateRewards(questionId) → Distribute winning rewards
```

#### WebSocket Service (`websocket-lambda`)
```typescript
// Functions
- connect(event) → Store connection in DynamoDB
- disconnect(event) → Remove connection
- broadcastUpdate(data) → Send updates to connected clients
```

### 3. DynamoDB Tables
(As defined in database-schema.md)

### 4. S3 Buckets

#### Image Storage Bucket
```
Bucket: argo-question-images-{env}
Purpose: Store question option images
Structure:
- /questions/{questionId}/{optionId}/image.jpg
- /users/{userId}/profile.jpg

Settings:
- Public read access
- CloudFront distribution
- Auto-delete after 90 days for expired questions
```

### 5. CloudFront Distribution
- Cache static assets (images)
- Global edge locations for faster access
- Custom domain support

### 6. Cognito User Pool
- User authentication and authorization
- JWT token management
- Social login integration (optional)

### 7. EventBridge / DynamoDB Streams
- Question expiration events
- Real-time vote updates
- Payment processing triggers

## Security

### Authentication & Authorization
```typescript
// JWT Token Structure
{
  sub: "userId",
  email: "user@example.com",
  iat: timestamp,
  exp: timestamp,
  scope: ["read:questions", "write:votes"]
}
```

### API Security
- API Gateway with AWS WAF
- Rate limiting (100 requests/minute per user)
- Input validation on all endpoints
- CORS configuration for mobile app

### Data Security
- DynamoDB encryption at rest
- S3 bucket encryption
- Lambda environment variables encryption
- VPC for sensitive operations

## Monitoring & Observability

### CloudWatch Metrics
- API Gateway request count/latency
- Lambda function duration/errors
- DynamoDB read/write capacity
- WebSocket connection count

### Alarms
- High error rates (>5%)
- Slow response times (>2s)
- DynamoDB throttling
- Lambda timeout errors

### Logging
- Structured JSON logs
- Request/response tracking
- Error stack traces
- Performance metrics

## Deployment Strategy

### Environments
- **dev**: Development environment
- **staging**: Pre-production testing
- **prod**: Production environment

### CI/CD Pipeline
```yaml
# GitHub Actions
1. Code push → Run tests
2. Tests pass → Build Lambda packages
3. Deploy to staging → Run integration tests
4. Manual approval → Deploy to production
5. Post-deployment smoke tests
```

### Infrastructure as Code
```typescript
// AWS CDK Stack
- VPC and networking
- DynamoDB tables with GSIs
- Lambda functions with proper IAM roles
- API Gateway with custom domain
- S3 buckets with policies
- CloudFront distribution
- Cognito User Pool
```

## Cost Estimation (Monthly)

### DynamoDB
- Read/Write capacity: ~$20-50
- Storage: ~$5-10

### Lambda
- 1M requests: ~$10-20
- Compute time: ~$15-30

### API Gateway
- 1M requests: ~$3-5

### S3 + CloudFront
- Storage + Transfer: ~$10-20

### **Total Estimated Cost: $60-130/month**

## Scalability Considerations

### Auto-scaling
- Lambda functions scale automatically
- DynamoDB on-demand billing
- API Gateway handles traffic spikes

### Performance Optimization
- Lambda warm-up strategies
- DynamoDB connection pooling
- Image compression and CDN caching
- Efficient query patterns

### Regional Expansion
- Multi-region DynamoDB replication
- Regional Lambda deployments
- CloudFront global distribution