import React, { useState, useEffect } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { CategoryPicker } from './CategoryPicker';
import { AmountInput } from './AmountInput';
import { haptics } from '../../../lib/utils/haptics';
import type { Transaction, Category } from '@dindin/shared';

interface TransactionEditModalProps {
  visible: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  onUpdate: () => void;
}

export function TransactionEditModal({
  visible,
  onClose,
  transaction,
  onUpdate,
}: TransactionEditModalProps) {
  const [amount, setAmount] = useState(0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (transaction) {
      setAmount(transaction.amount);
      setCategoryId(transaction.categoryId);
      setDescription(transaction.description || '');
      setIsRecurring(false);
      setShowDeleteConfirm(false);
    }
  }, [transaction]);

  const handleCategorySelect = (category: Category) => {
    setCategoryId(category.id);
    haptics.selection();
  };

  const handleSave = async () => {
    if (!transaction || !categoryId || amount <= 0) {
      haptics.warning();
      return;
    }

    setIsPending(true);
    try {
      if (isRecurring) {
        // TODO: Converter para transação recorrente
        // Requer RecurringTransactions API
        Alert.alert('Info', 'Funcionalidade de transações recorrentes será implementada em breve');
      } else {
        const { updateTransaction } = await import('../../../lib/api/transactions');
        await updateTransaction(transaction.id, {
          amount,
          category: categoryId,
          description,
        });
        haptics.success();
        onUpdate();
        onClose();
      }
    } catch (error) {
      haptics.error();
      Alert.alert('Erro', 'Não foi possível atualizar a transação');
    } finally {
      setIsPending(false);
    }
  };

  const handleDelete = async () => {
    if (!transaction) return;

    setIsPending(true);
    try {
      const { deleteTransaction } = await import('../../../lib/api/transactions');
      await deleteTransaction(transaction.id);
      haptics.success();
      onUpdate();
      onClose();
    } catch (error) {
      haptics.error();
      Alert.alert('Erro', 'Não foi possível excluir a transação');
    } finally {
      setIsPending(false);
    }
  };

  const handleClose = () => {
    setShowDeleteConfirm(false);
    onClose();
  };

  if (!transaction) return null;

  const isValid = amount > 0 && categoryId;

  const styles = StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    container: {
      flex: 1,
      backgroundColor: theme.colors.light.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.light.border,
    },
    headerTitle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    closeButton: {
      padding: theme.spacing.xs,
    },
    closeText: {
      fontSize: 24,
      color: theme.colors.gray[600],
    },
    scrollContent: {
      padding: theme.spacing.lg,
    },
    section: {
      marginBottom: theme.spacing.xl,
    },
    label: {
      marginBottom: theme.spacing.sm,
      fontSize: 14,
      fontWeight: '500',
      color: theme.colors.gray[600],
    },
    input: {
      borderWidth: 1,
      borderColor: theme.colors.light.border,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md,
      fontSize: 16,
      backgroundColor: theme.colors.light.card,
      color: theme.colors.gray[900],
    },
    recurringToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.light.border,
      borderRadius: theme.borderRadius.lg,
      backgroundColor: theme.colors.light.card,
    },
    recurringText: {
      flex: 1,
    },
    footer: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.lg,
    },
    deleteButton: {
      width: 48,
      height: 48,
      borderRadius: theme.borderRadius.lg,
      borderWidth: 1,
      borderColor: '#FCA5A5', // red-300
      backgroundColor: '#FEE2E2', // red-100
      alignItems: 'center',
      justifyContent: 'center',
    },
    deleteIcon: {
      fontSize: 20,
    },
    saveButton: {
      flex: 1,
      backgroundColor: theme.colors.primary[500],
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.lg,
      alignItems: 'center',
    },
    saveButtonDisabled: {
      backgroundColor: theme.colors.gray[300],
    },
    saveButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    confirmContainer: {
      padding: theme.spacing.xl,
      alignItems: 'center',
    },
    confirmText: {
      textAlign: 'center',
      marginBottom: theme.spacing.lg,
      color: theme.colors.gray[600],
    },
    confirmButtons: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      width: '100%',
    },
    confirmButton: {
      flex: 1,
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.lg,
      alignItems: 'center',
    },
    cancelButton: {
      backgroundColor: theme.colors.gray[200],
    },
    confirmDeleteButton: {
      backgroundColor: '#DC2626', // red-600
    },
    buttonText: {
      fontSize: 16,
      fontWeight: '600',
    },
    cancelButtonText: {
      color: theme.colors.gray[700],
    },
    deleteButtonText: {
      color: '#FFFFFF',
    },
  });

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.container} edges={['top']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitle}>
              <Text style={{ fontSize: 20 }}>
                {transaction.type === 'expense' ? '➖' : '➕'}
              </Text>
              <H3 weight="bold">
                {transaction.type === 'expense' ? 'Editar gasto' : 'Editar entrada'}
              </H3>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          </View>

          {showDeleteConfirm ? (
            <View style={styles.confirmContainer}>
              <Text style={styles.confirmText}>
                Tem certeza que deseja excluir esta transação?
              </Text>
              <View style={styles.confirmButtons}>
                <TouchableOpacity
                  style={[styles.confirmButton, styles.cancelButton]}
                  onPress={() => setShowDeleteConfirm(false)}
                  disabled={isPending}
                >
                  <Text style={[styles.buttonText, styles.cancelButtonText]}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.confirmButton, styles.confirmDeleteButton]}
                  onPress={handleDelete}
                  disabled={isPending}
                >
                  {isPending ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={[styles.buttonText, styles.deleteButtonText]}>Excluir</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.scrollContent}>
              {/* Amount */}
              <View style={styles.section}>
                <Text style={styles.label}>Quanto?</Text>
                <AmountInput type={transaction.type} value={amount} onChange={setAmount} />
              </View>

              {/* Category */}
              <View style={styles.section}>
                <Text style={styles.label}>Categoria</Text>
                <CategoryPicker
                  type={transaction.type}
                  selected={categoryId}
                  onSelect={handleCategorySelect}
                />
              </View>

              {/* Description */}
              <View style={styles.section}>
                <Text style={styles.label}>Descrição (opcional)</Text>
                <TextInput
                  style={styles.input}
                  placeholder={
                    transaction.type === 'expense' ? 'Ex: Almoço' : 'Ex: Salário'
                  }
                  placeholderTextColor={theme.colors.gray[400]}
                  value={description}
                  onChangeText={setDescription}
                />
              </View>

              {/* Recurring Toggle */}
              <View style={styles.section}>
                <View style={styles.recurringToggle}>
                  <View style={styles.recurringText}>
                    <Text variant="body" weight="medium">
                      Transação fixa?
                    </Text>
                    <Text variant="caption" color="secondary">
                      Repete todo mês automaticamente
                    </Text>
                  </View>
                  <Switch
                    value={isRecurring}
                    onValueChange={(value) => {
                      setIsRecurring(value);
                      haptics.selection();
                    }}
                    trackColor={{
                      false: theme.colors.gray[300],
                      true: theme.colors.primary[500],
                    }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              </View>

              {/* Footer Buttons */}
              <View style={styles.footer}>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => {
                    haptics.warning();
                    setShowDeleteConfirm(true);
                  }}
                  disabled={isPending}
                >
                  <Text style={styles.deleteIcon}>🗑️</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveButton, (!isValid || isPending) && styles.saveButtonDisabled]}
                  onPress={handleSave}
                  disabled={!isValid || isPending}
                  activeOpacity={0.8}
                >
                  {isPending ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator size="small" color="#FFFFFF" />
                      <Text style={styles.saveButtonText}>Salvando...</Text>
                    </View>
                  ) : (
                    <Text style={styles.saveButtonText}>
                      {isRecurring ? 'Converter para fixa' : 'Salvar alterações'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
