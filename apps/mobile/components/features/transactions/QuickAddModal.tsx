import React, { useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { CategoryPicker } from './CategoryPicker';
import { AmountInput } from './AmountInput';
import { haptics } from '../../../lib/utils/haptics';
import { createScheduledTransaction } from '../../../lib/api/scheduled-transactions';
import type { TransactionType, Category } from '@dindin/shared';

interface QuickAddModalProps {
  visible: boolean;
  onClose: () => void;
  type: TransactionType;
  onSave: (_data: { amount: number; categoryId: string; description: string }) => void;
  initialAmount?: number;
  initialDescription?: string;
}

export function QuickAddModal({
  visible,
  onClose,
  type,
  onSave,
  initialAmount,
  initialDescription,
}: QuickAddModalProps) {
  const [amount, setAmount] = useState(initialAmount ?? 0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [description, setDescription] = useState(initialDescription ?? '');
  const [isRecurring, setIsRecurring] = useState(false);
  const [isPending, setIsPending] = useState(false);

  // Date fields (default: today)
  const today = new Date();
  const [day, setDay] = useState(String(today.getDate()).padStart(2, '0'));
  const [month, setMonth] = useState(String(today.getMonth() + 1).padStart(2, '0'));
  const [year, setYear] = useState(String(today.getFullYear()));

  const isScheduled = () => {
    const d = parseInt(day, 10);
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);
    if (isNaN(d) || isNaN(m) || isNaN(y)) return false;

    const selectedDate = new Date(y, m - 1, d);
    selectedDate.setHours(0, 0, 0, 0);
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    return selectedDate > todayDate;
  };

  const formatDateForApi = () => {
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  const handleCategorySelect = (category: Category) => {
    setCategoryId(category.id);
    haptics.selection();
  };

  const resetForm = () => {
    setAmount(0);
    setCategoryId(null);
    setDescription('');
    setIsRecurring(false);
    const now = new Date();
    setDay(String(now.getDate()).padStart(2, '0'));
    setMonth(String(now.getMonth() + 1).padStart(2, '0'));
    setYear(String(now.getFullYear()));
  };

  const handleSubmit = async () => {
    if (amount > 0 && categoryId) {
      setIsPending(true);
      try {
        if (isScheduled() && !isRecurring) {
          // Transação agendada para data futura
          await createScheduledTransaction({
            type,
            amount,
            categoryId,
            description: description || (type === 'expense' ? 'Gasto agendado' : 'Entrada agendada'),
            scheduledDate: formatDateForApi(),
          });
          haptics.success();
        } else {
          haptics.success();
          onSave({ amount, categoryId, description });
        }
        resetForm();
        onClose();
      } catch {
        haptics.error();
      } finally {
        setIsPending(false);
      }
    } else {
      haptics.warning();
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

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
    dateContainer: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
    },
    dateInput: {
      flex: 1,
      borderWidth: 1,
      borderColor: theme.colors.light.border,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md,
      fontSize: 16,
      backgroundColor: theme.colors.light.card,
      color: theme.colors.gray[900],
      textAlign: 'center',
    },
    dateInputSmall: {
      flex: 0.7,
    },
    dateInputLarge: {
      flex: 1.3,
    },
    helperText: {
      marginTop: theme.spacing.xs,
      fontSize: 12,
      color: '#D97706',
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
                {type === 'expense' ? '➖' : '➕'}
              </Text>
              <H3 weight="bold">
                {type === 'expense' ? 'Registrar gasto' : 'Registrar entrada'}
              </H3>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Amount */}
            <View style={styles.section}>
              <Text style={styles.label}>Quanto?</Text>
              <AmountInput type={type} value={amount} onChange={setAmount} />
            </View>

            {/* Category */}
            <View style={styles.section}>
              <Text style={styles.label}>Categoria</Text>
              <CategoryPicker
                type={type}
                selected={categoryId}
                onSelect={handleCategorySelect}
              />
            </View>

            {/* Description */}
            <View style={styles.section}>
              <Text style={styles.label}>
                Descrição {isRecurring || isScheduled() ? '' : '(opcional)'}
              </Text>
              <TextInput
                style={styles.input}
                placeholder={
                  type === 'expense'
                    ? 'Ex: Almoço, Netflix...'
                    : 'Ex: Salário, Freela...'
                }
                placeholderTextColor={theme.colors.gray[400]}
                value={description}
                onChangeText={setDescription}
              />
            </View>

            {/* Date */}
            <View style={styles.section}>
              <Text style={styles.label}>Data</Text>
              <View style={styles.dateContainer}>
                <TextInput
                  style={[styles.dateInput, styles.dateInputSmall]}
                  placeholder="DD"
                  placeholderTextColor={theme.colors.gray[400]}
                  value={day}
                  onChangeText={(text) => setDay(text.replace(/\D/g, '').slice(0, 2))}
                  keyboardType="number-pad"
                  maxLength={2}
                  editable={!isRecurring}
                />
                <TextInput
                  style={[styles.dateInput, styles.dateInputSmall]}
                  placeholder="MM"
                  placeholderTextColor={theme.colors.gray[400]}
                  value={month}
                  onChangeText={(text) => setMonth(text.replace(/\D/g, '').slice(0, 2))}
                  keyboardType="number-pad"
                  maxLength={2}
                  editable={!isRecurring}
                />
                <TextInput
                  style={[styles.dateInput, styles.dateInputLarge]}
                  placeholder="AAAA"
                  placeholderTextColor={theme.colors.gray[400]}
                  value={year}
                  onChangeText={(text) => setYear(text.replace(/\D/g, '').slice(0, 4))}
                  keyboardType="number-pad"
                  maxLength={4}
                  editable={!isRecurring}
                />
              </View>
              {isScheduled() && !isRecurring && (
                <Text style={styles.helperText}>
                  📅 Data futura - será criada como transação agendada
                </Text>
              )}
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
                  {isRecurring
                    ? 'Criar transação fixa'
                    : isScheduled()
                      ? 'Agendar transação'
                      : type === 'expense'
                        ? 'Registrar gasto'
                        : 'Registrar entrada'}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
