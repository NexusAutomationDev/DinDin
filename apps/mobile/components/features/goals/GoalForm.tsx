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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { EmojiPicker } from './EmojiPicker';
import { haptics } from '../../../lib/utils/haptics';
import type { Goal, GoalType } from '@dindin/shared';

interface GoalFormProps {
  visible: boolean;
  onClose: () => void;
  goal?: Goal;
  onSave: (data: {
    title: string;
    emoji: string;
    targetAmount: number;
    percentage: number;
    deadline: string;
    type: GoalType;
  }) => Promise<void>;
}

const typeOptions: { value: GoalType; label: string; description: string }[] = [
  { value: 'weekly', label: 'Semanal', description: 'Meta pra essa semana' },
  { value: 'monthly', label: 'Mensal', description: 'Meta do mês' },
  { value: 'event', label: 'Evento', description: 'Meta pra uma ocasião' },
];

const percentageOptions = [
  { value: 10, label: '10%' },
  { value: 20, label: '20%' },
  { value: 30, label: '30%' },
  { value: 50, label: '50%' },
  { value: 100, label: '100%' },
];

export function GoalForm({ visible, onClose, goal, onSave }: GoalFormProps) {
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [amount, setAmount] = useState('');
  const [percentage, setPercentage] = useState(20);
  const [deadline, setDeadline] = useState('');
  const [type, setType] = useState<GoalType>('weekly');
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (goal) {
      setTitle(goal.title);
      setEmoji(goal.emoji);
      setAmount((goal.targetAmount / 100).toFixed(2));
      setPercentage(goal.percentage);
      setDeadline(goal.deadline);
      setType(goal.type);
    } else {
      // Reset form
      setTitle('');
      setEmoji('🎯');
      setAmount('');
      setPercentage(20);
      setDeadline('');
      setType('weekly');
    }
  }, [goal, visible]);

  const handleSubmit = async () => {
    if (!title || !amount || !deadline) {
      haptics.warning();
      return;
    }

    setIsPending(true);
    try {
      const amountCents = Math.round(parseFloat(amount.replace(',', '.')) * 100);
      await onSave({
        title,
        emoji,
        targetAmount: amountCents,
        percentage,
        deadline,
        type,
      });
      haptics.success();
      onClose();
    } catch (error) {
      haptics.error();
    } finally {
      setIsPending(false);
    }
  };

  const isValid = title && amount && deadline && percentage;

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
    hint: {
      marginTop: theme.spacing.xs,
      marginBottom: theme.spacing.sm,
      fontSize: 12,
      color: theme.colors.gray[500],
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
    percentageContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
    },
    percentageButton: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.xl,
      backgroundColor: theme.colors.gray[100],
    },
    percentageButtonSelected: {
      backgroundColor: theme.colors.primary[500],
    },
    percentageText: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.colors.gray[700],
    },
    percentageTextSelected: {
      color: '#FFFFFF',
    },
    typeContainer: {
      gap: theme.spacing.sm,
    },
    typeButton: {
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.lg,
      backgroundColor: theme.colors.gray[100],
      borderWidth: 1,
      borderColor: 'transparent',
    },
    typeButtonSelected: {
      backgroundColor: theme.colors.primary[100],
      borderColor: theme.colors.primary[500],
    },
    typeLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.gray[900],
    },
    typeDescription: {
      fontSize: 12,
      color: theme.colors.gray[600],
      marginTop: 2,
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
              <Text style={{ fontSize: 20 }}>🎯</Text>
              <H3 weight="bold">{goal ? 'Editar meta' : 'Nova meta'}</H3>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Emoji */}
            <View style={styles.section}>
              <Text style={styles.label}>Escolha um emoji</Text>
              <EmojiPicker
                selected={emoji}
                onSelect={(e) => {
                  setEmoji(e);
                  haptics.selection();
                }}
              />
            </View>

            {/* Title */}
            <View style={styles.section}>
              <Text style={styles.label}>Qual a meta?</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Não estourar no rolê"
                placeholderTextColor={theme.colors.gray[400]}
                value={title}
                onChangeText={setTitle}
              />
            </View>

            {/* Amount */}
            <View style={styles.section}>
              <Text style={styles.label}>Quanto quer guardar? (R$)</Text>
              <TextInput
                style={styles.input}
                placeholder="200.00"
                placeholderTextColor={theme.colors.gray[400]}
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Percentage */}
            <View style={styles.section}>
              <Text style={styles.label}>Quanto do seu saldo vai pra essa meta?</Text>
              <Text style={styles.hint}>
                Ex: se você tem R$100 e escolher 20%, R$20 vão pra essa meta
              </Text>
              <View style={styles.percentageContainer}>
                {percentageOptions.map((opt) => {
                  const isSelected = percentage === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[
                        styles.percentageButton,
                        isSelected && styles.percentageButtonSelected,
                      ]}
                      onPress={() => {
                        setPercentage(opt.value);
                        haptics.selection();
                      }}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.percentageText,
                          isSelected && styles.percentageTextSelected,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Type */}
            <View style={styles.section}>
              <Text style={styles.label}>Tipo de meta</Text>
              <View style={styles.typeContainer}>
                {typeOptions.map((opt) => {
                  const isSelected = type === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.typeButton, isSelected && styles.typeButtonSelected]}
                      onPress={() => {
                        setType(opt.value);
                        haptics.selection();
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.typeLabel}>{opt.label}</Text>
                      <Text style={styles.typeDescription}>{opt.description}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Deadline */}
            <View style={styles.section}>
              <Text style={styles.label}>Até quando?</Text>
              <TextInput
                style={styles.input}
                placeholder="AAAA-MM-DD"
                placeholderTextColor={theme.colors.gray[400]}
                value={deadline}
                onChangeText={setDeadline}
              />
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
                  {goal ? 'Salvar alterações' : 'Criar meta'}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
