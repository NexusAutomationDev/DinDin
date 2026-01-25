import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { H1, Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useTheme } from '../../lib/hooks/useTheme';
import { getMonthlySummary } from '../../lib/api/summary';
import { MonthlySummaryCard } from '../../components/features/summary/MonthlySummaryCard';
import { InsightCard } from '../../components/features/summary/InsightCard';
import { CategoryBreakdown } from '../../components/features/summary/CategoryBreakdown';
import type { MonthlySummary } from '@dindin/shared';

export default function SummaryScreen() {
  const { colors } = useTheme();
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentMonth, setCurrentMonth] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  useEffect(() => {
    loadSummary();
  }, [currentMonth]);

  async function loadSummary() {
    try {
      setIsLoading(true);
      const [year, month] = currentMonth.split('-').map(Number);
      const data = await getMonthlySummary(year, month);
      setSummary(data);
    } catch (error) {
      console.warn('Failed to load summary:', error);
      // Keep default state (null) to show empty UI
    } finally {
      setIsLoading(false);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadSummary();
    setRefreshing(false);
  }

  function formatMonthDisplay(month: string): string {
    const [year, m] = month.split('-');
    const date = new Date(parseInt(year), parseInt(m) - 1);
    return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }

  function navigateMonth(direction: 'prev' | 'next') {
    const [year, month] = currentMonth.split('-').map(Number);
    const date = new Date(year, month - 1);
    if (direction === 'prev') {
      date.setMonth(date.getMonth() - 1);
    } else {
      date.setMonth(date.getMonth() + 1);
    }
    const newMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    setCurrentMonth(newMonth);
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
      marginBottom: theme.spacing.sm,
    },
    monthNav: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    monthButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: theme.colors.light.border,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.light.card,
    },
    monthText: {
      minWidth: 140,
      textAlign: 'center',
      textTransform: 'capitalize',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: theme.spacing.xl * 3,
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
            <H1 weight="bold">Resumo</H1>
            <View style={styles.monthNav}>
              <TouchableOpacity
                style={styles.monthButton}
                onPress={() => navigateMonth('prev')}
              >
                <Text variant="body">‹</Text>
              </TouchableOpacity>
              <Text variant="body" weight="medium" style={styles.monthText}>
                {formatMonthDisplay(currentMonth)}
              </Text>
              <TouchableOpacity
                style={styles.monthButton}
                onPress={() => navigateMonth('next')}
              >
                <Text variant="body">›</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          </View>
        ) : (
          <>
            {/* Summary Cards */}
            <MonthlySummaryCard
              totalIncome={summary?.totalIncome ?? 0}
              totalExpense={summary?.totalExpense ?? 0}
              balance={summary?.balance ?? 0}
            />

            {/* Insight */}
            <InsightCard insight={summary?.insight ?? ''} />

            {/* Category Breakdown */}
            <CategoryBreakdown categories={summary?.byCategory ?? []} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
