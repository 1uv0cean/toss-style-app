import { Question, QuestionListResponse, CreateQuestionRequest } from '../types/argo';
import ApiService from './api';

export const questionService = {
  async getQuestions(params: { category?: string; cursor?: string | null } = {}): Promise<QuestionListResponse> {
    const response = await ApiService.getQuestions(
      params.category && params.category !== 'all' ? params.category.toUpperCase() : undefined
    );

    if (response.error) {
      throw new Error(response.error);
    }

    if (!response.data || !response.data.questions) {
      return {
        questions: [],
        hasMore: false,
        nextCursor: undefined,
      };
    }

    // Transform API response to match our Question type
    const questions: Question[] = response.data.questions.map((q: any) => ({
      id: q.questionId,
      userId: q.userId,
      title: q.title,
      description: q.description || '',
      options: q.options.map((opt: any) => ({
        id: opt.id,
        text: opt.text,
        image: opt.image,
        votes: opt.voteCount || 0,
        voters: []
      })),
      bounty: q.bounty,
      status: q.status.toLowerCase() as 'active' | 'expired' | 'closed',
      totalVotes: q.totalVotes,
      endTime: new Date(q.expiresAt),
      createdAt: new Date(q.createdAt),
      images: q.images || []
    }));

    return {
      questions,
      hasMore: !!response.data.lastEvaluatedKey,
      nextCursor: response.data.lastEvaluatedKey || undefined,
    };
  },

  async createQuestion(data: CreateQuestionRequest): Promise<Question> {
    const apiData = {
      title: data.title,
      description: data.description,
      options: data.options.map(opt => ({ text: opt.text, image: opt.image })),
      category: 'OTHER', // Default category, you can add category selection to UI
      bounty: data.bounty,
      images: data.images || []
    };

    console.log('Creating question with data:', apiData);
    const response = await ApiService.createQuestion(apiData);
    console.log('Create question response:', response);

    if (response.error) {
      throw new Error(response.error);
    }

    if (!response.data) {
      throw new Error('Failed to create question');
    }

    const q = response.data.question;
    return {
      id: q.questionId,
      userId: q.userId,
      title: q.title,
      description: q.description || '',
      options: q.options.map((opt: any) => ({
        id: opt.id,
        text: opt.text,
        image: opt.image,
        votes: 0,
        voters: []
      })),
      bounty: q.bounty,
      status: 'active',
      totalVotes: 0,
      endTime: new Date(q.expiresAt),
      createdAt: new Date(q.createdAt),
      images: q.images || []
    };
  },

  async voteOnQuestion(questionId: string, optionId: string, userId: string): Promise<void> {
    const response = await ApiService.vote(questionId, optionId);

    if (response.error) {
      throw new Error(response.error);
    }
  },

  async getQuestionById(questionId: string): Promise<Question | null> {
    const response = await ApiService.getQuestionById(questionId);

    if (response.error) {
      throw new Error(response.error);
    }

    if (!response.data) {
      return null;
    }

    const q = response.data.question;
    return {
      id: q.questionId,
      userId: q.userId,
      title: q.title,
      description: q.description || '',
      options: q.options.map((opt: any) => ({
        id: opt.id,
        text: opt.text,
        image: opt.image,
        votes: opt.voteCount || 0,
        voters: []
      })),
      bounty: q.bounty,
      status: q.status.toLowerCase() as 'active' | 'expired' | 'closed',
      totalVotes: q.totalVotes,
      endTime: new Date(q.expiresAt),
      createdAt: new Date(q.createdAt),
      images: q.images || [],
      currentUserVote: q.currentUserVote || null
    };
  }
};