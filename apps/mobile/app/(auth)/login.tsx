import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Link } from 'expo-router';
import { z } from 'zod';
import { Button, Input, Text, H1, Card } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useAuth } from '../../lib/hooks/useAuth';
import { lightHaptic, errorHaptic, successHaptic } from '../../lib/utils/haptics';
import { GoogleIcon } from '../../components/icons/GoogleIcon';
import { AppleIcon } from '../../components/icons/AppleIcon';
import { LockIcon } from '../../components/icons/LockIcon';

const loginSchema = z.object({
  email: z.string().min(1, 'Email obrigatório').email('Email inválido'),
  password: z.string().min(1, 'Senha obrigatória'),
});

export default function LoginScreen() {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  function validateForm(): boolean {
    try {
      loginSchema.parse({ email, password });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formErrors: { email?: string; password?: string } = {};
        error.issues.forEach((err: z.ZodIssue) => {
          if (err.path[0] === 'email') {
            formErrors.email = err.message;
          } else if (err.path[0] === 'password') {
            formErrors.password = err.message;
          }
        });
        setErrors(formErrors);
      }
      return false;
    }
  }

  async function handleLogin() {
    if (!validateForm()) {
      errorHaptic();
      return;
    }

    try {
      setIsSubmitting(true);
      lightHaptic();
      await login(email, password);
      successHaptic();
      Alert.alert('Sucesso', 'Login realizado com sucesso!');
    } catch (error) {
      errorHaptic();

      // Check if it's a 429 (rate limit) error
      const is429Error =
        error &&
        typeof error === 'object' &&
        'status' in error &&
        error.status === 429;

      const errorMessage =
        error && typeof error === 'object' && 'data' in error && error.data && typeof error.data === 'object' && 'message' in error.data
          ? String(error.data.message)
          : is429Error
            ? 'Muitas tentativas. Aguarde 1 minuto.'
            : 'Email ou senha incorretos';

      Alert.alert('Erro', errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setIsGoogleLoading(true);
    lightHaptic();
    try {
      // TODO: Implement Google login
      await new Promise((resolve) => setTimeout(resolve, 1000));
      Alert.alert('Em breve', 'Login com Google estará disponível em breve!');
    } catch {
      errorHaptic();
      Alert.alert('Erro', 'Erro ao fazer login com Google');
    } finally {
      setIsGoogleLoading(false);
    }
  }

  const anyLoading = isSubmitting || isGoogleLoading;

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
        <Card variant="elevated" style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.emoji}>💰</Text>
            <H1 weight="bold" style={styles.title}>
              Entrar no DinDin
            </H1>
            <Text variant="body" color="secondary" style={styles.subtitle}>
              Controle sua grana de forma simples
            </Text>
          </View>

          <View style={styles.form}>
            {/* Social Login Buttons */}
            <Button
              variant="outline"
              fullWidth
              size="lg"
              onPress={handleGoogleLogin}
              disabled={anyLoading}
              style={styles.oauthButton}
            >
              <View style={styles.oauthButtonContent}>
                {isGoogleLoading ? (
                  <Text style={styles.loadingText}>Carregando...</Text>
                ) : (
                  <>
                    <GoogleIcon size={20} color={theme.colors.gray[700]} />
                    <Text variant="body" weight="semibold">
                      Continuar com Google
                    </Text>
                  </>
                )}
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
                <AppleIcon size={20} color={theme.colors.gray[700]} />
                <Text variant="body" weight="semibold" style={styles.disabledText}>
                  Continuar com Apple
                </Text>
                <Text variant="small" color="secondary" style={styles.comingSoon}>
                  Em breve
                </Text>
              </View>
            </Button>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text variant="caption" color="secondary" style={styles.dividerText}>
                ou continue com email
              </Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Email Login Form */}
            <View style={styles.inputWrapper}>
              <Input
                label="Email"
                placeholder="seu@email.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errors.email) setErrors({ ...errors, email: undefined });
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.email}
                disabled={anyLoading}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Input
                label="Senha"
                placeholder="Sua senha"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors({ ...errors, password: undefined });
                }}
                secureTextEntry
                error={errors.password}
                disabled={anyLoading}
              />
            </View>

            <Button
              onPress={handleLogin}
              loading={isSubmitting}
              disabled={anyLoading}
              fullWidth
              size="lg"
              style={styles.loginButton}
            >
              {isSubmitting ? 'Entrando...' : 'Entrar'}
            </Button>

            {/* Footer */}
            <View style={styles.footer}>
              <Text variant="caption" color="secondary">
                Não tem conta?{' '}
              </Text>
              <Link href="/(auth)/register" asChild>
                <TouchableOpacity>
                  <Text variant="caption" weight="semibold" color="primary">
                    Criar conta
                  </Text>
                </TouchableOpacity>
              </Link>
            </View>

            {/* Security Notice */}
            <View style={styles.securityNotice}>
              <LockIcon size={12} color={theme.colors.gray[500]} />
              <Text variant="small" color="secondary" style={styles.securityText}>
                Seus dados são totalmente criptografados
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB', // Equivalent to from-zinc-50
  },
  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center',
  },
  card: {
    padding: theme.spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl * 1.5,
  },
  emoji: {
    fontSize: 48,
    marginBottom: theme.spacing.md,
  },
  title: {
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    textAlign: 'center',
  },
  form: {
    gap: theme.spacing.md,
  },
  oauthButton: {
    height: 48,
  },
  oauthButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
  },
  loadingText: {
    fontSize: theme.typography.fontSize.base,
  },
  disabledText: {
    opacity: 0.5,
  },
  comingSoon: {
    marginLeft: 'auto',
    fontSize: theme.typography.fontSize.xs,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.light.border,
  },
  dividerText: {
    marginHorizontal: theme.spacing.md,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    marginBottom: theme.spacing.xs,
  },
  loginButton: {
    height: 48,
    marginTop: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.lg,
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.md,
  },
  securityText: {
    fontSize: theme.typography.fontSize.xs,
  },
});
