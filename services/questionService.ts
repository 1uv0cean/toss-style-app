import { Question, QuestionListResponse, CreateQuestionRequest } from '../types/argo';

// Mock data for development
const mockQuestions: Question[] = [
  {
    id: '1',
    userId: 'user1',
    title: '오늘 저녁 뭐 먹을까요?',
    description: '치킨 vs 피자 고민중입니다. 둘 다 맛있어 보이는데 도움 부탁드려요!',
    options: [
      { id: 'opt1', text: '치킨', votes: 12, voters: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12'] },
      { id: 'opt2', text: '피자', votes: 8, voters: ['u13', 'u14', 'u15', 'u16', 'u17', 'u18', 'u19', 'u20'] }
    ],
    bounty: 1000,
    status: 'active',
    totalVotes: 20,
    endTime: new Date(Date.now() + 3600000), // 1 hour from now
    createdAt: new Date(Date.now() - 1800000), // 30 minutes ago
    images: ['https://picsum.photos/400/300?random=1', 'https://picsum.photos/400/300?random=2'],
  },
  {
    id: '2',
    userId: 'user2',
    title: '소개팅 의상 추천',
    description: '첫 소개팅인데 어떤 스타일이 좋을까요?',
    options: [
      { id: 'opt3', text: '정장 스타일', votes: 5, voters: ['u21', 'u22', 'u23', 'u24', 'u25'] },
      { id: 'opt4', text: '캐주얼 스타일', votes: 15, voters: ['u26', 'u27', 'u28', 'u29', 'u30', 'u31', 'u32', 'u33', 'u34', 'u35', 'u36', 'u37', 'u38', 'u39', 'u40'] }
    ],
    bounty: 2000,
    status: 'active',
    totalVotes: 20,
    endTime: new Date(Date.now() + 7200000), // 2 hours from now
    createdAt: new Date(Date.now() - 900000), // 15 minutes ago
  },
  {
    id: '3',
    userId: 'user3',
    title: '주말 여행지 추천',
    description: '1박 2일로 갈 만한 곳이 어디일까요?',
    options: [
      { id: 'opt5', text: '부산', votes: 7, voters: ['u41', 'u42', 'u43', 'u44', 'u45', 'u46', 'u47'] },
      { id: 'opt6', text: '제주도', votes: 18, voters: ['u48', 'u49', 'u50', 'u51', 'u52', 'u53', 'u54', 'u55', 'u56', 'u57', 'u58', 'u59', 'u60', 'u61', 'u62', 'u63', 'u64', 'u65'] },
      { id: 'opt7', text: '강릉', votes: 3, voters: ['u66', 'u67', 'u68'] }
    ],
    bounty: 1500,
    status: 'active',
    totalVotes: 28,
    endTime: new Date(Date.now() + 10800000), // 3 hours from now
    createdAt: new Date(Date.now() - 3600000), // 1 hour ago
  },
  {
    id: '4',
    userId: 'user4',
    title: '새 핸드폰 추천',
    description: '아이폰과 갤럭시 중 어떤 게 좋을까요?',
    options: [
      { id: 'opt8', text: 'iPhone 15 Pro', votes: 22, voters: Array.from({length: 22}, (_, i) => `u${70 + i}`) },
      { id: 'opt9', text: 'Galaxy S24', votes: 18, voters: Array.from({length: 18}, (_, i) => `u${92 + i}`) }
    ],
    bounty: 3000,
    status: 'active',
    totalVotes: 40,
    endTime: new Date(Date.now() + 5400000), // 1.5 hours from now
    createdAt: new Date(Date.now() - 2700000), // 45 minutes ago
  },
  {
    id: '5',
    userId: 'user5',
    title: '커피 vs 차',
    description: '오후 카페인 섭취, 뭐가 좋을까요?',
    options: [
      { id: 'opt10', text: '아메리카노', votes: 8, voters: Array.from({length: 8}, (_, i) => `u${110 + i}`) },
      { id: 'opt11', text: '녹차', votes: 4, voters: Array.from({length: 4}, (_, i) => `u${118 + i}`) }
    ],
    bounty: 500,
    status: 'expired',
    totalVotes: 12,
    endTime: new Date(Date.now() - 900000), // expired 15 minutes ago
    createdAt: new Date(Date.now() - 7200000), // 2 hours ago
  }
];

export const questionService = {
  async getQuestions(params: { category?: string; cursor?: string | null } = {}): Promise<QuestionListResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Filter by category if provided
    let filteredQuestions = mockQuestions;
    if (params.category && params.category !== 'all') {
      // In a real app, questions would have category field
      filteredQuestions = mockQuestions.slice(0, 2); // Mock filtering
    }

    // Simple pagination simulation
    const pageSize = 10;
    const startIndex = params.cursor ? parseInt(params.cursor) : 0;
    const endIndex = startIndex + pageSize;

    const pageQuestions = filteredQuestions.slice(startIndex, endIndex);
    const hasMore = endIndex < filteredQuestions.length;
    const nextCursor = hasMore ? endIndex.toString() : undefined;

    return {
      questions: pageQuestions,
      hasMore,
      nextCursor,
    };
  },

  async createQuestion(data: CreateQuestionRequest): Promise<Question> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newQuestion: Question = {
      id: Date.now().toString(),
      userId: 'currentUser', // In real app, this would come from auth context
      title: data.title,
      description: data.description,
      options: data.options.map((option, index) => ({
        id: `opt_${Date.now()}_${index}`,
        text: option.text,
        image: option.image,
        votes: 0,
        voters: [],
      })),
      bounty: data.bounty,
      status: 'active',
      totalVotes: 0,
      endTime: new Date(Date.now() + data.duration * 60 * 60 * 1000), // duration in hours
      createdAt: new Date(),
      images: data.images,
    };

    // In real app, this would be saved to backend
    mockQuestions.unshift(newQuestion);

    return newQuestion;
  },

  async voteOnQuestion(questionId: string, optionId: string, userId: string): Promise<void> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    const question = mockQuestions.find(q => q.id === questionId);
    if (!question) {
      throw new Error('Question not found');
    }

    const option = question.options.find(opt => opt.id === optionId);
    if (!option) {
      throw new Error('Option not found');
    }

    // Check if user already voted
    const hasVoted = question.options.some(opt => opt.voters.includes(userId));
    if (hasVoted) {
      throw new Error('User has already voted');
    }

    // Add vote
    option.votes += 1;
    option.voters.push(userId);
    question.totalVotes += 1;
  },
};