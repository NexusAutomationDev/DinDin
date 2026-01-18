import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import type { BadgeWithStatus } from '@dindin/shared';

export interface BadgeCardProps {
  badge: BadgeWithStatus;
}

export function BadgeCard({ badge }: BadgeCardProps) {
  const formattedDate = badge.unlockedAt
    ? new Date(badge.unlockedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : null;

  const cardStyle = badge.unlocked
    ? [styles.container, styles.unlocked]
    : [styles.container, styles.locked];

  return (
    <Card style={cardStyle}>
      {/* Emoji with background circle */}
      <View style={[styles.emojiCircle, !badge.unlocked && styles.emojiCircleLocked]}>
        <Text style={[styles.emoji, !badge.unlocked && styles.emojiLocked]}>
          {badge.emoji}
        </Text>
      </View>

      {/* Name */}
      <Text
        variant="body"
        weight="semibold"
        style={[styles.name, !badge.unlocked && styles.textLocked]}
        numberOfLines={2}
      >
        {badge.name}
      </Text>

      {/* Description */}
      <Text
        variant="caption"
        color="secondary"
        style={styles.description}
        numberOfLines={2}
      >
        {badge.description}
      </Text>

      {/* Status */}
      <View style={styles.statusContainer}>
        {badge.unlocked ? (
          <Text variant="caption" style={styles.unlockedDate}>
            {formattedDate}
          </Text>
        ) : (
          <Text variant="caption" color="secondary" style={styles.lockedText}>
            🔒 Bloqueado
          </Text>
        )}
      </View>

      {/* Unlocked indicator */}
      {badge.unlocked && (
        <View style={styles.checkmarkBadge}>
          <Text style={styles.checkmark}>✓</Text>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    alignItems: 'center',
    position: 'relative',
  },
  unlocked: {
    backgroundColor: theme.colors.light.card,
  },
  locked: {
    backgroundColor: '#F9FAFB', // gray-50
    opacity: 0.6,
  },
  emojiCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEF3C7', // primary-100
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  emojiCircleLocked: {
    backgroundColor: '#E5E7EB', // gray-200
  },
  emoji: {
    fontSize: 32,
  },
  emojiLocked: {
    opacity: 0.5,
  },
  name: {
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
    minHeight: 40,
  },
  textLocked: {
    color: theme.colors.gray[600],
  },
  description: {
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
    minHeight: 32,
  },
  statusContainer: {
    marginTop: theme.spacing.xs,
  },
  unlockedDate: {
    color: theme.colors.success[500],
    fontWeight: '500',
  },
  lockedText: {
    fontSize: 11,
  },
  checkmarkBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.success[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
