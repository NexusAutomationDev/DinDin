import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';

interface InsightCardProps {
  insight: string;
}

export function InsightCard({ insight }: InsightCardProps) {
  if (!insight) return null;

  return (
    <Card style={styles.card}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>💡</Text>
        </View>
        <View style={styles.textContainer}>
          <Text variant="body" weight="semibold" style={styles.title}>
            Insight do mês
          </Text>
          <Text variant="caption" style={styles.insight}>
            {insight}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FEF3C7', // yellow-100
    borderColor: '#FDE68A', // yellow-200
    borderWidth: 1,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FDE68A', // yellow-200
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 18,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#92400E', // yellow-800
    marginBottom: theme.spacing.xs,
  },
  insight: {
    color: '#A16207', // yellow-700
  },
});
