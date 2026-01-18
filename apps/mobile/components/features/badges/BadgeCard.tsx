import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import type { BadgeWithStatus } from '../../../lib/api/badges';
import { formatDate } from '../../../lib/utils/format';

export interface BadgeCardProps {
  badge: BadgeWithStatus;
}

export function BadgeCard({ badge }: BadgeCardProps) {
  const isLocked = !badge.unlocked;

  return (
    <Card
      variant="outlined"
      style={[styles.container, isLocked && styles.locked]}
    >
      <Text style={styles.emoji}>{badge.emoji}</Text>

      <H3 weight="bold" style={styles.name}>
        {badge.name}
      </H3>

      <Text variant="caption" color="secondary" style={styles.description}>
        {badge.description}
      </Text>

      {badge.unlocked ? (
        <View style={styles.statusContainer}>
          <Text variant="caption" style={styles.unlocked}>
            ✓ Desbloqueada
          </Text>
          {badge.unlockedAt && (
            <Text variant="small" color="secondary">
              {formatDate(badge.unlockedAt)}
            </Text>
          )}
        </View>
      ) : (
        <View style={styles.statusContainer}>
          <Text variant="caption" color="secondary">
            🔒 Bloqueada
          </Text>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    alignItems: 'center',
    minHeight: 160,
    justifyContent: 'space-between',
  },
  locked: {
    opacity: 0.5,
  },
  emoji: {
    fontSize: 48,
    marginBottom: theme.spacing.sm,
  },
  name: {
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  description: {
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  statusContainer: {
    alignItems: 'center',
    marginTop: 'auto',
  },
  unlocked: {
    color: theme.colors.success.main,
    fontWeight: '600',
  },
});
