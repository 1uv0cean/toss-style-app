import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';

import { Question } from '../types/argo';
import { useQuestions } from '../hooks/useQuestions';
import { questionService } from '../services/questionService';
import QuestionCard from '../components/features/QuestionCard';
import Button from '../components/common/Button';
import { Colors, Typography, Spacing } from '../constants';
import { t } from '../locales';
import { useAuthCheck } from '../hooks/useAuthCheck';

const CATEGORIES = [
  { id: 'all', name: t('categories.all') },
  { id: 'food', name: t('categories.food') },
  { id: 'fashion', name: t('categories.fashion') },
  { id: 'lifestyle', name: t('categories.lifestyle') },
  { id: 'career', name: t('categories.career') },
];

export default function HomeScreen() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { requireAuth } = useAuthCheck();

  const {
    questions,
    loading,
    error,
    hasMore,
    refresh,
    loadMore,
  } = useQuestions({
    fetchFn: questionService.getQuestions,
    category: selectedCategory,
  });

  const handleQuestionPress = (question: Question) => {
    requireAuth(() => {
      router.push(`/question/${question.id}`);
    });
  };

  const handleCreatePress = () => {
    requireAuth(() => {
      router.push('/create');
    });
  };

  const handleCategoryPress = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  // Refresh when screen comes into focus (e.g., when returning from create question)
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>ARGO</Text>
        <Text style={styles.subtitle}>{t('messages.helpOthers')}</Text>
      </View>

      <Button
        title={t('question.createQuestion')}
        onPress={handleCreatePress}
        variant="primary"
      />
    </View>
  );

  const renderCategoryFilter = () => (
    <View style={styles.categoryContainer}>
      <FlatList
        data={CATEGORIES}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.categoryList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.categoryButton,
              selectedCategory === item.id && styles.categoryButtonActive,
            ]}
            onPress={() => handleCategoryPress(item.id)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === item.id && styles.categoryTextActive,
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );

  const renderQuestionItem = ({ item }: { item: Question }) => (
    <QuestionCard question={item} onPress={handleQuestionPress} />
  );

  const renderLoadingFooter = () => {
    if (!hasMore) return null;

    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>{t('messages.emptyQuestions')}</Text>
      <Text style={styles.emptyDescription}>
        {t('messages.createFirstQuestion')}
      </Text>
      <Button
        title={t('question.createQuestion')}
        onPress={handleCreatePress}
        variant="primary"
      />
    </View>
  );

  const renderError = () => (
    <View style={styles.errorState}>
      <Text style={styles.errorTitle}>{t('common.error')}</Text>
      <Text style={styles.errorDescription}>
        {error?.message || t('errors.unknownError')}
      </Text>
      <Button
        title={t('common.retry')}
        onPress={refresh}
        variant="secondary"
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <FlatList
        data={questions}
        renderItem={renderQuestionItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={() => (
          <>
            {renderHeader()}
            {renderCategoryFilter()}
          </>
        )}
        ListEmptyComponent={loading ? null : error ? renderError() : renderEmptyState()}
        ListFooterComponent={renderLoadingFooter()}
        refreshControl={
          <RefreshControl
            refreshing={loading && questions.length === 0}
            onRefresh={refresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={questions.length === 0 ? styles.emptyContainer : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray200,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    ...Typography.h1,
    color: Colors.gray900,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.gray600,
  },
  categoryContainer: {
    backgroundColor: Colors.white,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray200,
  },
  categoryList: {
    paddingHorizontal: Spacing.lg,
  },
  categoryButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    marginRight: Spacing.sm,
    backgroundColor: Colors.gray100,
  },
  categoryButtonActive: {
    backgroundColor: Colors.primary,
  },
  categoryText: {
    ...Typography.bodySmall,
    color: Colors.gray700,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  loadingFooter: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  emptyTitle: {
    ...Typography.h3,
    color: Colors.gray800,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  emptyDescription: {
    ...Typography.body,
    color: Colors.gray600,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  errorTitle: {
    ...Typography.h3,
    color: Colors.error,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  errorDescription: {
    ...Typography.body,
    color: Colors.gray600,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
});