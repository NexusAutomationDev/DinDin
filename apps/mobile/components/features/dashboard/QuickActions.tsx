import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';

interface QuickActionsProps {
  onAddExpense: () => void;
  onAddIncome: () => void;
}

export function QuickActions({ onAddExpense, onAddIncome }: QuickActionsProps) {
  return (
    <View style={styles.container}>
      <Button
        variant="outline"
        size="lg"
        onPress={onAddExpense}
        style={[styles.button, styles.expenseButton]}
        fullWidth
      >
        <View style={styles.buttonContent}>
          <Text style={styles.expenseText}>−</Text>
          <Text variant="body" weight="semibold" style={styles.expenseText}>
            Gastei
          </Text>
        </View>
      </Button>

      <Button
        variant="outline"
        size="lg"
        onPress={onAddIncome}
        style={[styles.button, styles.incomeButton]}
        fullWidth
      >
        <View style={styles.buttonContent}>
          <Text style={styles.incomeText}>+</Text>
          <Text variant="body" weight="semibold" style={styles.incomeText}>
            Entrou
          </Text>
        </View>
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  button: {
    flex: 1,
    height: 56,
  },
  expenseButton: {
    borderColor: '#FEE2E2', // red-100
    backgroundColor: 'transparent',
  },
  incomeButton: {
    borderColor: '#D1FAE5', // green-100
    backgroundColor: 'transparent',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  expenseText: {
    color: '#DC2626', // red-600
    fontSize: theme.typography.fontSize.lg,
  },
  incomeText: {
    color: '#16A34A', // green-600
    fontSize: theme.typography.fontSize.lg,
  },
});
