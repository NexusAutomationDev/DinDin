import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/hooks/useTheme';
import { getFinancialHealthScore, getNetWorth } from '../../lib/api/financial-health';
import type { FinancialHealthScore, NetWorth } from '@dindin/shared';

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const LEVEL_COLORS: Record<string, string> = {
  'crítico': '#EF4444', 'atenção': '#F97316', 'regular': '#EAB308',
  'bom': '#3B82F6', 'excelente': '#22C55E',
};

const LEVEL_EMOJIS: Record<string, string> = {
  'crítico': '🚨', 'atenção': '⚠️', 'regular': '😐', 'bom': '👍', 'excelente': '🌟',
};

const BREAKDOWN_META = {
  budget: { label: 'Orçamento', emoji: '💰' },
  savings: { label: 'Poupança', emoji: '🏦' },
  debt: { label: 'Dívidas', emoji: '💳' },
  emergency: { label: 'Emergência', emoji: '🛡️' },
  streak: { label: 'Consistência', emoji: '🔥' },
};

function HealthScoreCard({ score }: { score: FinancialHealthScore }) {
  const color = LEVEL_COLORS[score.level] ?? '#6B7280';
  const emoji = LEVEL_EMOJIS[score.level] ?? '😐';
  const pct = Math.min(score.total, 100);

  return (
    <View style={[styles.card, { backgroundColor: '#F0FDF4' }]}>
      <View style={styles.scoreHeader}>
        <View>
          <Text style={styles.cardLabel}>Saúde Financeira</Text>
          <View style={styles.scoreRow}>
            <Text style={[styles.scoreNumber, { color }]}>{score.total}</Text>
            <Text style={styles.scoreMax}>/100</Text>
          </View>
        </View>
        <View style={styles.scoreRight}>
          <Text style={{ fontSize: 32 }}>{emoji}</Text>
          <Text style={[styles.scoreLevel, { color }]}>{score.level}</Text>
        </View>
      </View>

      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${pct}%` as `${number}%`, backgroundColor: color }]} />
      </View>

      <View style={styles.breakdownRow}>
        {(Object.entries(score.breakdown) as [keyof typeof BREAKDOWN_META, number][]).map(([key, val]) => (
          <View key={key} style={styles.breakdownItem}>
            <Text style={{ fontSize: 16 }}>{BREAKDOWN_META[key].emoji}</Text>
            <View style={styles.breakdownBar}>
              <View style={[styles.breakdownFill, { width: `${(val / 20) * 100}%` as `${number}%`, backgroundColor: color }]} />
            </View>
            <Text style={styles.breakdownVal}>{val}/20</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function NetWorthSummary({ netWorth }: { netWorth: NetWorth }) {
  const isPositive = netWorth.netWorth >= 0;
  return (
    <View style={styles.card}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>Patrimônio Líquido 🧮</Text>
      </View>
      <Text style={[styles.netWorthValue, { color: isPositive ? '#16A34A' : '#DC2626' }]}>
        {formatMoney(netWorth.netWorth)}
      </Text>

      <View style={styles.netWorthRow}>
        <View style={[styles.netWorthStat, { backgroundColor: '#DCFCE7' }]}>
          <Text style={styles.netStatLabel}>✅ Ativos</Text>
          <Text style={[styles.netStatValue, { color: '#16A34A' }]}>{formatMoney(netWorth.assets)}</Text>
          <Text style={styles.netStatSub}>📈 {formatMoney(netWorth.breakdown.investments)}</Text>
          <Text style={styles.netStatSub}>🎯 {formatMoney(netWorth.breakdown.goals)}</Text>
        </View>
        <View style={[styles.netWorthStat, { backgroundColor: '#FEE2E2' }]}>
          <Text style={styles.netStatLabel}>❌ Passivos</Text>
          <Text style={[styles.netStatValue, { color: '#DC2626' }]}>{formatMoney(netWorth.liabilities)}</Text>
          <Text style={styles.netStatSub}>💳 {formatMoney(netWorth.breakdown.debts)}</Text>
        </View>
      </View>
    </View>
  );
}

export default function NetWorthScreen() {
  const { colors } = useTheme();
  const [score, setScore] = useState<FinancialHealthScore | null>(null);
  const [netWorth, setNetWorth] = useState<NetWorth | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, nw] = await Promise.all([getFinancialHealthScore(), getNetWorth()]);
      setScore(s);
      setNetWorth(nw);
    } catch (error) {
      console.warn('Failed to load financial health:', error);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Patrimônio 🧮</Text>
        <Text style={styles.pageSubtitle}>Situação financeira completa</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {score && <HealthScoreCard score={score} />}
        {netWorth && <NetWorthSummary netWorth={netWorth} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  pageTitle: { fontSize: 22, fontWeight: 'bold', color: '#111827' },
  pageSubtitle: { fontSize: 13, color: '#6B7280' },
  scrollContent: { padding: 16, gap: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#F3F4F6', elevation: 2 },
  cardLabel: { fontSize: 12, color: '#6B7280', marginBottom: 2 },
  scoreHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  scoreRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  scoreNumber: { fontSize: 40, fontWeight: 'bold' },
  scoreMax: { fontSize: 14, color: '#6B7280' },
  scoreRight: { alignItems: 'center' },
  scoreLevel: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize', marginTop: 2 },
  progressBg: { height: 8, backgroundColor: '#F3F4F6', borderRadius: 4, overflow: 'hidden', marginBottom: 16 },
  progressFill: { height: '100%', borderRadius: 4 },
  breakdownRow: { flexDirection: 'row', gap: 8 },
  breakdownItem: { flex: 1, alignItems: 'center', gap: 4 },
  breakdownBar: { width: '100%', height: 4, backgroundColor: '#F3F4F6', borderRadius: 2, overflow: 'hidden' },
  breakdownFill: { height: '100%', borderRadius: 2 },
  breakdownVal: { fontSize: 9, color: '#6B7280' },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  netWorthValue: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginVertical: 10 },
  netWorthRow: { flexDirection: 'row', gap: 10 },
  netWorthStat: { flex: 1, borderRadius: 12, padding: 12 },
  netStatLabel: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
  netStatValue: { fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  netStatSub: { fontSize: 11, color: '#6B7280' },
});
