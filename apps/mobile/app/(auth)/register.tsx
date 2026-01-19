import React, { useState, useEffect } from 'react';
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
import { useGoogleAuth } from '../../lib/firebase';

const registerSchema = z
  .object({
    name: z.string().min(1, 'Nome obrigatório').min(2, 'Nome muito curto'),
    email: z.string().min(1, 'Email obrigatório').email('Email inválido'),
    password: z.string().min(1, 'Senha obrigatória').min(6, 'Mínimo 6 caracteres'),
    confirmPassword: z.string().min(1, 'Confirme sua senha'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não conferem',
    path: ['confirmPassword'],
  });

export default function RegisterScreen() {
  const { register, loginWithGoogle, isLoading } = useAuth();
  const { request, response, promptAsync } = useGoogleAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Handle Google authentication response
  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      handleGoogleRegisterSuccess(id_token);
    }
  }, [response]);

  function validateForm(): boolean {
    try {
      registerSchema.parse({ name, email, password, confirmPassword });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formErrors: {
          name?: string;
          email?: string;
          password?: string;
          confirmPassword?: string;
        } = {};
        error.issues.forEach((err: z.ZodIssue) => {
          const field = err.path[0] as keyof typeof formErrors;
          if (field) {
            formErrors[field] = err.message;
          }
        });
        setErrors(formErrors);
      }
      return false;
    }
  }

  async function handleRegister() {
    if (!validateForm()) {
      errorHaptic();
      return;
    }

    try {
      setIsSubmitting(true);
      lightHaptic();
      await register(name, email, password);
      successHaptic();
      Alert.alert('Sucesso', 'Conta criada com sucesso!');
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
            : 'Erro ao criar conta. Tente outro email.';

      Alert.alert('Erro', errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    if (!request) return;

    setIsGoogleLoading(true);
    lightHaptic();

    try {
      await promptAsync();
    } catch (error) {
      errorHaptic();
      Alert.alert('Erro', 'Erro ao iniciar registro com Google');
      setIsGoogleLoading(false);
    }
  }

  async function handleGoogleRegisterSuccess(idToken: string) {
    try {
      await loginWithGoogle(idToken);
      successHaptic();
      Alert.alert('Sucesso', 'Conta criada com sucesso!');
    } catch (error) {
      errorHaptic();
      const errorMessage =
        error && typeof error === 'object' && 'message' in error
          ? String(error.message)
          : 'Erro ao criar conta com Google';
      Alert.alert('Erro', errorMessage);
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
              Criar conta
            </H1>
            <Text variant="body" color="secondary" style={styles.subtitle}>
              Comece a controlar sua grana agora
            </Text>
          </View>

          <View style={styles.form}>
            {/* Social Login Buttons */}
            <Button
              variant="outline"
              fullWidth
              size="lg"
              onPress={handleGoogleLogin}
              disabled={anyLoading || !request}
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

            {/* Register Form */}
            <View style={styles.inputWrapper}>
              <Input
                label="Nome"
                placeholder="Seu nome"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (errors.name) setErrors({ ...errors, name: undefined });
                }}
                autoCapitalize="words"
                error={errors.name}
                disabled={anyLoading}
              />
            </View>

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
                placeholder="Mínimo 6 caracteres"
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

            <View style={styles.inputWrapper}>
              <Input
                label="Confirmar senha"
                placeholder="Digite a senha novamente"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (errors.confirmPassword)
                    setErrors({ ...errors, confirmPassword: undefined });
                }}
                secureTextEntry
                error={errors.confirmPassword}
                disabled={anyLoading}
              />
            </View>

            <Button
              onPress={handleRegister}
              loading={isSubmitting}
              disabled={anyLoading}
              fullWidth
              size="lg"
              style={styles.registerButton}
            >
              {isSubmitting ? 'Criando conta...' : 'Criar conta'}
            </Button>

            {/* Footer */}
            <View style={styles.footer}>
              <Text variant="caption" color="secondary">
                Já tem uma conta?{' '}
              </Text>
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity>
                  <Text variant="caption" weight="semibold" color="primary">
                    Fazer login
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
    backgroundColor: '#F9FAFB',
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
  registerButton: {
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
