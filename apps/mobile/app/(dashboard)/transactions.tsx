import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { H1, Text, Button } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useTheme } from '../../lib/hooks/useTheme';
import { getTransactions } from '../../lib/api/transactions';
import { TransactionList } from '../../components/features/transactions/TransactionList';
import { TransactionEditModal } from '../../components/features/transactions/TransactionEditModal';
import { QuickAddModal } from '../../components/features/transactions/QuickAddModal';
import type { Transaction, TransactionType } from '@dindin/shared';

type FilterType = 'all' | 'expense' | 'income';

export default function TransactionsScreen() {
  const { colors } = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [addModalType, setAddModalType] = useState<TransactionType>('expense');

  useEffect(() => {
    loadTransactions();
  }, [filter]);

  async function loadTransactions() {
    try {
      setIsLoading(true);
      const params = filter === 'all' ? {} : { type: filter as TransactionType };
      const data: Transaction[] = await getTransactions(params);
      setTransactions(data);
    } catch (error) {
      console.warn('Failed to load transactions:', error);
      // Keep default state (empty array) to show empty list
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
    setAddModalType('expense');
    setAddModalVisible(true);
  }

  function handleAddIncome() {
    setAddModalType('income');
    setAddModalVisible(true);
  }

  async function handleQuickAddSave(data: {
    amount: number;
    categoryId: string;
    description: string;
  }) {
    try {
      const { createTransaction } = await import('../../lib/api/transactions');
      await createTransaction({
        ...data,
        category: data.categoryId,
        type: addModalType,
        date: new Date().toISOString().split('T')[0],
      });
      await loadTransactions();
      setAddModalVisible(false);
    } catch {
      Alert.alert('Erro', 'Não foi possível criar a transação');
    }
  }

  function handleTransactionClick(transaction: Transaction) {
    setSelectedTransaction(transaction);
    setEditModalVisible(true);
  }

  function handleEditModalClose() {
    setEditModalVisible(false);
    setSelectedTransaction(null);
  }

  async function handleTransactionUpdate() {
    await loadTransactions();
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

      {/* Modals */}
      <QuickAddModal
        visible={addModalVisible}
        onClose={() => setAddModalVisible(false)}
        type={addModalType}
        onSave={handleQuickAddSave}
      />

      <TransactionEditModal
        visible={editModalVisible}
        onClose={handleEditModalClose}
        transaction={selectedTransaction}
        onUpdate={handleTransactionUpdate}
      />
    </SafeAreaView>
  );
}
