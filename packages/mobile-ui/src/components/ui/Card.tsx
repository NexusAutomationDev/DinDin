import React from 'react';
import { View, StyleSheet, ViewStyle, ViewProps } from 'react-native';
import { theme } from '../../theme';

export interface CardProps extends ViewProps {
  variant?: 'default' | 'outlined' | 'elevated';
  padding?: keyof typeof theme.spacing;
  children: React.ReactNode;
}

export function Card({
  variant = 'default',
  padding = 'md',
  children,
  style,
  ...props
}: CardProps) {
  const cardStyle: ViewStyle[] = [
    styles.base,
    styles[variant],
    { padding: theme.spacing[padding] },
    style,
  ].filter(Boolean) as ViewStyle[];

  return (
    <View style={cardStyle} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: theme.colors.light.background,
    borderRadius: theme.borderRadius.lg,
  },

  default: {
    backgroundColor: theme.colors.light.surface,
  },

  outlined: {
    backgroundColor: theme.colors.light.background,
    borderWidth: 1,
    borderColor: theme.colors.light.border,
  },

  elevated: {
    backgroundColor: theme.colors.light.background,
    ...theme.shadows.md,
  },
});
