import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { Question } from '../../types/argo';
import { questionService } from '../../services/questionService';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../../components/common/Button';
import BountyDisplay from '../../components/features/BountyDisplay';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants';
import { t } from '../../locales';

export default function QuestionDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();

  const [question, setQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadQuestion();
    }
  }, [id]);

  const loadQuestion = async () => {
    try {
      setLoading(true);
      const result = await questionService.getQuestionById(id);
      if (result) {
        setQuestion(result);
        // Set the current user's vote if they already voted
        if (result.currentUserVote) {
          setSelectedOptionId(result.currentUserVote);
        }
      } else {
        Alert.alert(t('common.error'), t('question.notFound'));
        router.back();
      }
    } catch (error) {
      console.error('Failed to load question:', error);
      Alert.alert(t('common.error'), t('errors.loadError'));
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (optionId: string) => {
    if (!isAuthenticated) {
      Alert.alert(
        t('auth.loginRequired'),
        t('auth.loginRequiredMessage'),
        [
          {
            text: t('common.confirm'),
            onPress: () => router.push('/(auth)/login'),
          },
        ]
      );
      return;
    }

    if (!question || !user) return;

    // Check if user already voted
    if (selectedOptionId) {
      Alert.alert(t('common.error'), t('vote.alreadyVoted'));
      return;
    }

    // Check if user is trying to vote on their own question
    if (question.userId === user.userId) {
      Alert.alert(t('common.error'), t('vote.cannotVoteOwnQuestion'));
      return;
    }

    // Check if question is still active
    if (question.status !== 'active') {
      Alert.alert(t('common.error'), t('vote.questionExpired'));
      return;
    }

    const selectedOption = question.options.find(opt => opt.id === optionId);
    if (!selectedOption) return;

    Alert.alert(
      t('voting.confirmVote'),
      t('voting.voteFor', { option: selectedOption.text }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: () => submitVote(optionId),
        },
      ]
    );
  };

  const submitVote = async (optionId: string) => {
    if (!question || !user) return;

    setVoting(true);
    try {
      await questionService.voteOnQuestion(question.id, optionId, user.userId);

      // Update local state
      setSelectedOptionId(optionId);

      // Refresh question data to get updated vote counts
      await loadQuestion();

      Alert.alert(t('common.success'), t('voting.voteSubmitted'));
    } catch (error) {
      console.error('Vote error:', error);
      Alert.alert(t('common.error'), t('voting.voteFailed'));
    } finally {
      setVoting(false);
    }
  };

  const formatTimeRemaining = (endTime: Date) => {
    const now = new Date();
    const diff = endTime.getTime() - now.getTime();

    if (diff <= 0) {
      return t('time.expired');
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `${hours}${t('time.hours')} ${minutes}${t('time.minutes')} ${t('time.remaining')}`;
    } else {
      return `${minutes}${t('time.minutes')} ${t('time.remaining')}`;
    }
  };

  const getVotePercentage = (optionVotes: number, totalVotes: number) => {
    if (totalVotes === 0) return 0;
    return Math.round((optionVotes / totalVotes) * 100);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>{t('common.loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!question) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{t('question.notFound')}</Text>
          <Button title={t('common.back')} onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const isExpired = question.status !== 'active';
  const hasVoted = !!selectedOptionId;
  const isOwnQuestion = user?.userId === question.userId;

  return (
    <>
      <Stack.Screen
        options={{
          title: t('question.details'),
          headerBackTitle: t('common.back')
        }}
      />
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Question Info */}
        <View style={styles.questionCard}>
          <View style={styles.questionHeader}>
            <View style={styles.questionMeta}>
              <Text style={styles.questionStatus}>
                {isExpired ? t('question.expired') : formatTimeRemaining(question.endTime)}
              </Text>
              <BountyDisplay amount={question.bounty} variant="small" />
            </View>
          </View>

          <Text style={styles.questionTitle}>{question.title}</Text>

          {question.description && (
            <Text style={styles.questionDescription}>{question.description}</Text>
          )}

          <View style={styles.voteInfo}>
            <Text style={styles.voteCount}>
              {t('question.totalVotes')}: {question.totalVotes}
            </Text>
          </View>
        </View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          <Text style={styles.sectionTitle}>{t('question.options')}</Text>

          {question.options.map((option, index) => {
            const percentage = getVotePercentage(option.votes, question.totalVotes);
            const isSelected = selectedOptionId === option.id;
            const isWinning = question.totalVotes > 0 && option.votes === Math.max(...question.options.map(o => o.votes));

            return (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionCard,
                  isSelected && styles.selectedOption,
                  isWinning && hasVoted && styles.winningOption,
                ]}
                onPress={() => !hasVoted && !isExpired && !isOwnQuestion && handleVote(option.id)}
                disabled={voting || hasVoted || isExpired || isOwnQuestion}
              >
                <View style={styles.optionContent}>
                  <View style={styles.optionHeader}>
                    <Text style={styles.optionText}>{option.text}</Text>
                    {isSelected && (
                      <Text style={styles.votedLabel}>{t('voting.voted')}</Text>
                    )}
                  </View>

                  {/* Vote Progress Bar */}
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${percentage}%` },
                          isWinning && styles.winningProgressFill,
                        ]}
                      />
                    </View>
                    <Text style={styles.percentageText}>{percentage}%</Text>
                  </View>

                  <Text style={styles.voteCountText}>
                    {option.votes} {t('question.votes')}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Vote Button */}
        {!hasVoted && !isExpired && !isOwnQuestion && isAuthenticated && (
          <View style={styles.voteButtonContainer}>
            <Text style={styles.voteInstruction}>
              {t('voting.selectOption')}
            </Text>
          </View>
        )}

        {/* Status Messages */}
        {isOwnQuestion && (
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>{t('question.ownQuestion')}</Text>
          </View>
        )}

        {isExpired && (
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>{t('question.votingClosed')}</Text>
          </View>
        )}

        {!isAuthenticated && (
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>{t('auth.loginRequiredMessage')}</Text>
            <Button
              title={t('auth.login')}
              onPress={() => router.push('/(auth)/login')}
              variant="primary"
            />
          </View>
        )}
      </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...Typography.body,
    color: Colors.gray600,
    marginTop: Spacing.md,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  errorText: {
    ...Typography.h3,
    color: Colors.gray600,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  questionCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginTop: Spacing.md,
    shadowColor: Colors.gray900,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  questionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  questionStatus: {
    ...Typography.captionSmall,
    color: Colors.gray500,
    backgroundColor: Colors.gray100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  questionTitle: {
    ...Typography.h3,
    color: Colors.gray900,
    marginBottom: Spacing.sm,
  },
  questionDescription: {
    ...Typography.body,
    color: Colors.gray700,
    marginBottom: Spacing.md,
    lineHeight: 24,
  },
  voteInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  voteCount: {
    ...Typography.bodySmall,
    color: Colors.gray600,
  },
  optionsContainer: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.gray900,
    marginBottom: Spacing.md,
  },
  optionCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.gray200,
    shadowColor: Colors.gray900,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedOption: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '08',
  },
  winningOption: {
    borderColor: Colors.success,
    backgroundColor: Colors.success + '08',
  },
  optionContent: {
    flex: 1,
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  optionText: {
    ...Typography.body,
    color: Colors.gray900,
    flex: 1,
  },
  votedLabel: {
    ...Typography.captionSmall,
    color: Colors.primary,
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    fontWeight: '600',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.gray200,
    borderRadius: 4,
    marginRight: Spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  winningProgressFill: {
    backgroundColor: Colors.success,
  },
  percentageText: {
    ...Typography.captionSmall,
    color: Colors.gray600,
    fontWeight: '600',
    minWidth: 35,
    textAlign: 'right',
  },
  voteCountText: {
    ...Typography.captionSmall,
    color: Colors.gray500,
  },
  voteButtonContainer: {
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  voteInstruction: {
    ...Typography.body,
    color: Colors.gray600,
    textAlign: 'center',
  },
  statusContainer: {
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  statusText: {
    ...Typography.body,
    color: Colors.gray600,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
});