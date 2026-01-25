import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { H1, Text, Button } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useTheme } from '../../lib/hooks/useTheme';
import { getTransactions } from '../../lib/api/transactions';
import {
  getRecurringTransactions,
  createRecurringTransaction,
  updateRecurringTransaction,
  pauseRecurringTransaction,
  resumeRecurringTransaction,
  deleteRecurringTransaction,
} from '../../lib/api/recurring-transactions';
import {
  getScheduledTransactions,
  createScheduledTransaction,
  updateScheduledTransaction,
  cancelScheduledTransaction,
  deleteScheduledTransaction,
} from '../../lib/api/scheduled-transactions';
import { TransactionList } from '../../components/features/transactions/TransactionList';
import { TransactionEditModal } from '../../components/features/transactions/TransactionEditModal';
import { QuickAddModal } from '../../components/features/transactions/QuickAddModal';
import { RecurringTransactionList } from '../../components/features/transactions/RecurringTransactionList';
import { RecurringTransactionDialog } from '../../components/features/transactions/RecurringTransactionDialog';
import { ScheduledTransactionList } from '../../components/features/transactions/ScheduledTransactionList';
import { ScheduledTransactionDialog } from '../../components/features/transactions/ScheduledTransactionDialog';
import type { Transaction, TransactionType, RecurringTransaction, ScheduledTransaction } from '@dindin/shared';

type FilterType = 'all' | 'expense' | 'income' | 'recurring' | 'scheduled';

export default function TransactionsScreen() {
  const { colors } = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recurringTransactions, setRecurringTransactions] = useState<RecurringTransaction[]>([]);
  const [scheduledTransactions, setScheduledTransactions] = useState<ScheduledTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [addModalType, setAddModalType] = useState<TransactionType>('expense');

  // Recurring
  const [recurringDialogVisible, setRecurringDialogVisible] = useState(false);
  const [editingRecurring, setEditingRecurring] = useState<RecurringTransaction | undefined>();

  // Scheduled
  const [scheduledDialogVisible, setScheduledDialogVisible] = useState(false);
  const [editingScheduled, setEditingScheduled] = useState<ScheduledTransaction | undefined>();

  useEffect(() => {
    loadData();
  }, [filter]);

  async function loadData() {
    try {
      setIsLoading(true);
      if (filter === 'recurring') {
        const data = await getRecurringTransactions();
        setRecurringTransactions(data);
      } else if (filter === 'scheduled') {
        const data = await getScheduledTransactions();
        setScheduledTransactions(data);
      } else {
        const params = filter === 'all' ? {} : { type: filter as TransactionType };
        const data: Transaction[] = await getTransactions(params);
        setTransactions(data);
      }
    } catch (error) {
      console.warn('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }

  function handleAddExpense() {
    if (filter === 'recurring') {
      setAddModalType('expense');
      setEditingRecurring(undefined);
      setRecurringDialogVisible(true);
    } else if (filter === 'scheduled') {
      setAddModalType('expense');
      setEditingScheduled(undefined);
      setScheduledDialogVisible(true);
    } else {
      setAddModalType('expense');
      setAddModalVisible(true);
    }
  }

  function handleAddIncome() {
    if (filter === 'recurring') {
      setAddModalType('income');
      setEditingRecurring(undefined);
      setRecurringDialogVisible(true);
    } else if (filter === 'scheduled') {
      setAddModalType('income');
      setEditingScheduled(undefined);
      setScheduledDialogVisible(true);
    } else {
      setAddModalType('income');
      setAddModalVisible(true);
    }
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
      await loadData();
      setAddModalVisible(false);
    } catch {
      Alert.alert('Erro', 'Nao foi possivel criar a transacao');
    }
  }

  // Recurring handlers
  async function handleRecurringSave(data: {
    amount: number;
    categoryId: string;
    description: string;
    dayOfMonth: number;
  }) {
    if (editingRecurring) {
      await updateRecurringTransaction(editingRecurring.id, data);
    } else {
      await createRecurringTransaction({
        ...data,
        type: addModalType,
      });
    }
    await loadData();
  }

  async function handleRecurringPause(id: string) {
    await pauseRecurringTransaction(id);
    await loadData();
  }

  async function handleRecurringResume(id: string) {
    await resumeRecurringTransaction(id);
    await loadData();
  }

  async function handleRecurringDelete(id: string) {
    Alert.alert('Excluir', 'Deseja excluir esta transacao fixa?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await deleteRecurringTransaction(id);
          await loadData();
        },
      },
    ]);
  }

  function handleRecurringEdit(recurring: RecurringTransaction) {
    setAddModalType(recurring.type);
    setEditingRecurring(recurring);
    setRecurringDialogVisible(true);
  }

  // Scheduled handlers
  async function handleScheduledSave(data: {
    amount: number;
    categoryId: string;
    description: string;
    scheduledDate: string;
  }) {
    if (editingScheduled) {
      await updateScheduledTransaction(editingScheduled.id, data);
    } else {
      await createScheduledTransaction({
        ...data,
        type: addModalType,
      });
    }
    await loadData();
  }

  async function handleScheduledCancel(id: string) {
    Alert.alert('Cancelar', 'Deseja cancelar este agendamento?', [
      { text: 'Voltar', style: 'cancel' },
      {
        text: 'Cancelar agendamento',
        style: 'destructive',
        onPress: async () => {
          await cancelScheduledTransaction(id);
          await loadData();
        },
      },
    ]);
  }

  async function handleScheduledDelete(id: string) {
    Alert.alert('Excluir', 'Deseja excluir esta transacao agendada?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await deleteScheduledTransaction(id);
          await loadData();
        },
      },
    ]);
  }

  function handleScheduledEdit(scheduled: ScheduledTransaction) {
    setAddModalType(scheduled.type);
    setEditingScheduled(scheduled);
    setScheduledDialogVisible(true);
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
    await loadData();
  }

  const getAddButtonLabel = () => {
    if (filter === 'recurring') return 'Nova fixa';
    if (filter === 'scheduled') return 'Agendar';
    return '';
  };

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
    filtersContainer: {
      marginBottom: theme.spacing.lg,
    },
    filters: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
    },
    filterButton: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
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

  const renderContent = () => {
    if (filter === 'recurring') {
      return (
        <RecurringTransactionList
          transactions={recurringTransactions}
          onEdit={handleRecurringEdit}
          onPause={handleRecurringPause}
          onResume={handleRecurringResume}
          onDelete={handleRecurringDelete}
          isLoading={isLoading}
        />
      );
    }

    if (filter === 'scheduled') {
      return (
        <ScheduledTransactionList
          transactions={scheduledTransactions}
          onEdit={handleScheduledEdit}
          onCancel={handleScheduledCancel}
          onDelete={handleScheduledDelete}
          isLoading={isLoading}
        />
      );
    }

    return (
      <TransactionList
        transactions={transactions}
        onTransactionClick={handleTransactionClick}
        isLoading={isLoading}
      />
    );
  };

  const getSubtitle = () => {
    if (filter === 'recurring') {
      const active = recurringTransactions.filter((t) => t.status === 'active').length;
      return `${active} ativa${active !== 1 ? 's' : ''}`;
    }
    if (filter === 'scheduled') {
      const pending = scheduledTransactions.filter((t) => t.status === 'pending').length;
      return `${pending} pendente${pending !== 1 ? 's' : ''}`;
    }
    return `${transactions.length} registros`;
  };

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
              <H1 weight="bold">Movimentacoes</H1>
            </View>
            <View style={styles.headerButtons}>
              <Button
                variant="outline"
                size="sm"
                onPress={handleAddExpense}
                style={[styles.addButton, styles.expenseButton]}
              >
                <Text variant="caption" weight="semibold" style={{ color: '#DC2626' }}>
                  + {filter === 'recurring' || filter === 'scheduled' ? getAddButtonLabel() : 'Gasto'}
                </Text>
              </Button>
              {filter !== 'recurring' && filter !== 'scheduled' && (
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
              )}
            </View>
          </View>
          <Text variant="body" color="secondary" style={styles.subtitle}>
            {isLoading ? '...' : getSubtitle()}
          </Text>
        </View>

        {/* Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersContainer}
        >
          <View style={styles.filters}>
            {(['all', 'expense', 'income', 'recurring', 'scheduled'] as FilterType[]).map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.filterButton, filter === f && styles.filterButtonActive]}
                onPress={() => setFilter(f)}
              >
                <Text
                  variant="caption"
                  weight="semibold"
                  style={[
                    styles.filterButtonText,
                    filter === f && styles.filterButtonTextActive,
                  ]}
                >
                  {f === 'all' && 'Todos'}
                  {f === 'expense' && 'Gastos'}
                  {f === 'income' && 'Entradas'}
                  {f === 'recurring' && 'Fixos'}
                  {f === 'scheduled' && 'Agendadas'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Content */}
        {renderContent()}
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

      <RecurringTransactionDialog
        visible={recurringDialogVisible}
        onClose={() => {
          setRecurringDialogVisible(false);
          setEditingRecurring(undefined);
        }}
        type={addModalType}
        recurring={editingRecurring}
        onSave={handleRecurringSave}
      />

      <ScheduledTransactionDialog
        visible={scheduledDialogVisible}
        onClose={() => {
          setScheduledDialogVisible(false);
          setEditingScheduled(undefined);
        }}
        type={addModalType}
        scheduled={editingScheduled}
        onSave={handleScheduledSave}
      />
    </SafeAreaView>
  );
}
