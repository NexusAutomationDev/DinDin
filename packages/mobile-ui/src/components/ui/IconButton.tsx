import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, TouchableOpacityProps } from 'react-native';
import { theme } from '../../theme';

export interface IconButtonProps extends Omit<TouchableOpacityProps, 'style'> {
  icon: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'ghost' | 'solid';
  color?: string;
  style?: ViewStyle;
}

/**
 * IconButton Component
 *
 * A button that displays an icon with optional background.
 * Supports different sizes and variants.
 */
export function IconButton({
  icon,
  size = 'md',
  variant = 'ghost',
  color,
  style,
  ...props
}: IconButtonProps) {
  const sizeStyles = {
    sm: styles.sm,
    md: styles.md,
    lg: styles.lg,
  };

  const variantStyles = {
    ghost: styles.ghost,
    solid: styles.solid,
  };

  const buttonStyle: ViewStyle = {
    ...sizeStyles[size],
    ...variantStyles[variant],
  };

  if (color && variant === 'solid') {
    buttonStyle.backgroundColor = color;
  }

  return (
    <TouchableOpacity
      style={[styles.container, buttonStyle, style]}
      activeOpacity={0.7}
      {...props}
    >
      {icon}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.borderRadius.full,
  },
  sm: {
    width: 32,
    height: 32,
  },
  md: {
    width: 40,
    height: 40,
  },
  lg: {
    width: 48,
    height: 48,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  solid: {
    backgroundColor: 'rgb(229, 231, 235)', // gray-200
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
});
