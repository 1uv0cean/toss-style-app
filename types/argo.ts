export interface User {
  id: string;
  name: string;
  email: string;
  balance: number;
  totalEarned: number;
  questionsAsked: number;
  decisionsHelped: number;
  avatar?: string;
  createdAt: Date;
}

export interface Question {
  id: string;
  userId: string;
  title: string;
  description?: string;
  options: QuestionOption[];
  bounty: number;
  status: QuestionStatus;
  totalVotes: number;
  endTime: Date;
  createdAt: Date;
  winningOptionId?: string;
  images?: string[];
  currentUserVote?: string;
}

export interface QuestionOption {
  id: string;
  text: string;
  image?: string;
  votes: number;
  voters: string[]; // User IDs who voted for this option
}

export interface Vote {
  id: string;
  userId: string;
  questionId: string;
  optionId: string;
  timestamp: Date;
  reward?: number;
}

export type QuestionStatus = 'active' | 'expired' | 'completed';

export interface CreateQuestionRequest {
  title: string;
  description?: string;
  options: Omit<QuestionOption, 'id' | 'votes' | 'voters'>[];
  bounty: number;
  duration: number; // in hours
  category?: string;
  images?: string[];
}

export interface QuestionListResponse {
  questions: Question[];
  hasMore: boolean;
  nextCursor?: string;
}

export interface UserStats {
  totalQuestions: number;
  totalDecisions: number;
  totalEarned: number;
  successRate: number; // percentage of winning votes
}