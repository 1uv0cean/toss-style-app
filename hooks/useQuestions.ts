import { useState, useEffect, useCallback } from 'react';
import { Question, QuestionListResponse } from '../types/argo';

interface UseQuestionsOptions {
  fetchFn: (params: { category?: string; cursor?: string | null }) => Promise<QuestionListResponse>;
  category?: string;
  initialLoad?: boolean;
}

interface UseQuestionsReturn {
  questions: Question[];
  loading: boolean;
  error: Error | null;
  hasMore: boolean;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
}

export const useQuestions = ({
  fetchFn,
  category,
  initialLoad = true,
}: UseQuestionsOptions): UseQuestionsReturn => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(initialLoad);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);

  const fetchQuestions = useCallback(async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      const response = await fetchFn({
        category,
        cursor: reset ? null : cursor,
      });

      if (reset) {
        setQuestions(response.questions);
      } else {
        setQuestions(prev => [...prev, ...response.questions]);
      }

      setHasMore(response.hasMore);
      setCursor(response.nextCursor || null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [fetchFn, category, cursor]);

  const refresh = useCallback(async () => {
    await fetchQuestions(true);
  }, [fetchQuestions]);

  const loadMore = useCallback(async () => {
    if (loadingMore || loading || !hasMore) {
      return;
    }
    await fetchQuestions(false);
  }, [fetchQuestions, loadingMore, loading, hasMore]);

  useEffect(() => {
    if (initialLoad) {
      fetchQuestions(true);
    }
  }, [category]); // Re-fetch when category changes

  return {
    questions,
    loading,
    error,
    hasMore,
    refresh,
    loadMore,
  };
};