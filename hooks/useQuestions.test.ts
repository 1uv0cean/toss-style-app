import { renderHook, act } from '@testing-library/react-native';
import { useQuestions } from './useQuestions';
import { Question } from '../types/argo';

// Mock data
const mockQuestions: Question[] = [
  {
    id: '1',
    userId: 'user1',
    title: '오늘 저녁 뭐 먹을까요?',
    description: '치킨 vs 피자 고민중입니다',
    options: [
      { id: 'opt1', text: '치킨', votes: 5, voters: ['u1', 'u2', 'u3', 'u4', 'u5'] },
      { id: 'opt2', text: '피자', votes: 3, voters: ['u6', 'u7', 'u8'] }
    ],
    bounty: 1000,
    status: 'active',
    totalVotes: 8,
    endTime: new Date(Date.now() + 3600000),
    createdAt: new Date(),
  },
  {
    id: '2',
    userId: 'user2',
    title: '어떤 옷을 입을까요?',
    options: [
      { id: 'opt3', text: '정장', votes: 2, voters: ['u9', 'u10'] },
      { id: 'opt4', text: '캐주얼', votes: 4, voters: ['u11', 'u12', 'u13', 'u14'] }
    ],
    bounty: 500,
    status: 'active',
    totalVotes: 6,
    endTime: new Date(Date.now() + 1800000),
    createdAt: new Date(),
  }
];

// Mock fetch function
const mockFetch = jest.fn();

describe('useQuestions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockResolvedValue({
      questions: mockQuestions,
      hasMore: false,
      nextCursor: null,
    });
  });

  it('should initialize with empty questions array', () => {
    const { result } = renderHook(() => useQuestions({ fetchFn: mockFetch }));

    expect(result.current.questions).toEqual([]);
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBe(null);
    expect(result.current.hasMore).toBe(false);
  });

  it('should fetch questions on mount', async () => {
    const { result } = renderHook(() => useQuestions({ fetchFn: mockFetch }));

    expect(mockFetch).toHaveBeenCalledTimes(1);

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current.questions).toEqual(mockQuestions);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should handle fetch error', async () => {
    const error = new Error('Failed to fetch');
    mockFetch.mockRejectedValue(error);

    const { result } = renderHook(() => useQuestions({ fetchFn: mockFetch }));

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current.questions).toEqual([]);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(error);
  });

  it('should refresh questions when refresh is called', async () => {
    const { result } = renderHook(() => useQuestions({ fetchFn: mockFetch }));

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);

    await act(async () => {
      result.current.refresh();
    });

    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('should load more questions when loadMore is called', async () => {
    mockFetch
      .mockResolvedValueOnce({
        questions: [mockQuestions[0]],
        hasMore: true,
        nextCursor: 'cursor1',
      })
      .mockResolvedValueOnce({
        questions: [mockQuestions[1]],
        hasMore: false,
        nextCursor: null,
      });

    const { result } = renderHook(() => useQuestions({ fetchFn: mockFetch }));

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current.questions).toHaveLength(1);
    expect(result.current.hasMore).toBe(true);

    await act(async () => {
      result.current.loadMore();
    });

    expect(result.current.questions).toHaveLength(2);
    expect(result.current.hasMore).toBe(false);
  });

  it('should filter questions by category', async () => {
    const { result } = renderHook(() => useQuestions({
      fetchFn: mockFetch,
      category: 'food'
    }));

    expect(mockFetch).toHaveBeenCalledWith({
      category: 'food',
      cursor: null,
    });
  });

  it('should not call loadMore when already loading', async () => {
    const { result } = renderHook(() => useQuestions({ fetchFn: mockFetch }));

    act(() => {
      result.current.loadMore();
      result.current.loadMore(); // Call again while loading
    });

    // Should only call fetch once (initial load)
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('should not call loadMore when no more data', async () => {
    const { result } = renderHook(() => useQuestions({ fetchFn: mockFetch }));

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current.hasMore).toBe(false);

    act(() => {
      result.current.loadMore();
    });

    // Should only call fetch once (initial load)
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});