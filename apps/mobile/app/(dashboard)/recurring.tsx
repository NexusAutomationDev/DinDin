import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { H1, Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useTheme } from '../../lib/hooks/useTheme';
import {
  getRecurringTransactions,
  createRecurringTransaction,
  updateRecurringTransaction,
  pauseRecurringTransaction,
  resumeRecurringTransaction,
  deleteRecurringTransaction,
} from '../../lib/api/recurring-transactions';
import { RecurringTransactionList } from '../../components/features/transactions/RecurringTransactionList';
import { RecurringTransactionDialog } from '../../components/features/transactions/RecurringTransactionDialog';
import type { RecurringTransaction, TransactionType } from '@dindin/shared';

export default function RecurringTransactionsScreen() {
  const { colors } = useTheme();
  const [transactions, setTransactions] = useState<RecurringTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [dialogType, setDialogType] = useState<TransactionType>('expense');
  const [selectedRecurring, setSelectedRecurring] = useState<RecurringTransaction | undefined>(
    undefined
  );

  useEffect(() => {
    loadTransactions();
  }, []);

  async function loadTransactions() {
    try {
      setIsLoading(true);
      const data = await getRecurringTransactions();
      setTransactions(data);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar as transações recorrentes');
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
    setSelectedRecurring(undefined);
    setDialogType('expense');
    setDialogVisible(true);
  }

  function handleAddIncome() {
    setSelectedRecurring(undefined);
    setDialogType('income');
    setDialogVisible(true);
  }

  function handleEdit(recurring: RecurringTransaction) {
    setSelectedRecurring(recurring);
    setDialogType(recurring.type);
    setDialogVisible(true);
  }

  async function handleSave(data: {
    amount: number;
    categoryId: string;
    description: string;
    dayOfMonth: number;
  }) {
    try {
      if (selectedRecurring) {
        await updateRecurringTransaction(selectedRecurring.id, data);
      } else {
        await createRecurringTransaction({
          ...data,
          type: dialogType,
        });
      }
      await loadTransactions();
      setDialogVisible(false);
      setSelectedRecurring(undefined);
    } catch (error) {
      throw error;
    }
  }

  async function handlePause(id: string) {
    try {
      await pauseRecurringTransaction(id);
      await loadTransactions();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível pausar a transação');
    }
  }

  async function handleResume(id: string) {
    try {
      await resumeRecurringTransaction(id);
      await loadTransactions();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível retomar a transação');
    }
  }

  async function handleDelete(id: string) {
    Alert.alert(
      'Confirmar exclusão',
      'Tem certeza que deseja excluir esta transação fixa?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteRecurringTransaction(id);
              await loadTransactions();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir a transação');
            }
          },
        },
      ]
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
    addButton: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      borderWidth: 1,
    },
    expenseButton: {
      borderColor: '#FEE2E2',
      backgroundColor: 'transparent',
    },
    incomeButton: {
      borderColor: '#D1FAE5',
      backgroundColor: 'transparent',
    },
    subtitle: {
      marginTop: theme.spacing.xs,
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
              <H1 weight="bold">Fixas</H1>
            </View>
            <View style={styles.headerButtons}>
              <TouchableOpacity
                style={[styles.addButton, styles.expenseButton]}
                onPress={handleAddExpense}
              >
                <Text variant="caption" weight="semibold" style={{ color: '#DC2626' }}>
                  + Despesa
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addButton, styles.incomeButton]}
                onPress={handleAddIncome}
              >
                <Text variant="caption" weight="semibold" style={{ color: '#16A34A' }}>
                  + Entrada
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text variant="body" color="secondary" style={styles.subtitle}>
            {isLoading ? '...' : `${transactions.length} transações fixas`}
          </Text>
        </View>

        {/* List */}
        <RecurringTransactionList
          transactions={transactions}
          onEdit={handleEdit}
          onPause={handlePause}
          onResume={handleResume}
          onDelete={handleDelete}
          isLoading={isLoading}
        />
      </ScrollView>

      {/* Dialog */}
      <RecurringTransactionDialog
        visible={dialogVisible}
        onClose={() => {
          setDialogVisible(false);
          setSelectedRecurring(undefined);
        }}
        type={dialogType}
        recurring={selectedRecurring}
        onSave={handleSave}
      />
    </SafeAreaView>
  );
}
