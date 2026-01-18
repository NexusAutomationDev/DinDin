import React from 'react';
import {
  TextInput,
  View,
  StyleSheet,
  ViewStyle,
  TextInputProps,
} from 'react-native';
import { theme } from '../../theme';
import { Text } from './Text';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  disabled?: boolean;
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  fullWidth = true,
  disabled = false,
  style,
  ...props
}: InputProps) {
  const containerStyle: ViewStyle[] = [
    styles.container,
    fullWidth && styles.fullWidth,
  ].filter(Boolean) as ViewStyle[];

  return (
    <View style={containerStyle}>
      {label && (
        <Text variant="caption" weight="medium" style={styles.label}>
          {label}
        </Text>
      )}

      <View style={[styles.inputContainer, error && styles.inputError, disabled && styles.inputDisabled]}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

        <TextInput
          style={[
            styles.input,
            leftIcon ? styles.inputWithLeftIcon : undefined,
            rightIcon ? styles.inputWithRightIcon : undefined,
            style,
          ]}
          placeholderTextColor={theme.colors.gray[400]}
          editable={!disabled}
          {...props}
        />

        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>

      {error && (
        <Text variant="caption" color="danger" style={styles.helperText}>
          {error}
        </Text>
      )}

      {helperText && !error && (
        <Text variant="caption" color="secondary" style={styles.helperText}>
          {helperText}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.xs,
  },

  fullWidth: {
    width: '100%',
  },

  label: {
    marginBottom: theme.spacing.xs,
    color: theme.colors.gray[700],
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.light.surface,
    borderWidth: 1,
    borderColor: theme.colors.light.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
  },

  inputError: {
    borderColor: theme.colors.danger.main,
  },

  inputDisabled: {
    opacity: 0.5,
    backgroundColor: theme.colors.gray[100],
  },

  input: {
    flex: 1,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.light.text.primary,
    paddingVertical: theme.spacing.sm,
    minHeight: 44, // Minimum touch target
  },

  inputWithLeftIcon: {
    paddingLeft: theme.spacing.xs,
  },

  inputWithRightIcon: {
    paddingRight: theme.spacing.xs,
  },

  leftIcon: {
    marginRight: theme.spacing.xs,
  },

  rightIcon: {
    marginLeft: theme.spacing.xs,
  },

  helperText: {
    marginTop: theme.spacing.xs,
  },
});
