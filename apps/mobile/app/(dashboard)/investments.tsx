import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Text,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/hooks/useTheme';
import { getInvestments, getInvestmentSummary, deleteInvestment } from '../../lib/api/investments';
import type { Investment, InvestmentSummary, InvestmentType } from '@dindin/shared';

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const TYPE_LABELS: Record<string, string> = {
  poupanca: 'Poupança', cdb: 'CDB', lci_lca: 'LCI/LCA',
  tesouro_direto: 'Tesouro Direto', acoes: 'Ações', fii: 'FIIs',
  crypto: 'Cripto', previdencia: 'Previdência', outro: 'Outro',
};

function SummaryCard({ summary }: { summary: InvestmentSummary }) {
  const isPositive = summary.totalGain >= 0;
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.sectionTitle}>Resumo da Carteira</Text>
      <View style={styles.summaryRow}>
        <View style={styles.summaryStat}>
          <Text style={styles.summaryLabel}>Aportado</Text>
          <Text style={styles.summaryValue}>{formatMoney(summary.totalInvested)}</Text>
        </View>
        <View style={styles.summaryStat}>
          <Text style={styles.summaryLabel}>Valor Atual</Text>
          <Text style={styles.summaryValue}>{formatMoney(summary.totalCurrentValue)}</Text>
        </View>
        <View style={[styles.summaryStat, { backgroundColor: isPositive ? '#DCFCE7' : '#FEE2E2' }]}>
          <Text style={styles.summaryLabel}>Rendimento</Text>
          <Text style={[styles.summaryValue, { color: isPositive ? '#16A34A' : '#DC2626' }]}>
            {isPositive ? '+' : ''}{formatMoney(summary.totalGain)}
          </Text>
          <Text style={{ fontSize: 10, color: isPositive ? '#22C55E' : '#EF4444' }}>
            {isPositive ? '+' : ''}{summary.gainPercentage.toFixed(2)}%
          </Text>
        </View>
      </View>
    </View>
  );
}

function InvestmentCard({ investment, onDelete }: { investment: Investment; onDelete: () => void }) {
  const isPositive = investment.gainAmount >= 0;

  function confirmDelete() {
    Alert.alert('Excluir', `Excluir "${investment.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: onDelete },
    ]);
  }

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardLeft}>
          <Text style={styles.emoji}>{investment.emoji}</Text>
          <View>
            <Text style={styles.cardTitle}>{investment.name}</Text>
            <Text style={styles.cardSub}>
              {TYPE_LABELS[investment.type] ?? investment.type}
              {investment.institution ? ` · ${investment.institution}` : ''}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={confirmDelete} style={styles.deleteBtn}>
          <Text style={{ color: '#EF4444', fontSize: 18 }}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.cardRow}>
        <View style={styles.cardStat}>
          <Text style={styles.cardStatLabel}>Aportado</Text>
          <Text style={styles.cardStatValue}>{formatMoney(investment.initialAmount)}</Text>
        </View>
        <View style={styles.cardStat}>
          <Text style={styles.cardStatLabel}>Atual</Text>
          <Text style={styles.cardStatValue}>{formatMoney(investment.currentValue)}</Text>
        </View>
      </View>

      <View style={[styles.gainRow, { backgroundColor: isPositive ? '#DCFCE7' : '#FEE2E2' }]}>
        <Text style={[styles.gainText, { color: isPositive ? '#16A34A' : '#DC2626' }]}>
          {isPositive ? '📈' : '📉'}{' '}
          {isPositive ? '+' : ''}{formatMoney(investment.gainAmount)}{' '}
          ({isPositive ? '+' : ''}{investment.gainPercentage.toFixed(2)}%)
        </Text>
      </View>
    </View>
  );
}

export default function InvestmentsScreen() {
  const { colors } = useTheme();
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [summary, setSummary] = useState<InvestmentSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setIsLoading(true);
      const [inv, sum] = await Promise.all([getInvestments(), getInvestmentSummary()]);
      setInvestments(inv);
      setSummary(sum);
    } catch (error) {
      console.warn('Failed to load investments:', error);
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

  async function handleDelete(id: string) {
    try {
      await deleteInvestment(id);
      await load();
    } catch {
      Alert.alert('Erro', 'Não foi possível excluir o investimento');
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Investimentos 📈</Text>
        <Text style={styles.subtitle}>Sua carteira de ativos</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {summary && summary.totalInvested > 0 && <SummaryCard summary={summary} />}

        {!isLoading && investments.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📈</Text>
            <Text style={styles.emptyTitle}>Nenhum investimento</Text>
            <Text style={styles.emptySubtitle}>
              Cadastre seus investimentos no app web para acompanhar a carteira aqui.
            </Text>
          </View>
        ) : (
          investments.map((inv) => (
            <InvestmentCard key={inv.id} investment={inv} onDelete={() => handleDelete(inv.id)} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6B7280' },
  scrollContent: { padding: 16, paddingTop: 12 },
  summaryCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#F3F4F6', elevation: 2 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 10 },
  summaryRow: { flexDirection: 'row', gap: 8 },
  summaryStat: { flex: 1, backgroundColor: '#F9FAFB', borderRadius: 10, padding: 10, alignItems: 'center' },
  summaryLabel: { fontSize: 10, color: '#6B7280', marginBottom: 3 },
  summaryValue: { fontSize: 12, fontWeight: 'bold', color: '#111827' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#F3F4F6', elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  emoji: { fontSize: 28 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  cardSub: { fontSize: 12, color: '#6B7280' },
  deleteBtn: { padding: 4 },
  cardRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  cardStat: { flex: 1, backgroundColor: '#F9FAFB', borderRadius: 10, padding: 10 },
  cardStatLabel: { fontSize: 11, color: '#6B7280', marginBottom: 2 },
  cardStatValue: { fontSize: 14, fontWeight: 'bold', color: '#111827' },
  gainRow: { borderRadius: 10, padding: 10, alignItems: 'center' },
  gainText: { fontSize: 13, fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: '#6B7280', textAlign: 'center', maxWidth: 260 },
});
