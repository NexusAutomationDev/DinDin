import React from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import type { ScheduledTransaction } from '@dindin/shared';

interface ScheduledTransactionCardProps {
  scheduled: ScheduledTransaction;
  onCancel: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ScheduledTransactionCard({
  scheduled,
  onCancel,
  onEdit,
  onDelete,
}: ScheduledTransactionCardProps) {
  const isPending = scheduled.status === 'pending';
  const isCancelled = scheduled.status === 'cancelled';
  const isCompleted = scheduled.status === 'completed';
  const isExpense = scheduled.type === 'expense';

  const formatCurrency = (cents: number) => {
    return (cents / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
    });
  };

  const getStatusLabel = () => {
    if (isCancelled) return 'Cancelada';
    if (isCompleted) return 'Concluida';
    return null;
  };

  const handleMenuPress = () => {
    if (!isPending) return;

    const options: Array<{ text: string; onPress?: () => void; style?: 'default' | 'cancel' | 'destructive' }> = [
      { text: 'Editar', onPress: onEdit },
      { text: 'Cancelar agendamento', onPress: onCancel, style: 'destructive' },
      { text: 'Excluir', onPress: onDelete, style: 'destructive' },
      { text: 'Voltar', style: 'cancel' },
    ];

    Alert.alert(
      'Acoes',
      'O que voce deseja fazer?',
      options
    );
  };

  return (
    <View style={[styles.container, (isCancelled || isCompleted) && styles.containerInactive]}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Text style={styles.emoji}>{scheduled.category?.emoji || '📅'}</Text>
        </View>

        <View style={styles.info}>
          <Text variant="body" weight="medium" numberOfLines={1}>
            {scheduled.description}
          </Text>
          <View style={styles.detailsRow}>
            <Text variant="caption" color="secondary">
              📅 {formatDate(scheduled.scheduledDate)}
              {scheduled.category && ` - ${scheduled.category.name}`}
            </Text>
          </View>
          {getStatusLabel() && (
            <Text variant="caption" color="secondary" style={styles.statusLabel}>
              ({getStatusLabel()})
            </Text>
          )}
        </View>

        <View style={styles.right}>
          <Text
            variant="body"
            weight="semibold"
            style={[styles.amount, isExpense ? styles.expenseAmount : styles.incomeAmount]}
          >
            {isExpense ? '-' : '+'}
            {formatCurrency(scheduled.amount)}
          </Text>

          {isPending && (
            <TouchableOpacity style={styles.menuButton} onPress={handleMenuPress}>
              <Text style={styles.menuIcon}>⋮</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.light.card,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.light.border,
    padding: theme.spacing.md,
  },
  containerInactive: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 24,
  },
  info: {
    flex: 1,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusLabel: {
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: theme.spacing.xs,
  },
  amount: {
    fontSize: 16,
  },
  expenseAmount: {
    color: '#DC2626', // red-600
  },
  incomeAmount: {
    color: '#16A34A', // green-600
  },
  menuButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 20,
    color: theme.colors.gray[600],
  },
});
