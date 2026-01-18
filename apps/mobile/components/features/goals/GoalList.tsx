import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { GoalCard } from './GoalCard';
import type { Goal } from '@dindin/shared';

// eslint-disable-next-line no-unused-vars
type GoalClickHandler = (goal: Goal) => void;

interface GoalListProps {
  goals: Goal[];
  onGoalClick?: GoalClickHandler;
  isLoading?: boolean;
}

export function GoalList({ goals, onGoalClick, isLoading }: GoalListProps) {
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
      </View>
    );
  }

  if (goals.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>🎯</Text>
        <Text variant="h3" weight="semibold" style={styles.emptyTitle}>
          Nenhuma meta ainda
        </Text>
        <Text variant="body" color="secondary">
          Crie metas para economizar melhor!
        </Text>
      </View>
    );
  }

  // Separate active and completed goals
  const activeGoals = goals.filter((goal) => goal.status === 'active');
  const completedGoals = goals.filter((goal) => goal.status === 'completed');

  return (
    <View style={styles.container}>
      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <View style={styles.section}>
          <Text variant="body" weight="semibold" style={styles.sectionTitle}>
            Metas ativas
          </Text>
          <View style={styles.goalList}>
            {activeGoals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} onPress={onGoalClick} />
            ))}
          </View>
        </View>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <View style={styles.section}>
          <Text variant="body" weight="semibold" style={styles.sectionTitle}>
            Concluídas
          </Text>
          <View style={styles.goalList}>
            {completedGoals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} onPress={onGoalClick} />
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
    color: theme.colors.gray[600],
    marginBottom: theme.spacing.xs,
  },
  goalList: {
    gap: theme.spacing.md,
  },
});
