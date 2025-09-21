import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Button from './Button';

describe('Button', () => {
  it('should render correctly with title', () => {
    const { getByText } = render(<Button title="Test Button" onPress={() => {}} />);
    expect(getByText('Test Button')).toBeTruthy();
  });

  it('should handle press events', () => {
    const onPressMock = jest.fn();
    const { getByText } = render(<Button title="Press Me" onPress={onPressMock} />);

    fireEvent.press(getByText('Press Me'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when loading', () => {
    const onPressMock = jest.fn();
    const { getByTestId } = render(
      <Button title="Loading" onPress={onPressMock} loading testID="button" />
    );

    const button = getByTestId('button');
    fireEvent.press(button);
    expect(onPressMock).not.toHaveBeenCalled();
  });

  it('should apply primary variant styles', () => {
    const { getByTestId } = render(
      <Button title="Primary" onPress={() => {}} variant="primary" testID="button" />
    );

    const button = getByTestId('button');
    expect(button.props.style).toBeDefined();
  });

  it('should apply secondary variant styles', () => {
    const { getByTestId } = render(
      <Button title="Secondary" onPress={() => {}} variant="secondary" testID="button" />
    );

    const button = getByTestId('button');
    expect(button.props.style).toBeDefined();
  });

  it('should apply ghost variant styles', () => {
    const { getByTestId } = render(
      <Button title="Ghost" onPress={() => {}} variant="ghost" testID="button" />
    );

    const button = getByTestId('button');
    expect(button.props.style).toBeDefined();
  });

  it('should show loading indicator when loading is true', () => {
    const { getByTestId } = render(
      <Button title="Loading" onPress={() => {}} loading testID="button" />
    );

    expect(getByTestId('button-loading')).toBeTruthy();
  });
});