import React from 'react';
import { Text as RNText, StyleSheet, TextProps as RNTextProps, TextStyle } from 'react-native';
import { theme } from '../../theme';

export interface TextProps extends RNTextProps {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'small';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  color?: 'primary' | 'secondary' | 'disabled' | 'success' | 'danger' | 'warning';
  align?: 'left' | 'center' | 'right';
  children: React.ReactNode;
}

export function Text({
  variant = 'body',
  weight = 'regular',
  color = 'primary',
  align = 'left',
  children,
  style,
  ...props
}: TextProps) {
  const textStyle: TextStyle[] = [
    styles.base,
    styles[variant],
    styles[`weight_${weight}`],
    styles[`color_${color}`],
    { textAlign: align },
    style,
  ].filter(Boolean) as TextStyle[];

  return (
    <RNText style={textStyle} {...props}>
      {children}
    </RNText>
  );
}

// Convenience components
export function H1(props: Omit<TextProps, 'variant'>) {
  return <Text variant="h1" {...props} />;
}

export function H2(props: Omit<TextProps, 'variant'>) {
  return <Text variant="h2" {...props} />;
}

export function H3(props: Omit<TextProps, 'variant'>) {
  return <Text variant="h3" {...props} />;
}

export function Body(props: Omit<TextProps, 'variant'>) {
  return <Text variant="body" {...props} />;
}

export function Caption(props: Omit<TextProps, 'variant'>) {
  return <Text variant="caption" {...props} />;
}

export function Small(props: Omit<TextProps, 'variant'>) {
  return <Text variant="small" {...props} />;
}

const styles = StyleSheet.create({
  base: {
    fontFamily: theme.typography.fontFamily.regular,
    lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.base,
  },

  // Variants
  h1: {
    fontSize: theme.typography.fontSize.xxxl,
    fontWeight: theme.typography.fontWeight.bold,
    lineHeight: theme.typography.lineHeight.tight * theme.typography.fontSize.xxxl,
  },
  h2: {
    fontSize: theme.typography.fontSize.xxl,
    fontWeight: theme.typography.fontWeight.bold,
    lineHeight: theme.typography.lineHeight.tight * theme.typography.fontSize.xxl,
  },
  h3: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.semibold,
    lineHeight: theme.typography.lineHeight.tight * theme.typography.fontSize.xl,
  },
  body: {
    fontSize: theme.typography.fontSize.base,
    lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.base,
  },
  caption: {
    fontSize: theme.typography.fontSize.sm,
    lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.sm,
  },
  small: {
    fontSize: theme.typography.fontSize.xs,
    lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.xs,
  },

  // Weights
  weight_regular: {
    fontWeight: theme.typography.fontWeight.regular,
  },
  weight_medium: {
    fontWeight: theme.typography.fontWeight.medium,
  },
  weight_semibold: {
    fontWeight: theme.typography.fontWeight.semibold,
  },
  weight_bold: {
    fontWeight: theme.typography.fontWeight.bold,
  },

  // Colors
  color_primary: {
    color: theme.colors.light.text.primary,
  },
  color_secondary: {
    color: theme.colors.light.text.secondary,
  },
  color_disabled: {
    color: theme.colors.light.text.disabled,
  },
  color_success: {
    color: theme.colors.success.main,
  },
  color_danger: {
    color: theme.colors.danger.main,
  },
  color_warning: {
    color: theme.colors.warning.main,
  },
});
