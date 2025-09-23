import ApiService from './api';

export interface UserProfile {
  userId: string;
  email: string;
  username: string;
  profileImage?: string;
  totalEarnings: number;
  totalSpent: number;
  questionCount: number;
  voteCount: number;
  winRate: number;
  balance: number;
  createdAt: number;
}

export interface Transaction {
  userId: string;
  transactionId: string;
  type: 'QUESTION_CREATE' | 'VOTE_REWARD' | 'WITHDRAWAL' | 'DEPOSIT';
  amount: number;
  questionId?: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  description: string;
  createdAt: number;
  processedAt?: number;
}

export const userService = {
  async getProfile(): Promise<UserProfile> {
    const response = await ApiService.getProfile();

    if (response.error) {
      throw new Error(response.error);
    }

    if (!response.data?.profile) {
      throw new Error('Failed to load profile');
    }

    return response.data.profile;
  },

  async getTransactions(limit: number = 20): Promise<{ transactions: Transaction[]; lastEvaluatedKey?: string }> {
    const response = await ApiService.getTransactions(limit);

    if (response.error) {
      throw new Error(response.error);
    }

    if (!response.data) {
      return { transactions: [] };
    }

    return {
      transactions: response.data.transactions || [],
      lastEvaluatedKey: response.data.lastEvaluatedKey
    };
  },

  async requestWithdrawal(amount: number, bankAccount?: string): Promise<void> {
    const response = await ApiService.requestWithdrawal(amount, bankAccount);

    if (response.error) {
      throw new Error(response.error);
    }
  },

  async updateProfile(data: { username?: string; profileImage?: string }): Promise<void> {
    // This would call an update profile endpoint when available
    throw new Error('Profile update not implemented yet');
  }
};