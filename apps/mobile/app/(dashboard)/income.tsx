import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/hooks/useTheme';
import {
  getIncomeSources,
  getIncomeSummary,
  deleteIncomeSource,
} from '../../lib/api/income-sources';
import type { IncomeSource, IncomeSummary } from '@dindin/shared';

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const TYPE_LABELS: Record<string, string> = {
  salary: 'Salário',
  freelance: 'Freelance',
  dividends: 'Dividendos',
  rent: 'Aluguel',
  pension: 'Pensão',
  business: 'Negócio',
  other: 'Outro',
};

const FREQ_LABELS: Record<string, string> = {
  weekly: 'semanal',
  biweekly: 'quinzenal',
  monthly: 'mensal',
  yearly: 'anual',
  variable: 'variável',
};

const FREQ_MULTIPLIER: Record<string, number> = {
  weekly: 4.33,
  biweekly: 2.17,
  monthly: 1,
  yearly: 1 / 12,
  variable: 1,
};

function getMonthlyAmount(source: IncomeSource): number {
  return Math.round(source.amount * (FREQ_MULTIPLIER[source.frequency] ?? 1));
}

function SummaryCard({ summary }: { summary: IncomeSummary }) {
  const isGoodSavings = summary.savingsRate >= 20;
  return (
    <View style={styles.summaryCard}>
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Renda mensal</Text>
          <Text style={styles.statValue}>{formatMoney(summary.totalMonthlyIncome)}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Gastos médios</Text>
          <Text style={styles.statValue}>{formatMoney(summary.avgMonthlyExpenses)}</Text>
        </View>
        <View
          style={[
            styles.statBox,
            { backgroundColor: isGoodSavings ? '#DCFCE7' : '#FEF3C7' },
          ]}
        >
          <Text style={styles.statLabel}>Taxa poupança</Text>
          <Text
            style={[styles.statValue, { color: isGoodSavings ? '#16A34A' : '#D97706' }]}
          >
            {summary.savingsRate.toFixed(1)}%
          </Text>
        </View>
      </View>

      {summary.byType.length > 0 && (
        <View style={styles.byTypeSection}>
          <Text style={styles.byTypeTitle}>Por tipo</Text>
          {summary.byType.map((item) => (
            <View key={item.type} style={styles.byTypeRow}>
              <Text style={styles.byTypeLabel}>
                {TYPE_LABELS[item.type] ?? item.type}
              </Text>
              <Text style={styles.byTypeValue}>
                {formatMoney(item.amount)} ({item.percentage.toFixed(0)}%)
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function IncomeCard({
  source,
  monthlyAmount,
  onDelete,
}: {
  source: IncomeSource;
  monthlyAmount: number;
  onDelete: () => void;
}) {
  function confirmDelete() {
    Alert.alert('Excluir', `Excluir "${source.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: onDelete },
    ]);
  }

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardLeft}>
          <Text style={styles.emoji}>{source.emoji}</Text>
          <View>
            <Text style={styles.cardTitle}>{source.name}</Text>
            <Text style={styles.cardSub}>
              {TYPE_LABELS[source.type] ?? source.type} · {FREQ_LABELS[source.frequency]}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={confirmDelete} style={styles.deleteBtn}>
          <Text style={{ color: '#EF4444', fontSize: 18 }}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.cardAmountLabel}>Mensal estimado</Text>
        <Text style={styles.cardAmount}>{formatMoney(monthlyAmount)}</Text>
      </View>

      {source.goalAmount && source.goalAmount > 0 && (
        <View style={styles.goalRow}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(100, (monthlyAmount / source.goalAmount) * 100)}%` as `${number}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.goalText}>
            Meta: {formatMoney(source.goalAmount)}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function IncomeScreen() {
  const { colors } = useTheme();
  const [sources, setSources] = useState<IncomeSource[]>([]);
  const [summary, setSummary] = useState<IncomeSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setIsLoading(true);
      const [src, sum] = await Promise.all([getIncomeSources(), getIncomeSummary()]);
      setSources(src);
      setSummary(sum);
    } catch (error) {
      console.warn('Failed to load income sources:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function handleDelete(id: string) {
    try {
      await deleteIncomeSource(id);
      await load();
    } catch {
      Alert.alert('Erro', 'Não foi possível excluir a fonte de renda');
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Fontes de Renda 💰</Text>
        <Text style={styles.subtitle}>Todas as suas fontes de receita</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {summary && <SummaryCard summary={summary} />}

        {!isLoading && sources.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>💰</Text>
            <Text style={styles.emptyTitle}>Nenhuma fonte cadastrada</Text>
            <Text style={styles.emptySubtitle}>
              Cadastre suas fontes de renda no app web para acompanhar aqui.
            </Text>
          </View>
        ) : (
          sources.map((src) => (
            <IncomeCard
              key={src.id}
              source={src}
              monthlyAmount={getMonthlyAmount(src)}
              onDelete={() => handleDelete(src.id)}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  title: { fontSize: 22, fontWeight: 'bold', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6B7280' },
  scrollContent: { padding: 16, paddingBottom: 32 },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    elevation: 2,
    gap: 12,
  },
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  statLabel: { fontSize: 10, color: '#6B7280', marginBottom: 3 },
  statValue: { fontSize: 12, fontWeight: 'bold', color: '#111827' },
  byTypeSection: { gap: 6 },
  byTypeTitle: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  byTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  byTypeLabel: { fontSize: 13, color: '#111827' },
  byTypeValue: { fontSize: 13, color: '#6B7280' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    elevation: 2,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  emoji: { fontSize: 26 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  cardSub: { fontSize: 12, color: '#6B7280' },
  deleteBtn: { padding: 4 },
  cardFooter: {},
  cardAmountLabel: { fontSize: 11, color: '#6B7280', marginBottom: 2 },
  cardAmount: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  goalRow: { gap: 4 },
  progressBar: {
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#6366F1', borderRadius: 99 },
  goalText: { fontSize: 11, color: '#6B7280' },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 6 },
  emptySubtitle: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    maxWidth: 260,
  },
});
