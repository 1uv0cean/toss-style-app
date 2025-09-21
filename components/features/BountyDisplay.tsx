import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { getCurrentLocale } from '../../locales';

interface BountyDisplayProps {
  amount: number;
  currency?: 'KRW' | 'USD' | 'JPY';
  variant?: 'small' | 'medium' | 'large';
  color?: 'default' | 'primary' | 'success' | 'warning';
  showIcon?: boolean;
  label?: string;
  trending?: 'up' | 'down' | 'neutral';
  testID?: string;
}

const BountyDisplay: React.FC<BountyDisplayProps> = ({
  amount,
  currency = 'KRW',
  variant = 'medium',
  color = 'default',
  showIcon = true,
  label,
  trending,
  testID,
}) => {
  const locale = getCurrentLocale();

  const formatAmount = (value: number) => {
    switch (currency) {
      case 'USD':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(value);
      case 'JPY':
        return new Intl.NumberFormat('ja-JP', {
          style: 'currency',
          currency: 'JPY',
        }).format(value);
      case 'KRW':
      default:
        return new Intl.NumberFormat('ko-KR').format(value) + '원';
    }
  };

  const getContainerStyle = () => {
    const baseStyle = [
      styles.container,
      styles[`${variant}Container`],
      styles[`${color}Container`],
    ];
    return baseStyle.filter(Boolean);
  };

  const getAmountStyle = () => {
    const baseStyle = [
      styles.amount,
      styles[`${variant}Amount`],
      styles[`${color}Amount`],
    ];
    return baseStyle.filter(Boolean);
  };

  const getLabelStyle = () => {
    const baseStyle = [
      styles.label,
      styles[`${variant}Label`],
      styles[`${color}Label`],
    ];
    return baseStyle.filter(Boolean);
  };

  const getTrendingIcon = () => {
    switch (trending) {
      case 'up':
        return '↗️';
      case 'down':
        return '↘️';
      case 'neutral':
        return '→';
      default:
        return null;
    }
  };

  const getBountyIcon = () => {
    return '💰';
  };

  const getAccessibilityLabel = () => {
    const formattedAmount = formatAmount(amount);
    if (label) {
      return `${label} ${formattedAmount}`;
    }
    return `보상금 ${formattedAmount}`;
  };

  return (
    <View
      style={getContainerStyle()}
      testID={testID}
      accessibilityLabel={getAccessibilityLabel()}
      accessibilityRole="text"
    >
      {label && (
        <Text style={getLabelStyle()}>{label}</Text>
      )}

      <View style={styles.amountContainer}>
        {showIcon && (
          <Text style={styles.icon} testID="bounty-icon">
            {getBountyIcon()}
          </Text>
        )}

        <Text style={getAmountStyle()}>
          {formatAmount(amount)}
        </Text>

        {trending && (
          <Text style={styles.trending} testID="trending-indicator">
            {getTrendingIcon()}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },

  // Container variants
  smallContainer: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  mediumContainer: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  largeContainer: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },

  // Container colors
  defaultContainer: {},
  primaryContainer: {
    backgroundColor: Colors.primary + '10',
    borderRadius: 8,
  },
  successContainer: {
    backgroundColor: Colors.success + '10',
    borderRadius: 8,
  },
  warningContainer: {
    backgroundColor: Colors.warning + '10',
    borderRadius: 8,
  },

  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  amount: {
    fontWeight: '700',
    textAlign: 'center',
  },

  // Amount variants
  smallAmount: {
    ...Typography.bodySmall,
  },
  mediumAmount: {
    ...Typography.h4,
  },
  largeAmount: {
    ...Typography.h2,
  },

  // Amount colors
  defaultAmount: {
    color: Colors.gray900,
  },
  primaryAmount: {
    color: Colors.primary,
  },
  successAmount: {
    color: Colors.success,
  },
  warningAmount: {
    color: Colors.warning,
  },

  label: {
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },

  // Label variants
  smallLabel: {
    ...Typography.captionSmall,
  },
  mediumLabel: {
    ...Typography.caption,
  },
  largeLabel: {
    ...Typography.body,
  },

  // Label colors
  defaultLabel: {
    color: Colors.gray600,
  },
  primaryLabel: {
    color: Colors.primary,
  },
  successLabel: {
    color: Colors.success,
  },
  warningLabel: {
    color: Colors.warning,
  },

  icon: {
    fontSize: 16,
    marginRight: Spacing.xs,
  },

  trending: {
    fontSize: 14,
    marginLeft: Spacing.xs,
  },
});

export default BountyDisplay;