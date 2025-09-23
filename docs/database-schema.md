# ARGO Database Schema Design

## DynamoDB Tables

### 1. Users Table
```
Table Name: argo-users
Partition Key: userId (String)
Attributes:
- userId: String (UUID)
- email: String
- username: String
- profileImage?: String (S3 URL)
- createdAt: Number (timestamp)
- updatedAt: Number (timestamp)
- isActive: Boolean
- totalEarnings: Number (cents)
- totalSpent: Number (cents)
- questionCount: Number
- voteCount: Number
- winRate: Number (percentage)
```

### 2. Questions Table
```
Table Name: argo-questions
Partition Key: questionId (String)
Sort Key: createdAt (Number)
Attributes:
- questionId: String (UUID)
- userId: String (creator)
- title: String
- description?: String
- images?: List<String> (S3 URLs)
- options: List<{
    id: String,
    text: String,
    image?: String
  }>
- category: String (ENUM: FASHION, FOOD, LIFESTYLE, CAREER, etc.)
- bounty: Number (cents)
- status: String (ENUM: ACTIVE, CLOSED, EXPIRED)
- expiresAt: Number (timestamp)
- totalVotes: Number
- createdAt: Number (timestamp)
- updatedAt: Number (timestamp)

GSI1:
- PK: status
- SK: createdAt
- Purpose: Get active questions by creation time

GSI2:
- PK: category
- SK: createdAt
- Purpose: Get questions by category
```

### 3. Votes Table
```
Table Name: argo-votes
Partition Key: questionId (String)
Sort Key: userId (String)
Attributes:
- questionId: String
- userId: String (voter)
- optionId: String
- createdAt: Number (timestamp)
- isWinner?: Boolean (set when question closes)
- reward?: Number (cents earned)

GSI1:
- PK: userId
- SK: createdAt
- Purpose: Get user's voting history
```

### 4. Transactions Table
```
Table Name: argo-transactions
Partition Key: userId (String)
Sort Key: transactionId (String)
Attributes:
- userId: String
- transactionId: String (UUID)
- type: String (ENUM: QUESTION_CREATE, VOTE_REWARD, WITHDRAWAL, DEPOSIT)
- amount: Number (cents)
- questionId?: String (if related to question)
- status: String (ENUM: PENDING, COMPLETED, FAILED)
- description: String
- createdAt: Number (timestamp)
- processedAt?: Number (timestamp)

GSI1:
- PK: type
- SK: createdAt
- Purpose: Get transactions by type
```

### 5. Question Results Table
```
Table Name: argo-question-results
Partition Key: questionId (String)
Attributes:
- questionId: String
- results: List<{
    optionId: String,
    voteCount: Number,
    percentage: Number
  }>
- winningOptionId: String
- totalVotes: Number
- totalBounty: Number (cents)
- platformFee: Number (cents)
- rewardPerVote: Number (cents)
- closedAt: Number (timestamp)
- votersCount: Number
```

### 6. Real-time Connections Table (for WebSocket)
```
Table Name: argo-connections
Partition Key: connectionId (String)
Attributes:
- connectionId: String
- userId?: String
- connectedAt: Number (timestamp)
- lastActiveAt: Number (timestamp)
- subscribedQuestions?: Set<String>

TTL: lastActiveAt + 1 hour (auto cleanup)
```

## Data Access Patterns

### Question Operations
1. Create question → Write to Questions + Transaction
2. Get active questions → Query Questions GSI1 (status=ACTIVE)
3. Get questions by category → Query Questions GSI2
4. Get question details → Get from Questions

### Voting Operations
1. Submit vote → Write to Votes + Update Questions.totalVotes
2. Get question votes → Query Votes by questionId
3. Get user vote history → Query Votes GSI1

### User Operations
1. Get user profile → Get from Users
2. Get user transactions → Query Transactions by userId
3. Update user stats → Update Users (earnings, counts, etc.)

### Real-time Features
1. Question vote updates → DynamoDB Streams trigger
2. WebSocket connections → Store in Connections table
3. Broadcast updates → Lambda function reads streams

## Business Logic Constraints

### Question Creation
- Minimum bounty: 500원 (500 cents)
- Maximum bounty: 50,000원 (5,000,000 cents)
- Question expires in 24 hours by default
- Minimum 2, maximum 4 options

### Voting Rules
- One vote per user per question
- Cannot vote on own questions
- Cannot change vote once submitted
- Question must be ACTIVE status

### Reward Distribution
- Platform takes 30% commission
- Remaining 70% distributed among winning voters
- Minimum payout: 10원 (10 cents)
- Rewards credited immediately when question closes

### Auto-close Logic
- Questions auto-close when expired
- Questions auto-close when minimum vote threshold reached (10 votes)
- Lambda function runs every minute to check for expired questions

## Indexes and Performance

### Query Optimization
- Use GSI for complex queries
- Batch operations where possible
- Implement pagination for large result sets
- Use DynamoDB Streams for real-time updates

### Cost Optimization
- Use On-Demand billing for unpredictable traffic
- Implement TTL for temporary data
- Archive old questions to S3 after 30 days