import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { formatMoney } from '../../../lib/utils/format';

interface MonthlySummaryCardProps {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export function MonthlySummaryCard({
  totalIncome,
  totalExpense,
  balance,
}: MonthlySummaryCardProps) {
  const isPositive = balance >= 0;

  return (
    <View style={styles.container}>
      {/* Entradas */}
      <Card style={styles.card}>
        <View style={styles.cardContent}>
          <View style={[styles.iconCircle, styles.incomeCircle]}>
            <Text style={styles.incomeIcon}>↑</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text variant="caption" color="secondary">
              Entrou
            </Text>
            <Text variant="h3" weight="bold" style={styles.incomeValue}>
              {formatMoney(totalIncome / 100)}
            </Text>
          </View>
        </View>
      </Card>

      {/* Saídas */}
      <Card style={styles.card}>
        <View style={styles.cardContent}>
          <View style={[styles.iconCircle, styles.expenseCircle]}>
            <Text style={styles.expenseIcon}>↓</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text variant="caption" color="secondary">
              Gastei
            </Text>
            <Text variant="h3" weight="bold" style={styles.expenseValue}>
              {formatMoney(totalExpense / 100)}
            </Text>
          </View>
        </View>
      </Card>

      {/* Saldo */}
      <Card style={styles.card}>
        <View style={styles.cardContent}>
          <View
            style={[styles.iconCircle, isPositive ? styles.balancePositive : styles.balanceNegative]}
          >
            <Text style={isPositive ? styles.balanceIconPositive : styles.balanceIconNegative}>
              💰
            </Text>
          </View>
          <View style={styles.cardInfo}>
            <Text variant="caption" color="secondary">
              Sobrou
            </Text>
            <Text
              variant="h3"
              weight="bold"
              style={isPositive ? styles.balanceValuePositive : styles.balanceValueNegative}
            >
              {formatMoney(balance / 100)}
            </Text>
          </View>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  card: {
    padding: theme.spacing.md,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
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
  balancePositive: {
    backgroundColor: '#DBEAFE', // blue-100
  },
  balanceNegative: {
    backgroundColor: '#FED7AA', // orange-100
  },
  incomeIcon: {
    fontSize: 20,
    color: '#16A34A', // green-600
  },
  expenseIcon: {
    fontSize: 20,
    color: '#DC2626', // red-600
  },
  balanceIconPositive: {
    fontSize: 20,
  },
  balanceIconNegative: {
    fontSize: 20,
  },
  cardInfo: {
    flex: 1,
  },
  incomeValue: {
    color: '#16A34A', // green-600
  },
  expenseValue: {
    color: '#DC2626', // red-600
  },
  balanceValuePositive: {
    color: '#2563EB', // blue-600
  },
  balanceValueNegative: {
    color: '#EA580C', // orange-600
  },
});
