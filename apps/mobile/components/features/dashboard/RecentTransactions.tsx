import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { getTransactions } from '../../../lib/api/transactions';
import { formatMoney, formatGroupDate } from '../../../lib/utils/format';
import type { Transaction } from '@dindin/shared';

interface RecentTransactionsProps {
  refreshKey?: number;
}

export function RecentTransactions({ refreshKey = 0 }: RecentTransactionsProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadTransactions();
  }, [refreshKey]);

  async function loadTransactions() {
    try {
      setIsLoading(true);
      const data: Transaction[] = await getTransactions({ limit: 5 });
      setTransactions(data);
    } catch (error) {
      console.warn('Failed to load recent transactions:', error);
      // Keep default empty array
    } finally {
      setIsLoading(false);
    }
  }

  function handleViewAll() {
    router.push('/(dashboard)/transactions');
  }

  if (isLoading) {
    return (
      <Card style={styles.card}>
        <ActivityIndicator size="small" color={theme.colors.primary[500]} />
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <H3 weight="semibold">Últimos movimentos</H3>
        <TouchableOpacity onPress={handleViewAll}>
          <Text variant="caption" color="primary" weight="semibold">
            Ver todos →
          </Text>
        </TouchableOpacity>
      </View>

      {transactions.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>💸</Text>
          <Text variant="body" weight="semibold">
            Nenhum movimento ainda
          </Text>
          <Text variant="caption" color="secondary">
            Registre seus gastos e entradas
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {transactions.map((transaction) => (
            <View key={transaction.id} style={styles.transaction}>
              <View style={styles.transactionLeft}>
                <Text style={styles.emoji}>{transaction.category?.emoji || '💰'}</Text>
                <View style={styles.transactionInfo}>
                  <Text variant="body" weight="medium" numberOfLines={1}>
                    {transaction.description}
                  </Text>
                  <Text variant="caption" color="secondary">
                    {formatGroupDate(transaction.date)}
                  </Text>
                </View>
              </View>
              <Text
                variant="body"
                weight="semibold"
                style={
                  transaction.type === 'income' ? styles.incomeAmount : styles.expenseAmount
                }
              >
                {transaction.type === 'income' ? '+' : '-'}
                {formatMoney(transaction.amount / 100)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: theme.spacing.xs,
  },
  list: {
    gap: theme.spacing.sm,
  },
  transaction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: theme.spacing.sm,
  },
  emoji: {
    fontSize: 28,
  },
  transactionInfo: {
    flex: 1,
  },
  incomeAmount: {
    color: '#16A34A', // green-600
    marginLeft: theme.spacing.sm,
  },
  expenseAmount: {
    color: '#DC2626', // red-600
    marginLeft: theme.spacing.sm,
  },
});
