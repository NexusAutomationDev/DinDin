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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { CategoryPicker } from './CategoryPicker';
import { AmountInput } from './AmountInput';
import { haptics } from '../../../lib/utils/haptics';
import type { RecurringTransaction, Category, TransactionType } from '@dindin/shared';

interface RecurringTransactionDialogProps {
  visible: boolean;
  onClose: () => void;
  type: TransactionType;
  recurring?: RecurringTransaction;
  onSave: (data: {
    amount: number;
    categoryId: string;
    description: string;
    dayOfMonth: number;
  }) => Promise<void>;
}

export function RecurringTransactionDialog({
  visible,
  onClose,
  type,
  recurring,
  onSave,
}: RecurringTransactionDialogProps) {
  const [amount, setAmount] = useState(0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [dayOfMonth, setDayOfMonth] = useState(1);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (recurring) {
      setAmount(recurring.amount);
      setCategoryId(recurring.categoryId);
      setDescription(recurring.description || '');
      setDayOfMonth(recurring.dayOfMonth);
    } else {
      // Reset
      setAmount(0);
      setCategoryId(null);
      setDescription('');
      setDayOfMonth(1);
    }
  }, [recurring, visible]);

  const handleCategorySelect = (category: Category) => {
    setCategoryId(category.id);
    haptics.selection();
  };

  const handleSubmit = async () => {
    if (!categoryId || amount <= 0 || !description) {
      haptics.warning();
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios');
      return;
    }

    setIsPending(true);
    try {
      await onSave({
        amount,
        categoryId,
        description,
        dayOfMonth,
      });
      haptics.success();
      onClose();
    } catch (error) {
      haptics.error();
      Alert.alert('Erro', 'Não foi possível salvar a transação recorrente');
    } finally {
      setIsPending(false);
    }
  };

  const isValid = amount > 0 && categoryId && description;

  // Generate day options (1-31)
  const dayOptions = Array.from({ length: 31 }, (_, i) => i + 1);

  const styles = StyleSheet.create({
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
    required: {
      color: '#DC2626',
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
    dayPickerContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.xs,
    },
    dayButton: {
      width: 44,
      height: 44,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.gray[100],
      justifyContent: 'center',
      alignItems: 'center',
    },
    dayButtonSelected: {
      backgroundColor: theme.colors.primary[500],
    },
    dayText: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.colors.gray[700],
    },
    dayTextSelected: {
      color: '#FFFFFF',
    },
    submitButton: {
      backgroundColor: theme.colors.primary[500],
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.lg,
      alignItems: 'center',
      marginTop: theme.spacing.lg,
    },
    submitButtonDisabled: {
      backgroundColor: theme.colors.gray[300],
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
  });

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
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
                {type === 'expense' ? '➖' : '➕'}
              </Text>
              <H3 weight="bold">
                {recurring ? 'Editar' : 'Nova'} transação fixa
              </H3>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Amount */}
            <View style={styles.section}>
              <Text style={styles.label}>
                Quanto? <Text style={styles.required}>*</Text>
              </Text>
              <AmountInput type={type} value={amount} onChange={setAmount} />
            </View>

            {/* Category */}
            <View style={styles.section}>
              <Text style={styles.label}>
                Categoria <Text style={styles.required}>*</Text>
              </Text>
              <CategoryPicker
                type={type}
                selected={categoryId}
                onSelect={handleCategorySelect}
              />
            </View>

            {/* Description */}
            <View style={styles.section}>
              <Text style={styles.label}>
                Descrição <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                placeholder={
                  type === 'expense' ? 'Ex: Netflix, Aluguel...' : 'Ex: Salário, Freela...'
                }
                placeholderTextColor={theme.colors.gray[400]}
                value={description}
                onChangeText={setDescription}
              />
            </View>

            {/* Day of Month */}
            <View style={styles.section}>
              <Text style={styles.label}>
                Dia do mês <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.dayPickerContainer}>
                {dayOptions.map((day) => {
                  const isSelected = dayOfMonth === day;
                  return (
                    <TouchableOpacity
                      key={day}
                      style={[styles.dayButton, isSelected && styles.dayButtonSelected]}
                      onPress={() => {
                        setDayOfMonth(day);
                        haptics.selection();
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, (!isValid || isPending) && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={!isValid || isPending}
              activeOpacity={0.8}
            >
              {isPending ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.submitButtonText}>Salvando...</Text>
                </View>
              ) : (
                <Text style={styles.submitButtonText}>
                  {recurring ? 'Salvar alterações' : 'Criar transação fixa'}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
