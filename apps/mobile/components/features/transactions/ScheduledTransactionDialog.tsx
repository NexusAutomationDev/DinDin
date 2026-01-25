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
import type { ScheduledTransaction, Category, TransactionType } from '@dindin/shared';

interface ScheduledTransactionDialogProps {
  visible: boolean;
  onClose: () => void;
  type: TransactionType;
  scheduled?: ScheduledTransaction;
  onSave: (_data: {
    amount: number;
    categoryId: string;
    description: string;
    scheduledDate: string;
  }) => Promise<void>;
}

export function ScheduledTransactionDialog({
  visible,
  onClose,
  type,
  scheduled,
  onSave,
}: ScheduledTransactionDialogProps) {
  const [amount, setAmount] = useState(0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (scheduled) {
      setAmount(scheduled.amount);
      setCategoryId(scheduled.categoryId);
      setDescription(scheduled.description || '');
      const date = new Date(scheduled.scheduledDate + 'T00:00:00');
      setDay(String(date.getDate()).padStart(2, '0'));
      setMonth(String(date.getMonth() + 1).padStart(2, '0'));
      setYear(String(date.getFullYear()));
    } else {
      // Reset com data de amanha
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setAmount(0);
      setCategoryId(null);
      setDescription('');
      setDay(String(tomorrow.getDate()).padStart(2, '0'));
      setMonth(String(tomorrow.getMonth() + 1).padStart(2, '0'));
      setYear(String(tomorrow.getFullYear()));
    }
  }, [scheduled, visible]);

  const handleCategorySelect = (category: Category) => {
    setCategoryId(category.id);
    haptics.selection();
  };

  const formatDateForApi = () => {
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  const isValidDate = () => {
    const d = parseInt(day, 10);
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);

    if (isNaN(d) || isNaN(m) || isNaN(y)) return false;
    if (d < 1 || d > 31) return false;
    if (m < 1 || m > 12) return false;
    if (y < 2024 || y > 2100) return false;

    const date = new Date(y, m - 1, d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return date >= today;
  };

  const handleSubmit = async () => {
    if (!categoryId || amount <= 0 || !description) {
      haptics.warning();
      Alert.alert('Atencao', 'Preencha todos os campos obrigatorios');
      return;
    }

    if (!isValidDate()) {
      haptics.warning();
      Alert.alert('Atencao', 'Data invalida. Use uma data de hoje ou no futuro.');
      return;
    }

    setIsPending(true);
    try {
      await onSave({
        amount,
        categoryId,
        description,
        scheduledDate: formatDateForApi(),
      });
      haptics.success();
      onClose();
    } catch {
      haptics.error();
      Alert.alert('Erro', 'Nao foi possivel salvar a transacao agendada');
    } finally {
      setIsPending(false);
    }
  };

  const isValid = amount > 0 && categoryId && description && isValidDate();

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
      color: theme.colors.gray[500],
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
                {scheduled ? 'Editar' : 'Agendar'} transacao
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
                Descricao <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                placeholder={
                  type === 'expense' ? 'Ex: Presente, Viagem...' : 'Ex: Bonus, Freelance...'
                }
                placeholderTextColor={theme.colors.gray[400]}
                value={description}
                onChangeText={setDescription}
              />
            </View>

            {/* Date */}
            <View style={styles.section}>
              <Text style={styles.label}>
                Data <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.dateContainer}>
                <TextInput
                  style={[styles.dateInput, styles.dateInputSmall]}
                  placeholder="DD"
                  placeholderTextColor={theme.colors.gray[400]}
                  value={day}
                  onChangeText={(text) => setDay(text.replace(/\D/g, '').slice(0, 2))}
                  keyboardType="number-pad"
                  maxLength={2}
                />
                <TextInput
                  style={[styles.dateInput, styles.dateInputSmall]}
                  placeholder="MM"
                  placeholderTextColor={theme.colors.gray[400]}
                  value={month}
                  onChangeText={(text) => setMonth(text.replace(/\D/g, '').slice(0, 2))}
                  keyboardType="number-pad"
                  maxLength={2}
                />
                <TextInput
                  style={[styles.dateInput, styles.dateInputLarge]}
                  placeholder="AAAA"
                  placeholderTextColor={theme.colors.gray[400]}
                  value={year}
                  onChangeText={(text) => setYear(text.replace(/\D/g, '').slice(0, 4))}
                  keyboardType="number-pad"
                  maxLength={4}
                />
              </View>
              <Text style={styles.helperText}>
                Quando a data chegar, a transacao sera lancada automaticamente
              </Text>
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
                  {scheduled ? 'Salvar alteracoes' : 'Agendar transacao'}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
