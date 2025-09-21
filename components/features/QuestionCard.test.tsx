import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import QuestionCard from './QuestionCard';
import { Question } from '../../types/argo';
import { setLocale } from '../../locales';

const mockQuestion: Question = {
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
  endTime: new Date(Date.now() + 3600000), // 1 hour from now
  createdAt: new Date(),
};

describe('QuestionCard', () => {
  beforeEach(() => {
    setLocale('ko');
  });
  it('should render question title correctly', () => {
    const { getByText } = render(
      <QuestionCard question={mockQuestion} onPress={() => {}} />
    );

    expect(getByText('오늘 저녁 뭐 먹을까요?')).toBeTruthy();
  });

  it('should render question description when provided', () => {
    const { getByText } = render(
      <QuestionCard question={mockQuestion} onPress={() => {}} />
    );

    expect(getByText('치킨 vs 피자 고민중입니다')).toBeTruthy();
  });

  it('should display bounty amount correctly', () => {
    const { getByText } = render(
      <QuestionCard question={mockQuestion} onPress={() => {}} />
    );

    expect(getByText('1,000원')).toBeTruthy();
  });

  it('should display total votes count', () => {
    const { getByText } = render(
      <QuestionCard question={mockQuestion} onPress={() => {}} />
    );

    expect(getByText('8표')).toBeTruthy();
  });

  it('should show active status indicator', () => {
    const { getByTestId } = render(
      <QuestionCard question={mockQuestion} onPress={() => {}} testID="question-card" />
    );

    const statusIndicator = getByTestId('status-indicator');
    expect(statusIndicator).toBeTruthy();
  });

  it('should handle press events', () => {
    const onPressMock = jest.fn();
    const { getByTestId } = render(
      <QuestionCard question={mockQuestion} onPress={onPressMock} testID="question-card" />
    );

    const card = getByTestId('question-card');
    fireEvent.press(card);
    expect(onPressMock).toHaveBeenCalledWith(mockQuestion);
  });

  it('should show expired status for expired questions', () => {
    const expiredQuestion = {
      ...mockQuestion,
      status: 'expired' as const,
      endTime: new Date(Date.now() - 3600000) // 1 hour ago
    };

    const { getAllByText } = render(
      <QuestionCard question={expiredQuestion} onPress={() => {}} />
    );

    const expiredTexts = getAllByText('종료됨');
    expect(expiredTexts.length).toBeGreaterThan(0);
  });

  it('should show remaining time for active questions', () => {
    const { getByTestId } = render(
      <QuestionCard question={mockQuestion} onPress={() => {}} testID="question-card" />
    );

    const timeRemaining = getByTestId('time-remaining');
    expect(timeRemaining).toBeTruthy();
  });

  it('should display question options preview', () => {
    const { getByText } = render(
      <QuestionCard question={mockQuestion} onPress={() => {}} />
    );

    expect(getByText('치킨')).toBeTruthy();
    expect(getByText('피자')).toBeTruthy();
  });
});