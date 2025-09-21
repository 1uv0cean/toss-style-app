import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Question } from '../../types/argo';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants';
import { t } from '../../locales';

interface QuestionCardProps {
  question: Question;
  onPress: (question: Question) => void;
  testID?: string;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, onPress, testID }) => {
  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('ko-KR').format(amount) + '원';
  };

  const getTimeRemaining = () => {
    const now = new Date();
    const endTime = new Date(question.endTime);
    const diffMs = endTime.getTime() - now.getTime();

    if (diffMs <= 0) return t('time.expired');

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      const hourText = hours === 1 ? t('time.hour') : t('time.hours');
      const minuteText = minutes === 1 ? t('time.minute') : t('time.minutes');
      return `${hours}${hourText} ${minutes}${minuteText} ${t('time.remaining')}`;
    }
    const minuteText = minutes === 1 ? t('time.minute') : t('time.minutes');
    return `${minutes}${minuteText} ${t('time.remaining')}`;
  };

  const getStatusColor = () => {
    switch (question.status) {
      case 'active':
        return Colors.success;
      case 'expired':
        return Colors.gray400;
      case 'completed':
        return Colors.primary;
      default:
        return Colors.gray400;
    }
  };

  const getStatusText = () => {
    switch (question.status) {
      case 'active':
        return t('question.active');
      case 'expired':
        return t('question.expired');
      case 'completed':
        return t('question.completed');
      default:
        return t('common.error');
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(question)}
      testID={testID}
      activeOpacity={0.7}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.statusContainer}>
          <View style={[styles.statusIndicator, { backgroundColor: getStatusColor() }]} testID="status-indicator" />
          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>
        <Text style={styles.bounty}>{formatPrice(question.bounty)}</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {question.title}
        </Text>
        {question.description && (
          <Text style={styles.description} numberOfLines={2}>
            {question.description}
          </Text>
        )}
      </View>

      {/* Options Preview */}
      <View style={styles.optionsContainer}>
        {question.options.slice(0, 2).map((option) => (
          <View key={option.id} style={styles.optionPreview}>
            <Text style={styles.optionText} numberOfLines={1}>
              {option.text}
            </Text>
            <Text style={styles.optionVotes}>{option.votes}{t('question.votes')}</Text>
          </View>
        ))}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.totalVotes}>{question.totalVotes}{t('question.votes')}</Text>
        <Text style={styles.timeRemaining} testID="time-remaining">
          {getTimeRemaining()}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginVertical: Spacing.sm,
    marginHorizontal: Spacing.lg,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  statusText: {
    ...Typography.captionSmall,
    color: Colors.gray600,
  },
  bounty: {
    ...Typography.h4,
    color: Colors.primary,
    fontWeight: '700',
  },
  content: {
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.h3,
    color: Colors.gray900,
    marginBottom: Spacing.xs,
  },
  description: {
    ...Typography.body,
    color: Colors.gray700,
  },
  optionsContainer: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  optionPreview: {
    flex: 1,
    backgroundColor: Colors.gray50,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionText: {
    ...Typography.bodySmall,
    color: Colors.gray800,
    flex: 1,
  },
  optionVotes: {
    ...Typography.captionSmall,
    color: Colors.gray600,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalVotes: {
    ...Typography.caption,
    color: Colors.gray600,
    fontWeight: '600',
  },
  timeRemaining: {
    ...Typography.caption,
    color: Colors.gray500,
  },
});

export default QuestionCard;