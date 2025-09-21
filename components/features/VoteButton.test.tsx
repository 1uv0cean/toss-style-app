import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import VoteButton from './VoteButton';
import { QuestionOption } from '../../types/argo';
import { setLocale } from '../../locales';

const mockOption: QuestionOption = {
  id: 'opt1',
  text: '치킨',
  votes: 5,
  voters: ['user1', 'user2', 'user3', 'user4', 'user5'],
  image: 'https://example.com/chicken.jpg',
};

describe('VoteButton', () => {
  beforeEach(() => {
    setLocale('ko');
  });

  it('should render option text correctly', () => {
    const { getByText } = render(
      <VoteButton option={mockOption} onVote={() => {}} />
    );

    expect(getByText('치킨')).toBeTruthy();
  });

  it('should display vote count', () => {
    const { getByText } = render(
      <VoteButton option={mockOption} onVote={() => {}} />
    );

    expect(getByText('5표')).toBeTruthy();
  });

  it('should handle vote press events', () => {
    const onVoteMock = jest.fn();
    const { getByTestId } = render(
      <VoteButton option={mockOption} onVote={onVoteMock} testID="vote-button" />
    );

    const button = getByTestId('vote-button');
    fireEvent.press(button);
    expect(onVoteMock).toHaveBeenCalledWith(mockOption);
  });

  it('should show voted state when user has voted', () => {
    const votedOption = {
      ...mockOption,
      voters: [...mockOption.voters, 'currentUser'],
    };

    const { getByTestId, getByText } = render(
      <VoteButton
        option={votedOption}
        onVote={() => {}}
        currentUserId="currentUser"
        testID="vote-button"
      />
    );

    expect(getByText('투표 완료')).toBeTruthy();
    const button = getByTestId('vote-button');
    expect(button.props.accessibilityState?.selected).toBe(true);
  });

  it('should be disabled when voting is closed', () => {
    const onVoteMock = jest.fn();
    const { getByTestId } = render(
      <VoteButton
        option={mockOption}
        onVote={onVoteMock}
        disabled
        testID="vote-button"
      />
    );

    const button = getByTestId('vote-button');
    fireEvent.press(button);
    expect(onVoteMock).not.toHaveBeenCalled();
    expect(button.props.accessibilityState?.disabled).toBe(true);
  });

  it('should show percentage when provided', () => {
    const { getByText } = render(
      <VoteButton option={mockOption} onVote={() => {}} percentage={62.5} />
    );

    expect(getByText('62.5%')).toBeTruthy();
  });

  it('should display option image when provided', () => {
    const { getByTestId } = render(
      <VoteButton option={mockOption} onVote={() => {}} testID="vote-button" />
    );

    const image = getByTestId('option-image');
    expect(image).toBeTruthy();
    expect(image.props.source.uri).toBe('https://example.com/chicken.jpg');
  });

  it('should apply different styles based on variant', () => {
    const { getByTestId } = render(
      <VoteButton
        option={mockOption}
        onVote={() => {}}
        variant="large"
        testID="vote-button"
      />
    );

    const button = getByTestId('vote-button');
    expect(button.props.style).toBeDefined();
  });

  it('should show loading state', () => {
    const { getByTestId } = render(
      <VoteButton
        option={mockOption}
        onVote={() => {}}
        loading
        testID="vote-button"
      />
    );

    expect(getByTestId('vote-loading')).toBeTruthy();
  });
});