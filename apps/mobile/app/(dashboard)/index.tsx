import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { H1, Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useTheme } from '../../lib/hooks/useTheme';
import { StreakBadge } from '../../components/features/dashboard/StreakBadge';
import { BalanceCard } from '../../components/features/dashboard/BalanceCard';
import { QuickActions } from '../../components/features/dashboard/QuickActions';
import { DailySummary } from '../../components/features/dashboard/DailySummary';
import { RecentTransactions } from '../../components/features/dashboard/RecentTransactions';

export default function DashboardScreen() {
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  async function onRefresh() {
    setRefreshing(true);
    // Incrementa o refreshKey para forçar reload de todos componentes
    setRefreshKey((prev) => prev + 1);
    // Simula um pequeno delay para feedback visual
    await new Promise((resolve) => setTimeout(resolve, 500));
    setRefreshing(false);
  }

  function handleAddExpense() {
    Alert.alert(
      'Adicionar Gasto',
      'Funcionalidade em desenvolvimento. Em breve você poderá adicionar gastos diretamente aqui!',
      [{ text: 'OK' }]
    );
  }

  function handleAddIncome() {
    Alert.alert(
      'Adicionar Entrada',
      'Funcionalidade em desenvolvimento. Em breve você poderá adicionar entradas diretamente aqui!',
      [{ text: 'OK' }]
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
    greeting: {
      flex: 1,
      marginRight: theme.spacing.md,
    },
    subtitle: {
      marginTop: theme.spacing.xs,
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.greeting}>
              <H1 weight="bold">E ai! 👋</H1>
            </View>
            <StreakBadge />
          </View>
          <Text variant="body" color="secondary" style={styles.subtitle}>
            Como ta a grana hoje?
          </Text>
        </View>

        {/* Balance Card */}
        <BalanceCard refreshKey={refreshKey} />

        {/* Quick Actions */}
        <QuickActions onAddExpense={handleAddExpense} onAddIncome={handleAddIncome} />

        {/* Daily Summary */}
        <DailySummary refreshKey={refreshKey} />

        {/* Recent Transactions */}
        <RecentTransactions refreshKey={refreshKey} />
      </ScrollView>
    </SafeAreaView>
  );
}
