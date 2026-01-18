import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { Link } from 'expo-router';
import { Button, Input, Text, H1 } from '@dindin/mobile-ui';
import { useAuth } from '../../lib/hooks/useAuth';
import { lightHaptic, errorHaptic, successHaptic } from '../../lib/utils/haptics';

export default function LoginScreen() {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      errorHaptic();
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    try {
      setIsSubmitting(true);
      lightHaptic();
      await login(email, password);
      successHaptic();
    } catch (error) {
      errorHaptic();
      const errorMessage = error && typeof error === 'object' && 'data' in error &&
        error.data && typeof error.data === 'object' && 'message' in error.data
        ? String(error.data.message)
        : 'Erro ao fazer login';
      Alert.alert('Erro', errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return null; // Show splash screen while loading
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <H1 weight="bold">Bem-vindo ao DinDin 💰</H1>
          <Text variant="body" color="secondary" style={styles.subtitle}>
            Faça login para continuar
          </Text>
        </View>

        <View style={styles.form}>
          <Button
            variant="outline"
            fullWidth
            size="lg"
            disabled
            style={styles.oauthButton}
          >
            <View style={styles.oauthButtonContent}>
              <Text style={styles.oauthIcon}>🔵</Text>
              <Text variant="body" weight="semibold">Continuar com Google (Em breve)</Text>
            </View>
          </Button>

          <Button
            variant="outline"
            fullWidth
            size="lg"
            disabled
            style={styles.oauthButton}
          >
            <View style={styles.oauthButtonContent}>
              <Text style={styles.oauthIcon}>🍎</Text>
              <Text variant="body" weight="semibold">Continuar com Apple (Em breve)</Text>
            </View>
          </Button>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text variant="caption" color="secondary" style={styles.dividerText}>ou</Text>
            <View style={styles.dividerLine} />
          </View>

          <Input
            label="E-mail"
            placeholder="seu@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Input
            label="Senha"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button
            onPress={handleLogin}
            loading={isSubmitting}
            disabled={isSubmitting}
            fullWidth
            size="lg"
            style={styles.loginButton}
          >
            Entrar
          </Button>

          <View style={styles.footer}>
            <Text variant="caption" color="secondary">
              Não tem uma conta?{' '}
            </Text>
            <Link href="/(auth)/register" asChild>
              <Text variant="caption" weight="semibold" color="primary">
                Criar conta
              </Text>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 48,
    alignItems: 'center',
  },
  subtitle: {
    marginTop: 8,
  },
  form: {
    gap: 16,
  },
  loginButton: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  oauthButton: {
    marginBottom: 8,
  },
  oauthButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  oauthIcon: {
    fontSize: 20,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 16,
  },
});
