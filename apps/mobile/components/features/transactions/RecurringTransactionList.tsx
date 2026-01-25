import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { RecurringTransactionCard } from './RecurringTransactionCard';
import type { RecurringTransaction } from '@dindin/shared';

interface RecurringTransactionListProps {
  transactions: RecurringTransaction[];
  onEdit: (_recurring: RecurringTransaction) => void;
  onPause: (_id: string) => void;
  onResume: (_id: string) => void;
  onDelete: (_id: string) => void;
  isLoading?: boolean;
}

export function RecurringTransactionList({
  transactions,
  onEdit,
  onPause,
  onResume,
  onDelete,
  isLoading,
}: RecurringTransactionListProps) {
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
        <Text style={styles.emptyEmoji}>💸</Text>
        <Text variant="h3" weight="semibold" style={styles.emptyTitle}>
          Nenhuma transação fixa
        </Text>
        <Text variant="body" color="secondary">
          Crie transações que repetem todo mês automaticamente!
        </Text>
      </View>
    );
  }

  // Separate by type
  const expenses = transactions.filter((t) => t.type === 'expense');
  const incomes = transactions.filter((t) => t.type === 'income');

  return (
    <View style={styles.container}>
      {/* Expenses */}
      {expenses.length > 0 && (
        <View style={styles.section}>
          <H3 weight="semibold" style={styles.sectionTitle}>
            Despesas fixas
          </H3>
          <View style={styles.list}>
            {expenses.map((recurring) => (
              <RecurringTransactionCard
                key={recurring.id}
                recurring={recurring}
                onEdit={() => onEdit(recurring)}
                onPause={() => onPause(recurring.id)}
                onResume={() => onResume(recurring.id)}
                onDelete={() => onDelete(recurring.id)}
              />
            ))}
          </View>
        </View>
      )}

      {/* Incomes */}
      {incomes.length > 0 && (
        <View style={styles.section}>
          <H3 weight="semibold" style={styles.sectionTitle}>
            Entradas fixas
          </H3>
          <View style={styles.list}>
            {incomes.map((recurring) => (
              <RecurringTransactionCard
                key={recurring.id}
                recurring={recurring}
                onEdit={() => onEdit(recurring)}
                onPause={() => onPause(recurring.id)}
                onResume={() => onResume(recurring.id)}
                onDelete={() => onDelete(recurring.id)}
              />
            ))}
          </View>
        </View>
      )}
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
  section: {
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    marginBottom: theme.spacing.xs,
  },
  list: {
    gap: theme.spacing.md,
  },
});
