import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import type { ReleaseFeature } from '../../../lib/data/releases';

interface WhatsNewCardProps {
  feature: ReleaseFeature;
}

export function WhatsNewCard({ feature }: WhatsNewCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.emojiContainer}>
        <Text style={styles.emoji}>{feature.emoji}</Text>
      </View>
      <View style={styles.content}>
        <Text variant="body" weight="medium">
          {feature.title}
        </Text>
        <Text variant="caption" color="secondary">
          {feature.description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.light.border,
    backgroundColor: theme.colors.light.card,
  },
  emojiContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 20,
  },
  content: {
    flex: 1,
    gap: 2,
  },
});
