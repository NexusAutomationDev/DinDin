import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { H1, Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useTheme } from '../../lib/hooks/useTheme';
import { getGoals, createGoal, updateGoal } from '../../lib/api/goals';
import { GoalList } from '../../components/features/goals/GoalList';
import { GoalForm } from '../../components/features/goals/GoalForm';
import type { Goal, GoalType } from '@dindin/shared';

export default function GoalsScreen() {
  const { colors } = useTheme();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | undefined>(undefined);

  useEffect(() => {
    loadGoals();
  }, []);

  async function loadGoals() {
    try {
      setIsLoading(true);
      const data: Goal[] = await getGoals();
      setGoals(data);
    } catch (error) {
      console.warn('Failed to load goals:', error);
      // Keep default state (empty array) to show empty list
    } finally {
      setIsLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadGoals();
    setRefreshing(false);
  }

  function handleGoalClick(goal: Goal) {
    setSelectedGoal(goal);
    setFormVisible(true);
  }

  function handleNewGoal() {
    setSelectedGoal(undefined);
    setFormVisible(true);
  }

  async function handleGoalSave(data: {
    title: string;
    emoji: string;
    targetAmount: number;
    percentage: number;
    deadline: string;
    type: GoalType;
  }) {
    try {
      if (selectedGoal) {
        await updateGoal(selectedGoal.id, data);
      } else {
        await createGoal(data);
      }
      await loadGoals();
      setFormVisible(false);
      setSelectedGoal(undefined);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar a meta');
      throw error;
    }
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
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.lg,
    },
    addButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.colors.primary[500],
      justifyContent: 'center',
      alignItems: 'center',
    },
    addButtonText: {
      fontSize: 24,
      color: '#FFFFFF',
      fontWeight: 'bold',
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
          <H1 weight="bold">Metas</H1>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleNewGoal}
            activeOpacity={0.8}
          >
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Goals List */}
        <GoalList goals={goals} onGoalClick={handleGoalClick} isLoading={isLoading} />
      </ScrollView>

      {/* Goal Form Modal */}
      <GoalForm
        visible={formVisible}
        onClose={() => {
          setFormVisible(false);
          setSelectedGoal(undefined);
        }}
        goal={selectedGoal}
        onSave={handleGoalSave}
      />
    </SafeAreaView>
  );
}
