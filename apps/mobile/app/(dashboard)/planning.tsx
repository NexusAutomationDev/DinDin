import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/hooks/useTheme';
import {
  getRetirementSimulation,
  getFISimulation,
  upsertLongTermPlan,
  calcCompoundInterest,
} from '../../lib/api/long-term';
import type {
  RetirementSimulation,
  FinancialIndependenceSimulation,
  CompoundInterestProjection,
} from '@dindin/shared';

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// ─── Retirement Tab ─────────────────────────────────────────────────────────
function RetirementTab() {
  const [simulation, setSimulation] = useState<RetirementSimulation | null>(null);
  const [currentAge, setCurrentAge] = useState('30');
  const [retirementAge, setRetirementAge] = useState('65');
  const [desiredIncome, setDesiredIncome] = useState('5000');
  const [returnRate, setReturnRate] = useState('8');
  const [inflationRate, setInflationRate] = useState('4');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    getRetirementSimulation()
      .then((d) => {
        setSimulation(d);
      })
      .catch(() => {});
  }, []);

  async function handleSimulate() {
    setIsSaving(true);
    try {
      await upsertLongTermPlan({
        currentAge: parseInt(currentAge),
        retirementAge: parseInt(retirementAge),
        desiredMonthlyIncome: Math.round(parseFloat(desiredIncome.replace(',', '.')) * 100),
        expectedReturnRate: parseFloat(returnRate),
        inflationRate: parseFloat(inflationRate),
      });
      const data = await getRetirementSimulation();
      setSimulation(data);
    } catch {
      Alert.alert('Erro', 'Não foi possível calcular a simulação');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View style={styles.tabContent}>
      <View style={styles.formGrid}>
        <View style={styles.formField}>
          <Text style={styles.label}>Idade atual</Text>
          <TextInput
            style={styles.input}
            value={currentAge}
            onChangeText={setCurrentAge}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.formField}>
          <Text style={styles.label}>Aposentar aos</Text>
          <TextInput
            style={styles.input}
            value={retirementAge}
            onChangeText={setRetirementAge}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.formField}>
          <Text style={styles.label}>Renda desejada (R$)</Text>
          <TextInput
            style={styles.input}
            value={desiredIncome}
            onChangeText={setDesiredIncome}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.formField}>
          <Text style={styles.label}>Retorno (% a.a.)</Text>
          <TextInput
            style={styles.input}
            value={returnRate}
            onChangeText={setReturnRate}
            keyboardType="numeric"
          />
        </View>
        <View style={[styles.formField, { flex: 2 }]}>
          <Text style={styles.label}>Inflação (% a.a.)</Text>
          <TextInput
            style={styles.input}
            value={inflationRate}
            onChangeText={setInflationRate}
            keyboardType="numeric"
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.btn, isSaving && styles.btnDisabled]}
        onPress={handleSimulate}
        disabled={isSaving}
      >
        <Text style={styles.btnText}>{isSaving ? 'Calculando...' : '🔢 Simular'}</Text>
      </TouchableOpacity>

      {simulation && (
        <View style={styles.resultCard}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: simulation.isOnTrack ? '#DCFCE7' : '#FEF3C7' },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: simulation.isOnTrack ? '#16A34A' : '#D97706' },
              ]}
            >
              {simulation.isOnTrack ? '✅ No caminho certo!' : '⚠️ Precisa acelerar'}
            </Text>
            <Text style={styles.statusSub}>
              {simulation.yearsToRetirement} anos para a aposentadoria
            </Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Patrimônio necessário</Text>
              <Text style={styles.statValue}>{formatMoney(simulation.requiredPatrimony)}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Você precisa poupar/mês</Text>
              <Text style={[styles.statValue, { color: simulation.isOnTrack ? '#16A34A' : '#D97706' }]}>
                {formatMoney(simulation.monthlyContributionNeeded)}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

// ─── FI Tab ──────────────────────────────────────────────────────────────────
function FITab() {
  const [simulation, setSimulation] = useState<FinancialIndependenceSimulation | null>(null);

  useEffect(() => {
    getFISimulation()
      .then(setSimulation)
      .catch(() => {});
  }, []);

  if (!simulation) {
    return (
      <View style={styles.tabContent}>
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>🔄 Carregando...</Text>
        </View>
      </View>
    );
  }

  const pct =
    simulation.requiredPatrimony > 0
      ? Math.min(100, Math.round((simulation.currentPatrimony / simulation.requiredPatrimony) * 100))
      : 0;

  return (
    <View style={styles.tabContent}>
      <View style={styles.fiCard}>
        <Text style={styles.fiTitle}>🏝️ Independência Financeira</Text>
        <Text style={styles.fiSub}>Regra dos 25x • Taxa de retirada 4%</Text>

        {simulation.isAchieved ? (
          <View style={styles.achievedBox}>
            <Text style={styles.achievedText}>🎉 Conquistada!</Text>
            <Text style={styles.achievedSub}>Você já tem patrimônio suficiente para a IF</Text>
          </View>
        ) : (
          <>
            <View style={styles.progressRow}>
              <Text style={styles.progressPct}>{pct}% do caminho</Text>
              <Text style={styles.progressValues}>
                {formatMoney(simulation.currentPatrimony)} / {formatMoney(simulation.requiredPatrimony)}
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${pct}%` as any,
                    backgroundColor: pct >= 50 ? '#6366F1' : '#F97316',
                  },
                ]}
              />
            </View>
            <Text style={styles.fiYears}>
              {simulation.yearsToFI > 0 ? `${simulation.yearsToFI} anos` : '—'}
            </Text>
            <Text style={styles.fiYearsSub}>estimativa para IF</Text>
          </>
        )}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Gastos mensais</Text>
          <Text style={styles.statValue}>{formatMoney(simulation.currentMonthlyExpenses)}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Patrimônio necessário</Text>
          <Text style={styles.statValue}>{formatMoney(simulation.requiredPatrimony)}</Text>
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          💡 <Text style={{ fontWeight: 'bold' }}>Regra dos 25x:</Text> acumule 25 vezes seus
          gastos anuais. Com esse patrimônio, você pode retirar 4% ao ano indefinidamente.
        </Text>
      </View>
    </View>
  );
}

// ─── Compound Interest Tab ───────────────────────────────────────────────────
function CalcTab() {
  const [initialAmount, setInitialAmount] = useState('1000');
  const [monthlyContribution, setMonthlyContribution] = useState('500');
  const [annualRate, setAnnualRate] = useState('10');
  const [years, setYears] = useState('20');
  const [projection, setProjection] = useState<CompoundInterestProjection | null>(null);
  const [isCalc, setIsCalc] = useState(false);

  async function handleCalc() {
    setIsCalc(true);
    try {
      const data = await calcCompoundInterest({
        initialAmount: Math.round(parseFloat(initialAmount.replace(',', '.')) * 100),
        monthlyContribution: Math.round(parseFloat(monthlyContribution.replace(',', '.')) * 100),
        annualRate: parseFloat(annualRate),
        years: parseInt(years),
      });
      setProjection(data);
    } catch {
      Alert.alert('Erro', 'Não foi possível calcular');
    } finally {
      setIsCalc(false);
    }
  }

  return (
    <View style={styles.tabContent}>
      <View style={styles.formGrid}>
        <View style={styles.formField}>
          <Text style={styles.label}>Valor inicial (R$)</Text>
          <TextInput
            style={styles.input}
            value={initialAmount}
            onChangeText={setInitialAmount}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.formField}>
          <Text style={styles.label}>Aporte mensal (R$)</Text>
          <TextInput
            style={styles.input}
            value={monthlyContribution}
            onChangeText={setMonthlyContribution}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.formField}>
          <Text style={styles.label}>Taxa anual (%)</Text>
          <TextInput
            style={styles.input}
            value={annualRate}
            onChangeText={setAnnualRate}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.formField}>
          <Text style={styles.label}>Prazo (anos)</Text>
          <TextInput
            style={styles.input}
            value={years}
            onChangeText={setYears}
            keyboardType="numeric"
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.btn, isCalc && styles.btnDisabled]}
        onPress={handleCalc}
        disabled={isCalc}
      >
        <Text style={styles.btnText}>{isCalc ? 'Calculando...' : '📊 Calcular'}</Text>
      </TouchableOpacity>

      {projection && (
        <>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Valor Final</Text>
              <Text style={styles.statValue}>{formatMoney(projection.finalAmount)}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Aportado</Text>
              <Text style={styles.statValue}>{formatMoney(projection.totalContributed)}</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: '#DCFCE7' }]}>
              <Text style={styles.statLabel}>Juros ganhos</Text>
              <Text style={[styles.statValue, { color: '#16A34A' }]}>
                {formatMoney(projection.totalInterest)}
              </Text>
            </View>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              🌱 Os juros compostos geraram{' '}
              <Text style={{ fontWeight: 'bold' }}>{formatMoney(projection.totalInterest)}</Text> —{' '}
              {projection.totalContributed > 0
                ? Math.round((projection.totalInterest / projection.totalContributed) * 100)
                : 0}% a mais do
              que você aportou. É o poder do tempo!
            </Text>
          </View>

          {projection.yearlyBreakdown.slice(-5).map((item) => (
            <View key={item.year} style={styles.breakdownRow}>
              <Text style={styles.breakdownYear}>Ano {item.year}</Text>
              <Text style={styles.breakdownAmount}>{formatMoney(item.amount)}</Text>
            </View>
          ))}
        </>
      )}
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
const TABS = [
  { key: 'retirement', label: '🏖️ Aposentadoria' },
  { key: 'fi', label: '🏝️ Independência' },
  { key: 'calc', label: '📊 Calculadora' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function PlanningScreen() {
  const { colors } = useTheme();
  const [tab, setTab] = useState<TabKey>('retirement');
  const [refreshing, setRefreshing] = useState(false);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Planejamento Longo Prazo 🔭</Text>
        <Text style={styles.subtitle}>Aposentadoria · IF · Juros Compostos</Text>
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {TABS.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tabBtn, tab === t.key && styles.tabBtnActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabLabel, tab === t.key && styles.tabLabelActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {}} />}
      >
        {tab === 'retirement' && <RetirementTab />}
        {tab === 'fi' && <FITab />}
        {tab === 'calc' && <CalcTab />}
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
  title: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6B7280' },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    margin: 12,
    borderRadius: 12,
    padding: 4,
  },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabBtnActive: { backgroundColor: '#FFFFFF', elevation: 2 },
  tabLabel: { fontSize: 11, color: '#6B7280', fontWeight: '500' },
  tabLabelActive: { color: '#111827', fontWeight: '700' },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 32 },
  tabContent: { gap: 16 },
  formGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  formField: { flex: 1, minWidth: '44%' },
  label: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  btn: {
    backgroundColor: '#6366F1',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  resultCard: { gap: 12 },
  statusBadge: { borderRadius: 12, padding: 16, alignItems: 'center' },
  statusText: { fontSize: 18, fontWeight: 'bold' },
  statusSub: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
  },
  statLabel: { fontSize: 11, color: '#6B7280', marginBottom: 4 },
  statValue: { fontSize: 13, fontWeight: 'bold', color: '#111827' },
  fiCard: {
    backgroundColor: '#EEF2FF',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  fiTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  fiSub: { fontSize: 12, color: '#6B7280' },
  achievedBox: { backgroundColor: '#DCFCE7', borderRadius: 12, padding: 16, alignItems: 'center' },
  achievedText: { fontSize: 20, fontWeight: 'bold', color: '#16A34A' },
  achievedSub: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between' },
  progressPct: { fontSize: 13, fontWeight: '600', color: '#111827' },
  progressValues: { fontSize: 12, color: '#6B7280' },
  progressBar: { height: 10, backgroundColor: '#FFFFFF', borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  fiYears: { fontSize: 32, fontWeight: 'bold', color: '#6366F1', textAlign: 'center' },
  fiYearsSub: { fontSize: 13, color: '#6B7280', textAlign: 'center' },
  infoBox: { backgroundColor: '#EEF2FF', borderRadius: 12, padding: 12 },
  infoText: { fontSize: 12, color: '#4338CA', lineHeight: 18 },
  loadingBox: { padding: 48, alignItems: 'center' },
  loadingText: { fontSize: 16, color: '#6B7280' },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  breakdownYear: { fontSize: 13, color: '#6B7280' },
  breakdownAmount: { fontSize: 13, fontWeight: '600', color: '#111827' },
});
