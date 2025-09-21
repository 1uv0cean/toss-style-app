import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { QuestionOption } from '../../types/argo';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants';
import { t } from '../../locales';

interface VoteButtonProps {
  option: QuestionOption;
  onVote: (option: QuestionOption) => void;
  currentUserId?: string;
  disabled?: boolean;
  loading?: boolean;
  percentage?: number;
  variant?: 'small' | 'medium' | 'large';
  testID?: string;
}

const VoteButton: React.FC<VoteButtonProps> = ({
  option,
  onVote,
  currentUserId,
  disabled = false,
  loading = false,
  percentage,
  variant = 'medium',
  testID,
}) => {
  const hasVoted = currentUserId ? option.voters.includes(currentUserId) : false;
  const isDisabled = disabled || loading;

  const handlePress = () => {
    if (!isDisabled) {
      onVote(option);
    }
  };

  const getButtonStyle = () => {
    const baseStyle = [
      styles.container,
      styles[`${variant}Container`],
      hasVoted && styles.votedContainer,
      isDisabled && styles.disabledContainer,
    ];
    return baseStyle.filter(Boolean);
  };

  const getTextStyle = () => {
    const baseStyle = [
      styles.text,
      styles[`${variant}Text`],
      hasVoted && styles.votedText,
      isDisabled && styles.disabledText,
    ];
    return baseStyle.filter(Boolean);
  };

  const getVoteCountStyle = () => {
    const baseStyle = [
      styles.voteCount,
      hasVoted && styles.votedVoteCount,
      isDisabled && styles.disabledVoteCount,
    ];
    return baseStyle.filter(Boolean);
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={handlePress}
      disabled={isDisabled}
      activeOpacity={0.7}
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{
        selected: hasVoted,
        disabled: isDisabled,
      }}
      accessibilityLabel={`${option.text}에 투표`}
    >
      {/* Option Image */}
      {option.image && (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: option.image }}
            style={styles.optionImage}
            testID="option-image"
            resizeMode="cover"
          />
        </View>
      )}

      {/* Content */}
      <View style={styles.content}>
        <Text style={getTextStyle()} numberOfLines={2}>
          {option.text}
        </Text>

        {/* Vote Count and Status */}
        <View style={styles.footer}>
          <Text style={getVoteCountStyle()}>
            {option.votes}{t('question.votes')}
          </Text>

          {percentage !== undefined && (
            <Text style={styles.percentage}>{percentage}%</Text>
          )}

          {hasVoted && (
            <Text style={styles.votedStatus}>{t('voting.voted')}</Text>
          )}
        </View>
      </View>

      {/* Loading Indicator */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            color={Colors.primary}
            size="small"
            testID="vote-loading"
          />
        </View>
      )}

      {/* Vote Percentage Bar */}
      {percentage !== undefined && (
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressBar,
              {
                width: `${percentage}%`,
                backgroundColor: hasVoted ? Colors.primary : Colors.gray300,
              },
            ]}
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.gray200,
    overflow: 'hidden',
    position: 'relative',
  },

  // Container variants
  smallContainer: {
    padding: Spacing.sm,
    minHeight: 60,
  },
  mediumContainer: {
    padding: Spacing.md,
    minHeight: 80,
  },
  largeContainer: {
    padding: Spacing.lg,
    minHeight: 100,
  },

  votedContainer: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight + '10', // 10% opacity
  },

  disabledContainer: {
    opacity: 0.6,
  },

  imageContainer: {
    width: '100%',
    height: 120,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },

  optionImage: {
    width: '100%',
    height: '100%',
  },

  content: {
    flex: 1,
  },

  text: {
    ...Typography.body,
    color: Colors.gray800,
    marginBottom: Spacing.xs,
  },

  // Text variants
  smallText: {
    ...Typography.bodySmall,
  },
  mediumText: {
    ...Typography.body,
  },
  largeText: {
    ...Typography.bodyLarge,
  },

  votedText: {
    color: Colors.primary,
    fontWeight: '600',
  },

  disabledText: {
    color: Colors.gray500,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },

  voteCount: {
    ...Typography.caption,
    color: Colors.gray600,
    fontWeight: '600',
  },

  votedVoteCount: {
    color: Colors.primary,
  },

  disabledVoteCount: {
    color: Colors.gray400,
  },

  percentage: {
    ...Typography.caption,
    color: Colors.gray600,
    fontWeight: '700',
  },

  votedStatus: {
    ...Typography.captionSmall,
    color: Colors.primary,
    fontWeight: '600',
  },

  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.white + '80', // 50% opacity
    justifyContent: 'center',
    alignItems: 'center',
  },

  progressContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: Colors.gray100,
  },

  progressBar: {
    height: '100%',
    borderRadius: 1.5,
  },
});

export default VoteButton;