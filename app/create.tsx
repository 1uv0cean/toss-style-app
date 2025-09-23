import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { CreateQuestionRequest, QuestionOption } from '../types/argo';
import { questionService } from '../services/questionService';
import Button from '../components/common/Button';
import BountyDisplay from '../components/features/BountyDisplay';
import { Colors, Typography, Spacing, BorderRadius } from '../constants';
import { t } from '../locales';
import { useAuth } from '../contexts/AuthContext';
import { mapErrorToLocaleKey } from '../utils/errorMapping';

interface CreateQuestionForm {
  title: string;
  description: string;
  options: Omit<QuestionOption, 'id' | 'votes' | 'voters'>[];
  bounty: number;
  duration: number;
  category: string;
}

const BOUNTY_OPTIONS = [500, 1000, 2000, 3000, 5000];
const DURATION_OPTIONS = [
  { value: 1, label: '1시간' },
  { value: 3, label: '3시간' },
  { value: 6, label: '6시간' },
  { value: 12, label: '12시간' },
  { value: 24, label: '24시간' },
];
const CATEGORY_OPTIONS = [
  { value: 'FASHION', label: 'categories.fashion' },
  { value: 'FOOD', label: 'categories.food' },
  { value: 'LIFESTYLE', label: 'categories.lifestyle' },
  { value: 'CAREER', label: 'categories.career' },
  { value: 'ENTERTAINMENT', label: 'categories.entertainment' },
  { value: 'SHOPPING', label: 'categories.shopping' },
  { value: 'OTHER', label: 'categories.other' },
];

export default function CreateQuestionScreen() {
  const { isAuthenticated, isLoading } = useAuth();
  const [form, setForm] = useState<CreateQuestionForm>({
    title: '',
    description: '',
    options: [{ text: '' }, { text: '' }],
    bounty: 1000,
    duration: 3,
    category: 'OTHER',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      Alert.alert(
        t('auth.loginRequired'),
        t('auth.loginRequiredMessage'),
        [
          {
            text: t('common.confirm'),
            onPress: () => router.replace('/(auth)/login'),
          },
        ]
      );
    }
  }, [isAuthenticated, isLoading]);

  const updateField = <K extends keyof CreateQuestionForm>(
    field: K,
    value: CreateQuestionForm[K]
  ) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const updateOption = (index: number, text: string) => {
    const newOptions = [...form.options];
    newOptions[index] = { text };
    updateField('options', newOptions);
  };

  const addOption = () => {
    if (form.options.length < 4) {
      updateField('options', [...form.options, { text: '' }]);
    }
  };

  const removeOption = (index: number) => {
    if (form.options.length > 2) {
      const newOptions = form.options.filter((_, i) => i !== index);
      updateField('options', newOptions);
    }
  };

  const validateForm = (): boolean => {
    if (!form.title.trim()) {
      Alert.alert(t('common.error'), t('question.titleRequired'));
      return false;
    }

    const validOptions = form.options.filter(opt => opt.text.trim());
    if (validOptions.length < 2) {
      Alert.alert(t('common.error'), t('question.optionsRequired'));
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      Alert.alert(
        t('auth.loginRequired'),
        t('auth.loginRequiredMessage'),
        [
          {
            text: t('common.confirm'),
            onPress: () => router.replace('/(auth)/login'),
          },
        ]
      );
      return;
    }

    if (!validateForm()) return;

    setLoading(true);
    try {
      const validOptions = form.options.filter(opt => opt.text.trim());

      const request: CreateQuestionRequest = {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        options: validOptions,
        bounty: form.bounty,
        duration: form.duration,
        category: form.category,
      };

      await questionService.createQuestion(request);

      Alert.alert(
        t('common.success'),
        t('question.createSuccess'),
        [{ text: t('common.confirm'), onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Create question error:', error);
      const errorMessage = error instanceof Error ? error.message : t('errors.unknownError');
      const errorKey = mapErrorToLocaleKey(errorMessage);
      Alert.alert(
        t('question.createFailed'),
        t(errorKey)
      );
    } finally {
      setLoading(false);
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backButton}>{t('common.back')}</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{t('question.createQuestion')}</Text>
      <View style={styles.headerSpace} />
    </View>
  );

  const renderTitleSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('question.title')}</Text>
      <TextInput
        style={styles.textInput}
        value={form.title}
        onChangeText={(text) => updateField('title', text)}
        placeholder={t('question.titlePlaceholder')}
        multiline
        maxLength={100}
      />
      <Text style={styles.characterCount}>{form.title.length}/100</Text>
    </View>
  );

  const renderDescriptionSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('question.description')}</Text>
      <TextInput
        style={[styles.textInput, styles.textArea]}
        value={form.description}
        onChangeText={(text) => updateField('description', text)}
        placeholder={t('question.descriptionPlaceholder')}
        multiline
        maxLength={300}
      />
      <Text style={styles.characterCount}>{form.description.length}/300</Text>
    </View>
  );

  const renderOptionsSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('question.options')}</Text>
      {form.options.map((option, index) => (
        <View key={index} style={styles.optionContainer}>
          <TextInput
            style={[styles.textInput, styles.optionInput]}
            value={option.text}
            onChangeText={(text) => updateOption(index, text)}
            placeholder={`선택지 ${index + 1}`}
            maxLength={50}
          />
          {form.options.length > 2 && (
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => removeOption(index)}
            >
              <Text style={styles.removeButtonText}>×</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      {form.options.length < 4 && (
        <TouchableOpacity style={styles.addButton} onPress={addOption}>
          <Text style={styles.addButtonText}>+ {t('question.addOption')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderBountySection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('question.setBounty')}</Text>
      <Text style={styles.sectionDescription}>
        {t('question.bountyDescription')}
      </Text>

      <View style={styles.bountyContainer}>
        {BOUNTY_OPTIONS.map((amount) => (
          <TouchableOpacity
            key={amount}
            style={[
              styles.bountyOption,
              form.bounty === amount && styles.bountyOptionSelected,
            ]}
            onPress={() => updateField('bounty', amount)}
          >
            <BountyDisplay
              amount={amount}
              variant="small"
              showIcon={false}
              color={form.bounty === amount ? 'primary' : 'default'}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderCategorySection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('question.category')}</Text>
      <Text style={styles.sectionDescription}>
        {t('question.categoryDescription')}
      </Text>

      <View style={styles.categoryContainer}>
        {CATEGORY_OPTIONS.map((category) => (
          <TouchableOpacity
            key={category.value}
            style={[
              styles.categoryOption,
              form.category === category.value && styles.categoryOptionSelected,
            ]}
            onPress={() => updateField('category', category.value)}
          >
            <Text
              style={[
                styles.categoryText,
                form.category === category.value && styles.categoryTextSelected,
              ]}
            >
              {t(category.label)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderDurationSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('question.setDuration')}</Text>
      <Text style={styles.sectionDescription}>
        {t('question.durationDescription')}
      </Text>

      <View style={styles.durationContainer}>
        {DURATION_OPTIONS.map((duration) => (
          <TouchableOpacity
            key={duration.value}
            style={[
              styles.durationOption,
              form.duration === duration.value && styles.durationOptionSelected,
            ]}
            onPress={() => updateField('duration', duration.value)}
          >
            <Text
              style={[
                styles.durationText,
                form.duration === duration.value && styles.durationTextSelected,
              ]}
            >
              {duration.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {renderHeader()}

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {renderTitleSection()}
          {renderDescriptionSection()}
          {renderOptionsSection()}
          {renderCategorySection()}
          {renderBountySection()}
          {renderDurationSection()}

          <View style={styles.bottomSpace} />
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title={loading ? t('common.loading') : t('question.publish')}
            onPress={handleSubmit}
            variant="primary"
            loading={loading}
            disabled={loading}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
  },
  header: {
    backgroundColor: Colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray200,
  },
  backButton: {
    ...Typography.body,
    color: Colors.primary,
    fontWeight: '600',
  },
  headerTitle: {
    ...Typography.h4,
    color: Colors.gray900,
  },
  headerSpace: {
    width: 50, // Same width as back button for centering
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: Colors.white,
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.gray900,
    marginBottom: Spacing.sm,
  },
  sectionDescription: {
    ...Typography.bodySmall,
    color: Colors.gray600,
    marginBottom: Spacing.md,
  },
  textInput: {
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingTop: 0,
    paddingBottom: 0,
    height: 48,
    ...Typography.body,
    color: Colors.gray900,
    backgroundColor: Colors.white,
    textAlignVertical: 'center',
    includeFontPadding: false,
    lineHeight: undefined,
  },
  textArea: {
    minHeight: 80,
    height: 80,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    textAlignVertical: 'top',
  },
  characterCount: {
    ...Typography.captionSmall,
    color: Colors.gray500,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  optionInput: {
    flex: 1,
    height: 48,
  },
  removeButton: {
    marginLeft: Spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  addButton: {
    borderWidth: 1,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  addButtonText: {
    ...Typography.body,
    color: Colors.primary,
    fontWeight: '600',
  },
  bountyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  bountyOption: {
    flex: 1,
    minWidth: 80,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  bountyOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight + '10',
  },
  durationContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  durationOption: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.white,
  },
  durationOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  durationText: {
    ...Typography.bodySmall,
    color: Colors.gray700,
    fontWeight: '500',
  },
  durationTextSelected: {
    color: Colors.white,
    fontWeight: '600',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  categoryOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.white,
    minWidth: 80,
    alignItems: 'center',
  },
  categoryOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  categoryText: {
    ...Typography.bodySmall,
    color: Colors.gray700,
    fontWeight: '500',
  },
  categoryTextSelected: {
    color: Colors.white,
    fontWeight: '600',
  },
  bottomSpace: {
    height: 100,
  },
  footer: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.gray200,
  },
});