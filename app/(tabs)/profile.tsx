import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors, Typography, Spacing } from '../../constants';
import { t } from '../../locales';
import Button from '../../components/common/Button';
import { userService, UserProfile, Transaction } from '../../services/userService';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ProfileScreen() {
  const { logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProfile = async () => {
    try {
      const profileData = await userService.getProfile();
      setProfile(profileData);

      const transactionData = await userService.getTransactions(10);
      setTransactions(transactionData.transactions);
    } catch (error) {
      console.error('Failed to load profile:', error);
      Alert.alert(t('common.error'), t('errors.loadError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfile();
  };

  const handleLogout = async () => {
    Alert.alert(
      t('auth.logout'),
      t('auth.logoutConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const handleWithdraw = () => {
    if (!profile || profile.balance <= 0) {
      Alert.alert(t('wallet.insufficientBalance'));
      return;
    }

    Alert.alert(
      t('wallet.withdraw'),
      `${t('wallet.withdrawConfirm')} ${profile.balance.toLocaleString()}원`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              await userService.requestWithdrawal(profile.balance);
              Alert.alert(t('common.success'), t('wallet.withdrawSuccess'));
              fetchProfile();
            } catch (error) {
              Alert.alert(t('common.error'), t('errors.withdrawError'));
            }
          },
        },
      ]
    );
  };

  const handleLanguageChange = async (selectedLanguage: 'ko' | 'en') => {
    try {
      await setLanguage(selectedLanguage);
    } catch (error) {
      Alert.alert(t('common.error'), 'Failed to change language');
    }
  };

  const formatAmount = (amount: number) => {
    return `${amount.toLocaleString()}원`;
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'VOTE_REWARD':
        return Colors.success;
      case 'QUESTION_CREATE':
      case 'WITHDRAWAL':
        return Colors.error;
      default:
        return Colors.gray600;
    }
  };

  const getTransactionSign = (type: string) => {
    switch (type) {
      case 'VOTE_REWARD':
      case 'DEPOSIT':
        return '+';
      case 'QUESTION_CREATE':
      case 'WITHDRAWAL':
        return '-';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t('navigation.profile')}</Text>
        </View>

        {profile && (
          <>
            {/* User Info */}
            <View style={styles.section}>
              <View style={styles.userInfo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {profile.username.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.userDetails}>
                  <Text style={styles.username}>{profile.username}</Text>
                  <Text style={styles.email}>{profile.email}</Text>
                </View>
              </View>
            </View>

            {/* Wallet Balance */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('wallet.balance')}</Text>
              <View style={styles.balanceCard}>
                <Text style={styles.balanceAmount}>
                  {formatAmount(profile.balance)}
                </Text>
                <View style={styles.balanceDetails}>
                  <View style={styles.balanceRow}>
                    <Text style={styles.balanceLabel}>{t('wallet.totalEarnings')}</Text>
                    <Text style={styles.balanceValue}>
                      {formatAmount(profile.totalEarnings)}
                    </Text>
                  </View>
                  <View style={styles.balanceRow}>
                    <Text style={styles.balanceLabel}>{t('wallet.totalSpent')}</Text>
                    <Text style={styles.balanceValue}>
                      {formatAmount(profile.totalSpent)}
                    </Text>
                  </View>
                </View>
                <Button
                  title={t('wallet.withdraw')}
                  onPress={handleWithdraw}
                  variant="primary"
                  disabled={profile.balance <= 0}
                />
              </View>
            </View>

            {/* Stats */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('profile.stats')}</Text>
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{profile.questionCount}</Text>
                  <Text style={styles.statLabel}>{t('profile.questionsAsked')}</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{profile.voteCount}</Text>
                  <Text style={styles.statLabel}>{t('profile.votescast')}</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{profile.winRate}%</Text>
                  <Text style={styles.statLabel}>{t('profile.winRate')}</Text>
                </View>
              </View>
            </View>

            {/* Language Settings */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('profile.language')}</Text>
              <View style={styles.languageOptions}>
                <TouchableOpacity
                  style={[
                    styles.languageOption,
                    language === 'ko' && styles.activeLanguageOption
                  ]}
                  onPress={() => handleLanguageChange('ko')}
                >
                  <Text style={[
                    styles.languageText,
                    language === 'ko' && styles.activeLanguageText
                  ]}>
                    한국어
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.languageOption,
                    language === 'en' && styles.activeLanguageOption
                  ]}
                  onPress={() => handleLanguageChange('en')}
                >
                  <Text style={[
                    styles.languageText,
                    language === 'en' && styles.activeLanguageText
                  ]}>
                    English
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Recent Transactions */}
            {transactions.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('wallet.recentTransactions')}</Text>
                <View style={styles.transactionsList}>
                  {transactions.map((transaction) => (
                    <View key={transaction.transactionId} style={styles.transactionItem}>
                      <View style={styles.transactionLeft}>
                        <Text style={styles.transactionType}>
                          {transaction.description}
                        </Text>
                        <Text style={styles.transactionDate}>
                          {new Date(transaction.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <Text style={[
                        styles.transactionAmount,
                        { color: getTransactionColor(transaction.type) }
                      ]}>
                        {getTransactionSign(transaction.type)}
                        {formatAmount(Math.abs(transaction.amount))}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Logout Button */}
            <View style={styles.section}>
              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutText}>{t('auth.logout')}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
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
  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray200,
  },
  title: {
    ...Typography.h2,
    color: Colors.gray900,
  },
  section: {
    backgroundColor: Colors.white,
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.gray900,
    marginBottom: Spacing.lg,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.lg,
  },
  avatarText: {
    ...Typography.h2,
    color: Colors.white,
  },
  userDetails: {
    flex: 1,
  },
  username: {
    ...Typography.h3,
    color: Colors.gray900,
    marginBottom: Spacing.xs,
  },
  email: {
    ...Typography.bodySmall,
    color: Colors.gray600,
  },
  balanceCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
  },
  balanceAmount: {
    ...Typography.h1,
    color: Colors.primary,
    marginBottom: Spacing.lg,
  },
  balanceDetails: {
    marginBottom: Spacing.lg,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  balanceLabel: {
    ...Typography.bodySmall,
    color: Colors.gray600,
  },
  balanceValue: {
    ...Typography.bodySmall,
    color: Colors.gray900,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    marginHorizontal: Spacing.xs,
  },
  statValue: {
    ...Typography.h2,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    ...Typography.captionSmall,
    color: Colors.gray600,
    textAlign: 'center',
  },
  transactionsList: {
    borderTopWidth: 1,
    borderTopColor: Colors.gray200,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  transactionLeft: {
    flex: 1,
  },
  transactionType: {
    ...Typography.bodySmall,
    color: Colors.gray900,
    marginBottom: Spacing.xs,
  },
  transactionDate: {
    ...Typography.captionSmall,
    color: Colors.gray500,
  },
  transactionAmount: {
    ...Typography.body,
    fontWeight: '600',
  },
  logoutButton: {
    padding: Spacing.lg,
    backgroundColor: Colors.gray100,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutText: {
    ...Typography.button,
    color: Colors.error,
  },
  languageOptions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  languageOption: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.gray200,
    backgroundColor: Colors.white,
    alignItems: 'center',
  },
  activeLanguageOption: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  languageText: {
    ...Typography.button,
    color: Colors.gray600,
  },
  activeLanguageText: {
    color: Colors.primary,
  },
});