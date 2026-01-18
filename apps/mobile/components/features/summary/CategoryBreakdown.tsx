import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { formatMoney } from '../../../lib/utils/format';
import type { CategorySummary } from '@dindin/shared';

interface CategoryBreakdownProps {
  categories: CategorySummary[];
}

export function CategoryBreakdown({ categories }: CategoryBreakdownProps) {
  if (categories.length === 0) {
    return (
      <Card style={styles.card}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>📊</Text>
          <Text variant="body" weight="semibold">
            Sem gastos este mês
          </Text>
          <Text variant="caption" color="secondary">
            Os gastos por categoria aparecerão aqui
          </Text>
        </View>
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      <H3 weight="semibold" style={styles.title}>
        Por categoria
      </H3>
      <View style={styles.list}>
        {categories.map((item) => (
          <View key={item.categoryId} style={styles.item}>
            <View style={styles.itemHeader}>
              <View style={styles.itemLeft}>
                <Text style={styles.emoji}>{item.category.emoji}</Text>
                <Text variant="body" weight="medium">
                  {item.category.name}
                </Text>
              </View>
              <View style={styles.itemRight}>
                <Text variant="body" weight="semibold">
                  {formatMoney(item.total / 100)}
                </Text>
                <Text variant="caption" color="secondary">
                  {Math.round(item.percentage)}%
                </Text>
              </View>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${item.percentage}%`,
                    backgroundColor: item.category.color || theme.colors.primary[500],
                  },
                ]}
              />
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  title: {
    marginBottom: theme.spacing.md,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: theme.spacing.xs,
  },
  list: {
    gap: theme.spacing.lg,
  },
  item: {
    gap: theme.spacing.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flex: 1,
  },
  emoji: {
    fontSize: 24,
  },
  itemRight: {
    alignItems: 'flex-end',
  },
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.gray[200],
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
});
