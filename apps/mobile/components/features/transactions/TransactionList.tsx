import React from 'react';
import { View, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { formatMoney, formatGroupDate } from '../../../lib/utils/format';
import type { Transaction } from '@dindin/shared';

// eslint-disable-next-line no-unused-vars
type TransactionClickHandler = (transaction: Transaction) => void;

interface TransactionListProps {
  transactions: Transaction[];
  onTransactionClick?: TransactionClickHandler;
  isLoading?: boolean;
}

export function TransactionList({
  transactions,
  onTransactionClick,
  isLoading,
}: TransactionListProps) {
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
      </View>
    );
  }

  if (transactions.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>📭</Text>
        <Text variant="h3" weight="semibold" style={styles.emptyTitle}>
          Nenhum movimento
        </Text>
        <Text variant="body" color="secondary">
          Comece registrando seus gastos!
        </Text>
      </View>
    );
  }

  // Agrupa por data
  const groupedByDate = transactions.reduce(
    (acc, transaction) => {
      const date = transaction.date;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(transaction);
      return acc;
    },
    {} as Record<string, Transaction[]>
  );

  const sortedDates = Object.keys(groupedByDate).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <View style={styles.container}>
      {sortedDates.map((date) => {
        // Ordena por createdAt desc (mais recente primeiro)
        const dateTransactions = groupedByDate[date].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        return (
          <View key={date} style={styles.dateGroup}>
            <Text variant="caption" color="secondary" weight="semibold" style={styles.dateHeader}>
              {formatGroupDate(date)}
            </Text>
            <View style={styles.transactionList}>
              {dateTransactions.map((transaction) => (
                <TouchableOpacity
                  key={transaction.id}
                  style={styles.transactionCard}
                  onPress={() => onTransactionClick?.(transaction)}
                  activeOpacity={0.7}
                >
                  <View style={styles.transactionLeft}>
                    <Text style={styles.emoji}>{transaction.category?.emoji || '💰'}</Text>
                    <View style={styles.transactionInfo}>
                      <Text variant="body" weight="medium" numberOfLines={1}>
                        {transaction.description}
                      </Text>
                      <Text variant="caption" color="secondary">
                        {transaction.category?.name || 'Sem categoria'}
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
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 3,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: theme.spacing.lg,
  },
  emptyTitle: {
    marginBottom: theme.spacing.xs,
  },
  dateGroup: {
    gap: theme.spacing.sm,
  },
  dateHeader: {
    textTransform: 'capitalize',
  },
  transactionList: {
    gap: theme.spacing.sm,
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.light.card,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.light.border,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: theme.spacing.sm,
  },
  emoji: {
    fontSize: 32,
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
