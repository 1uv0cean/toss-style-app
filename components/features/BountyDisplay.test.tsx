import React from 'react';
import { render } from '@testing-library/react-native';
import BountyDisplay from './BountyDisplay';
import { setLocale } from '../../locales';

describe('BountyDisplay', () => {
  beforeEach(() => {
    setLocale('ko');
  });

  it('should display bounty amount correctly', () => {
    const { getByText } = render(<BountyDisplay amount={1000} />);
    expect(getByText('1,000원')).toBeTruthy();
  });

  it('should display large bounty amounts correctly', () => {
    const { getByText } = render(<BountyDisplay amount={50000} />);
    expect(getByText('50,000원')).toBeTruthy();
  });

  it('should show bounty icon by default', () => {
    const { getByTestId } = render(<BountyDisplay amount={1000} testID="bounty-display" />);
    expect(getByTestId('bounty-icon')).toBeTruthy();
  });

  it('should hide bounty icon when showIcon is false', () => {
    const { queryByTestId } = render(
      <BountyDisplay amount={1000} showIcon={false} testID="bounty-display" />
    );
    expect(queryByTestId('bounty-icon')).toBeNull();
  });

  it('should apply small variant styles', () => {
    const { getByTestId } = render(
      <BountyDisplay amount={1000} variant="small" testID="bounty-display" />
    );
    const display = getByTestId('bounty-display');
    expect(display.props.style).toBeDefined();
  });

  it('should apply large variant styles', () => {
    const { getByTestId } = render(
      <BountyDisplay amount={1000} variant="large" testID="bounty-display" />
    );
    const display = getByTestId('bounty-display');
    expect(display.props.style).toBeDefined();
  });

  it('should show currency symbol correctly', () => {
    const { getByText } = render(<BountyDisplay amount={1000} />);
    expect(getByText('1,000원')).toBeTruthy();
  });

  it('should support custom currency', () => {
    const { getByText } = render(<BountyDisplay amount={1000} currency="USD" />);
    expect(getByText('$1,000.00')).toBeTruthy();
  });

  it('should show label when provided', () => {
    const { getByText } = render(
      <BountyDisplay amount={1000} label="총 상금" />
    );
    expect(getByText('총 상금')).toBeTruthy();
  });

  it('should handle zero amount', () => {
    const { getByText } = render(<BountyDisplay amount={0} />);
    expect(getByText('0원')).toBeTruthy();
  });

  it('should apply primary color theme', () => {
    const { getByTestId } = render(
      <BountyDisplay amount={1000} color="primary" testID="bounty-display" />
    );
    const display = getByTestId('bounty-display');
    expect(display.props.style).toBeDefined();
  });

  it('should apply success color theme', () => {
    const { getByTestId } = render(
      <BountyDisplay amount={1000} color="success" testID="bounty-display" />
    );
    const display = getByTestId('bounty-display');
    expect(display.props.style).toBeDefined();
  });

  it('should show trending indicator when provided', () => {
    const { getByTestId } = render(
      <BountyDisplay amount={1000} trending="up" testID="bounty-display" />
    );
    expect(getByTestId('trending-indicator')).toBeTruthy();
  });

  it('should be accessible', () => {
    const { getByTestId } = render(
      <BountyDisplay amount={1000} testID="bounty-display" />
    );
    const display = getByTestId('bounty-display');
    expect(display.props.accessibilityLabel).toContain('1,000원');
  });
});