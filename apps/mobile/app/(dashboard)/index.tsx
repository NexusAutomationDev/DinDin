import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { H1, Text, Card } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useAuth } from '../../lib/hooks/useAuth';
import { useTheme } from '../../lib/hooks/useTheme';
import { StreakBadge } from '../../components/features/dashboard/StreakBadge';

export default function DashboardScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: theme.spacing.lg,
    },
    header: {
      marginBottom: theme.spacing.lg,
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    greeting: {
      flex: 1,
      marginRight: theme.spacing.md,
    },
    balanceCard: {
      marginBottom: theme.spacing.lg,
    },
    balance: {
      marginTop: theme.spacing.xs,
      color: theme.colors.primary[500],
    },
    sectionTitle: {
      marginBottom: theme.spacing.md,
    },
    infoCard: {
      padding: theme.spacing.md,
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.greeting}>
              <H1 weight="bold">Olá, {user?.name?.split(' ')[0] || 'Usuário'}! 👋</H1>
              <Text variant="caption" color="secondary">
                Bem-vindo ao DinDin
              </Text>
            </View>
            <StreakBadge />
          </View>
        </View>

        <Card variant="elevated" style={styles.balanceCard}>
          <Text variant="caption" color="secondary">
            Saldo disponível
          </Text>
          <H1 weight="bold" style={styles.balance}>
            R$ 0,00
          </H1>
        </Card>

        <Text variant="h3" weight="semibold" style={styles.sectionTitle}>
          Dashboard em construção 🚧
        </Text>

        <Card style={styles.infoCard}>
          <Text variant="body">
            Esta é a tela principal do DinDin Mobile.{'\n\n'}
            Os componentes estão sendo implementados de acordo com o plano.
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
