import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Card, Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { getDailySummary } from '../../../lib/api/summary';
import { formatMoney } from '../../../lib/utils/format';
import type { DailySummary as DailySummaryType } from '@dindin/shared';

interface DailySummaryProps {
  refreshKey?: number;
}

export function DailySummary({ refreshKey = 0 }: DailySummaryProps) {
  const [summary, setSummary] = useState<DailySummaryType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSummary();
  }, [refreshKey]);

  async function loadSummary() {
    try {
      setIsLoading(true);
      const today = new Date().toISOString().split('T')[0];
      const data: DailySummaryType = await getDailySummary(today);
      setSummary(data);
    } catch (error) {
      console.warn('Failed to load daily summary:', error);
      // Keep default summary of null
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <Card style={styles.card}>
        <ActivityIndicator size="small" color={theme.colors.primary[500]} />
      </Card>
    );
  }

  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpense = summary?.totalExpense ?? 0;

  return (
    <Card style={styles.card}>
      <H3 weight="semibold" style={styles.title}>
        Hoje
      </H3>
      <View style={styles.content}>
        {/* Income */}
        <View style={styles.item}>
          <View style={styles.iconContainer}>
            <View style={[styles.iconCircle, styles.incomeCircle]}>
              <Text style={styles.incomeIcon}>↑</Text>
            </View>
          </View>
          <View style={styles.itemContent}>
            <Text variant="caption" color="secondary">
              Entrou
            </Text>
            <Text variant="body" weight="semibold" style={styles.incomeValue}>
              {formatMoney(totalIncome / 100)}
            </Text>
          </View>
        </View>

        {/* Expense */}
        <View style={styles.item}>
          <View style={styles.iconContainer}>
            <View style={[styles.iconCircle, styles.expenseCircle]}>
              <Text style={styles.expenseIcon}>↓</Text>
            </View>
          </View>
          <View style={styles.itemContent}>
            <Text variant="caption" color="secondary">
              Gastei
            </Text>
            <Text variant="body" weight="semibold" style={styles.expenseValue}>
              {formatMoney(totalExpense / 100)}
            </Text>
          </View>
        </View>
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
  content: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
  },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  incomeCircle: {
    backgroundColor: '#D1FAE5', // green-100
  },
  expenseCircle: {
    backgroundColor: '#FEE2E2', // red-100
  },
  incomeIcon: {
    fontSize: 20,
    color: '#16A34A', // green-600
  },
  expenseIcon: {
    fontSize: 20,
    color: '#DC2626', // red-600
  },
  itemContent: {
    flex: 1,
  },
  incomeValue: {
    color: '#16A34A', // green-600
  },
  expenseValue: {
    color: '#DC2626', // red-600
  },
});
