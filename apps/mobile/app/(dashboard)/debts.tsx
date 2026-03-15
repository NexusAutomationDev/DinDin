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
import { theme } from '@dindin/mobile-ui';
import { useTheme } from '../../lib/hooks/useTheme';
import { getDebts, getPayoffPlan, payDebt } from '../../lib/api/debts';
import type { Debt, DebtPayoffPlan } from '@dindin/shared';

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const DEBT_LABELS: Record<string, string> = {
  cartao_credito: 'Cartão',
  emprestimo: 'Empréstimo',
  cheque_especial: 'Cheque Esp.',
  financiamento: 'Financiamento',
  outro: 'Outro',
};

function DebtCard({ debt, onPay }: { debt: Debt; onPay: () => void }) {
  const paidPct = debt.totalAmount > 0
    ? Math.round(((debt.totalAmount - debt.currentBalance) / debt.totalAmount) * 100)
    : 100;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardLeft}>
          <Text style={styles.emoji}>{debt.emoji}</Text>
          <View>
            <Text style={styles.cardTitle}>{debt.name}</Text>
            <Text style={styles.cardSub}>
              {DEBT_LABELS[debt.type]}{debt.creditor ? ` · ${debt.creditor}` : ''}
            </Text>
          </View>
        </View>
        <View style={[styles.badge, { backgroundColor: debt.isActive ? '#FEE2E2' : '#D1FAE5' }]}>
          <Text style={{ fontSize: 11, color: debt.isActive ? '#DC2626' : '#059669', fontWeight: '600' }}>
            {debt.isActive ? 'Ativa' : 'Quitada'}
          </Text>
        </View>
      </View>

      <Text style={styles.balanceValue}>{formatMoney(debt.currentBalance)}</Text>
      <Text style={styles.balanceSub}>{debt.interestRate.toFixed(1)}% ao mês · vence dia {debt.dueDay}</Text>

      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${paidPct}%` as any }]} />
      </View>
      <Text style={styles.cardMuted}>{paidPct}% quitado · mínimo {formatMoney(debt.minimumPayment)}/mês</Text>

      {debt.isActive && (
        <TouchableOpacity style={styles.payBtn} onPress={onPay}>
          <Text style={styles.payBtnText}>Registrar pagamento</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function PlanCard({ plan, label, emoji }: { plan: DebtPayoffPlan; label: string; emoji: string }) {
  const years = Math.floor(plan.totalMonths / 12);
  const months = plan.totalMonths % 12;
  const timeLabel = years > 0 ? `${years}a ${months}m` : `${months} meses`;

  return (
    <View style={styles.planCard}>
      <Text style={styles.planTitle}>{emoji} {label}</Text>
      <View style={styles.planRow}>
        <View style={styles.planStat}>
          <Text style={styles.planStatLabel}>Tempo</Text>
          <Text style={styles.planStatValue}>{timeLabel}</Text>
        </View>
        <View style={styles.planStat}>
          <Text style={styles.planStatLabel}>Total juros</Text>
          <Text style={[styles.planStatValue, { color: '#DC2626' }]}>{formatMoney(plan.totalInterestPaid)}</Text>
        </View>
      </View>
    </View>
  );
}

export default function DebtsScreen() {
  const { colors } = useTheme();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [plan, setPlan] = useState<{ snowball: DebtPayoffPlan; avalanche: DebtPayoffPlan } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'list' | 'plan'>('list');

  const load = useCallback(async () => {
    try {
      setIsLoading(true);
      const [d, p] = await Promise.all([getDebts(), getPayoffPlan()]);
      setDebts(d);
      setPlan(p);
    } catch (error) {
      console.warn('Failed to load debts:', error);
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

  function handlePay(debt: Debt) {
    Alert.prompt(
      `Pagar ${debt.name}`,
      `Saldo: ${formatMoney(debt.currentBalance)}`,
      async (value) => {
        if (!value) return;
        const amount = Math.round(parseFloat(value.replace(',', '.')) * 100);
        if (isNaN(amount) || amount <= 0) return;
        try {
          await payDebt(debt.id, { amount });
          await load();
        } catch {
          Alert.alert('Erro', 'Não foi possível registrar o pagamento');
        }
      },
      'plain-text',
      '',
      'numeric',
    );
  }

  const activeDebts = debts.filter((d) => d.isActive);
  const totalBalance = activeDebts.reduce((sum, d) => sum + d.currentBalance, 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Dívidas</Text>
          {activeDebts.length > 0 && (
            <Text style={{ fontSize: 13, color: '#DC2626', fontWeight: '600' }}>
              Total: {formatMoney(totalBalance)}
            </Text>
          )}
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'list' && styles.tabActive]}
          onPress={() => setTab('list')}
        >
          <Text style={[styles.tabText, tab === 'list' && styles.tabTextActive]}>
            Dívidas{activeDebts.length > 0 ? ` (${activeDebts.length})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'plan' && styles.tabActive]}
          onPress={() => setTab('plan')}
        >
          <Text style={[styles.tabText, tab === 'plan' && styles.tabTextActive]}>Plano</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {tab === 'list' ? (
          activeDebts.length === 0 && !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>✅</Text>
              <Text style={styles.emptyTitle}>Nenhuma dívida ativa</Text>
              <Text style={styles.emptySubtitle}>Cadastre dívidas no app web para ver o plano de quitação.</Text>
            </View>
          ) : (
            activeDebts.map((debt) => (
              <DebtCard key={debt.id} debt={debt} onPay={() => handlePay(debt)} />
            ))
          )
        ) : (
          plan && plan.snowball.totalMonths > 0 ? (
            <View style={{ gap: 12 }}>
              <PlanCard plan={plan.snowball} label="Bola de Neve" emoji="⛄" />
              <PlanCard plan={plan.avalanche} label="Avalanche" emoji="🏔️" />
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🎉</Text>
              <Text style={styles.emptyTitle}>Sem dívidas ativas!</Text>
            </View>
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 16, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  tabs: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 8, backgroundColor: '#F3F4F6', borderRadius: 10, padding: 3 },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  tabText: { fontSize: 13, color: '#6B7280', fontWeight: '600' },
  tabTextActive: { color: '#111827' },
  scrollContent: { padding: 16, paddingTop: 8 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#F3F4F6', elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  emoji: { fontSize: 28 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  cardSub: { fontSize: 12, color: '#6B7280' },
  badge: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  balanceValue: { fontSize: 22, fontWeight: 'bold', color: '#DC2626', marginBottom: 2 },
  balanceSub: { fontSize: 12, color: '#6B7280', marginBottom: 10 },
  progressBg: { height: 6, backgroundColor: '#F3F4F6', borderRadius: 3, overflow: 'hidden', marginBottom: 6 },
  progressFill: { height: '100%', backgroundColor: '#22C55E', borderRadius: 3 },
  cardMuted: { fontSize: 12, color: '#6B7280', marginBottom: 10 },
  payBtn: { backgroundColor: '#3B82F6', borderRadius: 10, paddingVertical: 10, alignItems: 'center', marginTop: 4 },
  payBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  planCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#F3F4F6', elevation: 2 },
  planTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  planRow: { flexDirection: 'row', gap: 12 },
  planStat: { flex: 1, backgroundColor: '#F9FAFB', borderRadius: 12, padding: 12, alignItems: 'center' },
  planStatLabel: { fontSize: 11, color: '#6B7280', marginBottom: 4 },
  planStatValue: { fontSize: 15, fontWeight: 'bold', color: '#111827' },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: '#6B7280', textAlign: 'center', maxWidth: 260 },
});
