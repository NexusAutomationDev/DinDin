import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { ScheduledTransactionCard } from './ScheduledTransactionCard';
import type { ScheduledTransaction } from '@dindin/shared';

interface ScheduledTransactionListProps {
  transactions: ScheduledTransaction[];
  onEdit: (_scheduled: ScheduledTransaction) => void;
  onCancel: (_id: string) => void;
  onDelete: (_id: string) => void;
  isLoading?: boolean;
}

export function ScheduledTransactionList({
  transactions,
  onEdit,
  onCancel,
  onDelete,
  isLoading,
}: ScheduledTransactionListProps) {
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
        <Text style={styles.emptyEmoji}>📅</Text>
        <Text variant="h3" weight="semibold" style={styles.emptyTitle}>
          Nenhuma transacao agendada
        </Text>
        <Text variant="body" color="secondary">
          Agende gastos ou entradas para datas futuras!
        </Text>
      </View>
    );
  }

  // Separate by status
  const pending = transactions.filter((t) => t.status === 'pending');
  const completed = transactions.filter((t) => t.status === 'completed');
  const cancelled = transactions.filter((t) => t.status === 'cancelled');

  return (
    <View style={styles.container}>
      {/* Pending */}
      {pending.length > 0 && (
        <View style={styles.section}>
          <H3 weight="semibold" style={styles.sectionTitle}>
            Pendentes
          </H3>
          <View style={styles.list}>
            {pending.map((scheduled) => (
              <ScheduledTransactionCard
                key={scheduled.id}
                scheduled={scheduled}
                onEdit={() => onEdit(scheduled)}
                onCancel={() => onCancel(scheduled.id)}
                onDelete={() => onDelete(scheduled.id)}
              />
            ))}
          </View>
        </View>
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <View style={styles.section}>
          <H3 weight="semibold" style={styles.sectionTitle}>
            Concluidas
          </H3>
          <View style={styles.list}>
            {completed.map((scheduled) => (
              <ScheduledTransactionCard
                key={scheduled.id}
                scheduled={scheduled}
                onEdit={() => onEdit(scheduled)}
                onCancel={() => onCancel(scheduled.id)}
                onDelete={() => onDelete(scheduled.id)}
              />
            ))}
          </View>
        </View>
      )}

      {/* Cancelled */}
      {cancelled.length > 0 && (
        <View style={styles.section}>
          <H3 weight="semibold" style={styles.sectionTitle}>
            Canceladas
          </H3>
          <View style={styles.list}>
            {cancelled.map((scheduled) => (
              <ScheduledTransactionCard
                key={scheduled.id}
                scheduled={scheduled}
                onEdit={() => onEdit(scheduled)}
                onCancel={() => onCancel(scheduled.id)}
                onDelete={() => onDelete(scheduled.id)}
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
