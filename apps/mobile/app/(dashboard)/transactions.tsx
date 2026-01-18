import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { H1, Text, Button } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useTheme } from '../../lib/hooks/useTheme';
import { getTransactions } from '../../lib/api/transactions';
import { TransactionList } from '../../components/features/transactions/TransactionList';
import type { Transaction, TransactionType } from '@dindin/shared';

type FilterType = 'all' | 'expense' | 'income';

export default function TransactionsScreen() {
  const { colors } = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    loadTransactions();
  }, [filter]);

  async function loadTransactions() {
    try {
      setIsLoading(true);
      const params = filter === 'all' ? {} : { type: filter as TransactionType };
      const data: Transaction[] = await getTransactions(params);
      setTransactions(data);
    } finally {
      setIsLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadTransactions();
    setRefreshing(false);
  }

  function handleAddExpense() {
    Alert.alert(
      'Adicionar Gasto',
      'Funcionalidade em desenvolvimento. Em breve você poderá adicionar gastos aqui!',
      [{ text: 'OK' }]
    );
  }

  function handleAddIncome() {
    Alert.alert(
      'Adicionar Entrada',
      'Funcionalidade em desenvolvimento. Em breve você poderá adicionar entradas aqui!',
      [{ text: 'OK' }]
    );
  }

  function handleTransactionClick(transaction: Transaction) {
    Alert.alert(
      transaction.description,
      `Categoria: ${transaction.category?.name || 'Sem categoria'}\nData: ${transaction.date}\n\nFuncionalidade de edição em desenvolvimento.`,
      [{ text: 'OK' }]
    );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      padding: theme.spacing.lg,
    },
    header: {
      marginBottom: theme.spacing.lg,
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.xs,
    },
    headerButtons: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
    },
    subtitle: {
      marginTop: theme.spacing.xs,
    },
    filters: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.lg,
    },
    filterButton: {
      flex: 1,
      height: 40,
      borderRadius: theme.borderRadius.md,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.light.border,
    },
    filterButtonActive: {
      backgroundColor: theme.colors.primary[500],
      borderColor: theme.colors.primary[500],
    },
    filterButtonText: {
      fontSize: theme.typography.fontSize.sm,
    },
    filterButtonTextActive: {
      color: '#FFFFFF',
      fontWeight: '600',
    },
    addButton: {
      height: 36,
      paddingHorizontal: theme.spacing.md,
    },
    expenseButton: {
      borderColor: '#FEE2E2',
      backgroundColor: 'transparent',
    },
    incomeButton: {
      borderColor: '#D1FAE5',
      backgroundColor: 'transparent',
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={{ flex: 1 }}>
              <H1 weight="bold">Movimentações</H1>
            </View>
            <View style={styles.headerButtons}>
              <Button
                variant="outline"
                size="sm"
                onPress={handleAddExpense}
                style={[styles.addButton, styles.expenseButton]}
              >
                <Text variant="caption" weight="semibold" style={{ color: '#DC2626' }}>
                  + Gasto
                </Text>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onPress={handleAddIncome}
                style={[styles.addButton, styles.incomeButton]}
              >
                <Text variant="caption" weight="semibold" style={{ color: '#16A34A' }}>
                  + Entrada
                </Text>
              </Button>
            </View>
          </View>
          <Text variant="body" color="secondary" style={styles.subtitle}>
            {isLoading ? '...' : `${transactions.length} registros`}
          </Text>
        </View>

        {/* Filters */}
        <View style={styles.filters}>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
            onPress={() => setFilter('all')}
          >
            <Text
              variant="caption"
              weight="semibold"
              style={[
                styles.filterButtonText,
                filter === 'all' && styles.filterButtonTextActive,
              ]}
            >
              Todos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterButton, filter === 'expense' && styles.filterButtonActive]}
            onPress={() => setFilter('expense')}
          >
            <Text
              variant="caption"
              weight="semibold"
              style={[
                styles.filterButtonText,
                filter === 'expense' && styles.filterButtonTextActive,
              ]}
            >
              Gastos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterButton, filter === 'income' && styles.filterButtonActive]}
            onPress={() => setFilter('income')}
          >
            <Text
              variant="caption"
              weight="semibold"
              style={[
                styles.filterButtonText,
                filter === 'income' && styles.filterButtonTextActive,
              ]}
            >
              Entradas
            </Text>
          </TouchableOpacity>
        </View>

        {/* Transaction List */}
        <TransactionList
          transactions={transactions}
          onTransactionClick={handleTransactionClick}
          isLoading={isLoading}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
