import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { H2, Text, Card, Button, Avatar, ThemeToggle } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useAuth } from '../../lib/hooks/useAuth';
import { useTheme } from '../../lib/hooks/useTheme';
import { errorHaptic, successHaptic, lightHaptic } from '../../lib/utils/haptics';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme, colors } = useTheme();

  function handleThemeToggle() {
    lightHaptic();
    toggleTheme();
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: theme.spacing.lg,
    },
    card: {
      padding: theme.spacing.lg,
    },
    profileSection: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    profileInfo: {
      marginLeft: theme.spacing.md,
      flex: 1,
    },
    avatarHint: {
      marginTop: theme.spacing.xs,
    },
    section: {
      marginVertical: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    sectionTitle: {
      marginBottom: theme.spacing.md,
    },
    themeContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
  });

  async function handleLogout() {
    Alert.alert('Sair', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            successHaptic();
          } catch (error) {
            errorHaptic();
            Alert.alert('Erro', 'Erro ao sair');
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <H2 weight="semibold">Configurações</H2>

        <View style={styles.profileSection}>
          <Avatar name={user?.name || 'Usuário'} imageUrl={user?.avatarUrl} size="lg" />
          <View style={styles.profileInfo}>
            <Text variant="body" weight="semibold">
              {user?.name || 'Nome não disponível'}
            </Text>
            <Text variant="caption" color="secondary">
              {user?.email || 'Email não disponível'}
            </Text>
            <Text variant="small" color="secondary" style={styles.avatarHint}>
              Avatar gerado automaticamente
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text variant="body" weight="semibold" style={styles.sectionTitle}>
            Aparência
          </Text>
          <View style={styles.themeContainer}>
            <View>
              <Text variant="body">Tema do aplicativo</Text>
              <Text variant="caption" color="secondary">
                Escolha entre claro e escuro
              </Text>
            </View>
            <ThemeToggle isDark={isDark} onToggle={handleThemeToggle} />
          </View>
        </View>

        <Button variant="danger" onPress={handleLogout} fullWidth>
          Sair da conta
        </Button>
      </Card>
    </View>
  );
}
