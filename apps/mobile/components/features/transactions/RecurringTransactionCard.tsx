import React from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import type { RecurringTransaction } from '@dindin/shared';

interface RecurringTransactionCardProps {
  recurring: RecurringTransaction;
  onPause: () => void;
  onResume: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function RecurringTransactionCard({
  recurring,
  onPause,
  onResume,
  onEdit,
  onDelete,
}: RecurringTransactionCardProps) {
  const isPaused = recurring.status === 'paused';
  const isExpense = recurring.type === 'expense';

  const formatCurrency = (cents: number) => {
    return (cents / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const handleMenuPress = () => {
    const options: Array<{ text: string; onPress?: () => void; style?: 'default' | 'cancel' | 'destructive' }> = [
      { text: 'Editar', onPress: onEdit },
      isPaused
        ? { text: 'Retomar', onPress: onResume }
        : { text: 'Pausar', onPress: onPause },
      { text: 'Excluir', onPress: onDelete, style: 'destructive' },
      { text: 'Cancelar', style: 'cancel' },
    ];

    Alert.alert(
      'Ações',
      'O que você deseja fazer?',
      options
    );
  };

  return (
    <View style={[styles.container, isPaused && styles.containerPaused]}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Text style={styles.emoji}>{recurring.category?.emoji || '💰'}</Text>
        </View>

        <View style={styles.info}>
          <Text variant="body" weight="medium" numberOfLines={1}>
            {recurring.description}
          </Text>
          <Text variant="caption" color="secondary">
            {recurring.category?.name} - Todo dia {recurring.dayOfMonth}
            {isPaused && ' (pausado)'}
          </Text>
        </View>

        <View style={styles.right}>
          <Text
            variant="body"
            weight="semibold"
            style={[styles.amount, isExpense ? styles.expenseAmount : styles.incomeAmount]}
          >
            {isExpense ? '-' : '+'}
            {formatCurrency(recurring.amount)}
          </Text>

          <TouchableOpacity style={styles.menuButton} onPress={handleMenuPress}>
            <Text style={styles.menuIcon}>⋮</Text>
          </TouchableOpacity>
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
  containerPaused: {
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
