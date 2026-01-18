import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { formatMoney } from '../../../lib/utils/format';
import type { Goal } from '@dindin/shared';

interface GoalCardProps {
  goal: Goal;
  onPress?: (_goal: Goal) => void;
}

export function GoalCard({ goal, onPress }: GoalCardProps) {
  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const remaining = goal.targetAmount - goal.currentAmount;
  const isCompleted = goal.status === 'completed';

  function formatDeadline(deadline: string): string {
    const date = new Date(deadline);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  }

  function getTypeLabel(type: string, percentage?: number): string {
    if (type === 'fixed') return 'Valor fixo';
    if (type === 'percentage' && percentage) return `${percentage}% do saldo`;
    return '';
  }

  const cardStyle = isCompleted
    ? [styles.card, styles.completedCard]
    : styles.card;

  return (
    <TouchableOpacity onPress={() => onPress?.(goal)} activeOpacity={0.7}>
      <Card style={cardStyle}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.emoji}>{goal.emoji}</Text>
            <View style={styles.headerInfo}>
              <Text variant="body" weight="semibold" numberOfLines={1}>
                {goal.title}
              </Text>
              <Text variant="caption" color="secondary">
                até {formatDeadline(goal.deadline)}
              </Text>
            </View>
          </View>
          {isCompleted && (
            <View style={styles.completedBadge}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
          )}
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(progress, 100)}%`,
                  backgroundColor: isCompleted
                    ? theme.colors.success[500]
                    : theme.colors.primary[500],
                },
              ]}
            />
          </View>
          <Text variant="caption" weight="semibold" color="secondary">
            {Math.round(progress)}%
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerLeft}>
            <Text variant="caption" color="secondary">
              {getTypeLabel(goal.type, goal.percentage)}
            </Text>
          </View>
          <View style={styles.footerRight}>
            {isCompleted ? (
              <Text variant="body" weight="semibold" style={styles.completedText}>
                Concluída!
              </Text>
            ) : (
              <>
                <Text variant="caption" color="secondary">
                  Falta{' '}
                </Text>
                <Text variant="body" weight="semibold">
                  {formatMoney(remaining / 100)}
                </Text>
              </>
            )}
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: theme.spacing.md,
  },
  completedCard: {
    backgroundColor: '#F0FDF4', // green-50
    borderColor: '#86EFAC', // green-300
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: theme.spacing.sm,
  },
  emoji: {
    fontSize: 32,
  },
  headerInfo: {
    flex: 1,
  },
  completedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.success[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: theme.colors.gray[200],
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLeft: {
    flex: 1,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  completedText: {
    color: theme.colors.success[600],
  },
});
