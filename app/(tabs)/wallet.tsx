import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../contexts/AuthContext';
import Button from '../../components/common/Button';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants';
import { t } from '../../locales';

interface Transaction {
  id: string;
  type: 'earning' | 'withdrawal' | 'fee';
  amount: number;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
}

export default function WalletScreen() {
  const { user, isAuthenticated } = useAuth();
  const [balance, setBalance] = useState(0);
  const [totalEarned, setTotalEarned] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      loadWalletData();
    }
  }, [isAuthenticated]);

  const loadWalletData = async () => {
    try {
      setLoading(true);
      // TODO: Implement API calls to load wallet data
      // const walletResponse = await apiService.getWalletBalance();
      // const transactionsResponse = await apiService.getTransactions();

      // Mock data for now
      setBalance(1250);
      setTotalEarned(3750);
      setTransactions([
        {
          id: '1',
          type: 'earning',
          amount: 350,
          description: t('wallet.earned') + ' - 패션 질문 투표',
          status: 'completed',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
        },
        {
          id: '2',
          type: 'withdrawal',
          amount: -1000,
          description: t('wallet.withdraw'),
          status: 'completed',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
        },
        {
          id: '3',
          type: 'earning',
          amount: 500,
          description: t('wallet.earned') + ' - 음식 질문 투표',
          status: 'completed',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
        },
      ]);
    } catch (error) {
      console.error('Failed to load wallet data:', error);
      Alert.alert(t('common.error'), t('errors.loadError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleWithdraw = () => {
    Alert.alert(
      t('wallet.withdraw'),
      t('wallet.minimumWithdrawal') + ': ₩1,000',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: () => {
            // TODO: Implement withdrawal flow
            Alert.alert(t('common.success'), t('wallet.withdrawalSuccess'));
          },
        },
      ]
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadWalletData();
  };

  const renderTransaction = ({ item }: { item: Transaction }) => {
    const isPositive = item.amount > 0;
    const statusColor = item.status === 'completed' ? Colors.success :
                       item.status === 'failed' ? Colors.error : Colors.warning;

    return (
      <View style={styles.transactionCard}>
        <View style={styles.transactionHeader}>
          <View style={styles.transactionIcon}>
            <Ionicons
              name={isPositive ? 'arrow-up' : 'arrow-down'}
              size={20}
              color={isPositive ? Colors.success : Colors.error}
            />
          </View>
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionDescription}>{item.description}</Text>
            <Text style={styles.transactionDate}>
              {item.createdAt.toLocaleDateString('ko-KR')} {item.createdAt.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <View style={styles.transactionAmount}>
            <Text style={[
              styles.amountText,
              { color: isPositive ? Colors.success : Colors.error }
            ]}>
              {isPositive ? '+' : ''}₩{Math.abs(item.amount).toLocaleString()}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {t(`wallet.${item.status}`)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };


  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>{t('wallet.balance')}</Text>
            <TouchableOpacity>
              <Ionicons name="eye-outline" size={20} color={Colors.gray500} />
            </TouchableOpacity>
          </View>
          <Text style={styles.balanceAmount}>₩{balance.toLocaleString()}</Text>
          <View style={styles.earningsInfo}>
            <Text style={styles.earningsLabel}>{t('wallet.earned')}</Text>
            <Text style={styles.earningsAmount}>₩{totalEarned.toLocaleString()}</Text>
          </View>
          <Button
            title={t('wallet.withdraw')}
            onPress={handleWithdraw}
            variant="primary"
            disabled={balance < 1000}
            style={styles.withdrawButton}
          />
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="trending-up" size={24} color={Colors.success} />
            <Text style={styles.statValue}>₩{totalEarned.toLocaleString()}</Text>
            <Text style={styles.statLabel}>{t('profile.totalEarned')}</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="help-circle" size={24} color={Colors.primary} />
            <Text style={styles.statValue}>{user?.questionCount || 0}</Text>
            <Text style={styles.statLabel}>{t('profile.questionsAsked')}</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-circle" size={24} color={Colors.info} />
            <Text style={styles.statValue}>{user?.voteCount || 0}</Text>
            <Text style={styles.statLabel}>{t('profile.decisionsHelped')}</Text>
          </View>
        </View>

        {/* Transactions */}
        <View style={styles.transactionsSection}>
          <Text style={styles.sectionTitle}>{t('wallet.transactions')}</Text>
          {transactions.length > 0 ? (
            <FlatList
              data={transactions}
              renderItem={renderTransaction}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color={Colors.gray400} />
              <Text style={styles.emptyTitle}>{t('messages.emptyTransactions')}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  balanceCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginTop: Spacing.md,
    shadowColor: Colors.gray900,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  balanceLabel: {
    ...Typography.body,
    color: Colors.gray600,
  },
  balanceAmount: {
    ...Typography.h1,
    color: Colors.gray900,
    fontWeight: '700',
    marginBottom: Spacing.lg,
  },
  earningsInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  earningsLabel: {
    ...Typography.bodySmall,
    color: Colors.gray500,
  },
  earningsAmount: {
    ...Typography.body,
    color: Colors.success,
    fontWeight: '600',
  },
  withdrawButton: {
    marginTop: Spacing.sm,
  },
  statsContainer: {
    flexDirection: 'row',
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    shadowColor: Colors.gray900,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    ...Typography.h3,
    color: Colors.gray900,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    ...Typography.captionSmall,
    color: Colors.gray500,
    textAlign: 'center',
  },
  transactionsSection: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.gray900,
    marginBottom: Spacing.md,
  },
  transactionCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
    shadowColor: Colors.gray900,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    ...Typography.body,
    color: Colors.gray900,
    marginBottom: Spacing.xs,
  },
  transactionDate: {
    ...Typography.captionSmall,
    color: Colors.gray500,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    ...Typography.body,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    ...Typography.captionSmall,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyTitle: {
    ...Typography.body,
    color: Colors.gray600,
    marginTop: Spacing.md,
  },
});