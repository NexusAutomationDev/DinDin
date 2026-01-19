import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Card, Text, H1 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { getBalance } from '../../../lib/api/summary';
import { formatMoney } from '../../../lib/utils/format';

interface BalanceCardProps {
  refreshKey?: number;
}

export function BalanceCard({ refreshKey = 0 }: BalanceCardProps) {
  const [balance, setBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadBalance();
  }, [refreshKey]);

  async function loadBalance() {
    try {
      setIsLoading(true);
      const data = await getBalance();
      setBalance(data);
    } catch (error) {
      console.warn('Failed to load balance:', error);
      // Keep default balance of 0
    } finally {
      setIsLoading(false);
    }
  }

  const isPositive = balance >= 0;
  // Balance vem em centavos, precisa converter para reais
  const balanceInReais = balance / 100;

  if (isLoading) {
    return (
      <Card variant="elevated" style={styles.card}>
        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
      </Card>
    );
  }

  return (
    <Card variant="elevated" style={[styles.card, styles.gradientCard]}>
      <View style={styles.content}>
        <View style={styles.balanceSection}>
          <Text variant="caption" style={styles.label}>
            Sua grana
          </Text>
          <H1 weight="bold" style={styles.balance}>
            {formatMoney(balanceInReais)}
          </H1>
        </View>
        <View
          style={[
            styles.iconContainer,
            isPositive ? styles.iconPositive : styles.iconNegative,
          ]}
        >
          <Text style={styles.icon}>{isPositive ? '📈' : '📉'}</Text>
        </View>
      </View>
      <Text variant="caption" style={styles.subtitle}>
        {isPositive ? 'Mandou bem! Ta sobrando grana' : 'Opa, ta no vermelho'}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing.lg,
  },
  gradientCard: {
    backgroundColor: '#18181B', // zinc-900
    padding: theme.spacing.lg,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  balanceSection: {
    flex: 1,
  },
  label: {
    color: '#A1A1AA', // zinc-400
    marginBottom: theme.spacing.xs,
  },
  balance: {
    color: '#FFFFFF',
    fontSize: 32,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconPositive: {
    backgroundColor: 'rgba(34, 197, 94, 0.2)', // green-500/20
  },
  iconNegative: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)', // red-500/20
  },
  icon: {
    fontSize: 24,
  },
  subtitle: {
    color: '#A1A1AA', // zinc-400
  },
});
