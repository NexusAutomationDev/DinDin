import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '@dindin/mobile-ui';
import { useTheme } from '../../lib/hooks/useTheme';
import { getBudgetSummary } from '../../lib/api/budgets';
import type { BudgetSummaryItem } from '@dindin/shared';

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function BudgetCard({ item }: { item: BudgetSummaryItem }) {
  const pct = Math.min(item.percentageUsed, 100);
  const barColor = item.isExceeded ? '#EF4444' : item.percentageUsed >= 80 ? '#F59E0B' : '#22C55E';

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardLeft}>
          <Text style={styles.emoji}>{item.category.emoji}</Text>
          <Text style={styles.categoryName}>{item.category.name}</Text>
        </View>
        {item.isExceeded && (
          <View style={styles.exceededBadge}>
            <Text style={styles.exceededText}>Excedido</Text>
          </View>
        )}
      </View>

      {/* Barra de progresso */}
      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${pct}%` as any, backgroundColor: barColor }]} />
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.cardMuted}>{formatMoney(item.spentAmount)} gastos</Text>
        <Text style={styles.cardMuted}>Limite: {formatMoney(item.limitAmount)}</Text>
      </View>

      <Text style={[styles.cardMuted, { color: item.isExceeded ? '#EF4444' : '#6B7280', marginTop: 2 }]}>
        {item.isExceeded
          ? `+${formatMoney(Math.abs(item.remainingAmount))} acima`
          : `${formatMoney(item.remainingAmount)} restando`}
      </Text>
    </View>
  );
}

const currentMonth = new Date().toISOString().slice(0, 7);

export default function BudgetScreen() {
  const { colors } = useTheme();
  const [summary, setSummary] = useState<BudgetSummaryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getBudgetSummary(currentMonth);
      setSummary(data);
    } catch (error) {
      console.warn('Failed to load budget:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const exceeded = summary.filter((s) => s.isExceeded);
  const ok = summary.filter((s) => !s.isExceeded);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Orçamento</Text>
        <Text style={styles.subtitle}>
          {summary.length} categoria{summary.length !== 1 ? 's' : ''} · {currentMonth}
        </Text>

        {summary.length === 0 && !isLoading ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>💰</Text>
            <Text style={styles.emptyTitle}>Nenhum limite definido</Text>
            <Text style={styles.emptySubtitle}>
              Configure limites de gasto no app web para acompanhar aqui.
            </Text>
          </View>
        ) : (
          <>
            {exceeded.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { color: '#EF4444' }]}>⚠️ Limites excedidos</Text>
                {exceeded.map((item) => <BudgetCard key={item.categoryId} item={item} />)}
              </>
            )}
            {ok.length > 0 && (
              <>
                {exceeded.length > 0 && <Text style={styles.sectionTitle}>✅ Dentro do limite</Text>}
                {ok.map((item) => <BudgetCard key={item.categoryId} item={item} />)}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#6B7280', marginBottom: 20 },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: '#6B7280', marginBottom: 8, marginTop: 8 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  emoji: { fontSize: 22 },
  categoryName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  exceededBadge: { backgroundColor: '#FEE2E2', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 },
  exceededText: { fontSize: 11, color: '#DC2626', fontWeight: '600' },
  progressBg: { height: 6, backgroundColor: '#F3F4F6', borderRadius: 3, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', borderRadius: 3 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  cardMuted: { fontSize: 12, color: '#6B7280' },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: '#6B7280', textAlign: 'center', maxWidth: 260 },
});
