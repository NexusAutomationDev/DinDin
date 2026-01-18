import React from 'react';
import { TouchableOpacity, View, StyleSheet, ViewStyle } from 'react-native';
import { Text } from './Text';
import { theme } from '../../theme';

export interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
  style?: ViewStyle;
}

/**
 * ThemeToggle Component
 *
 * Toggle button for switching between light and dark themes.
 * Shows sun icon for light mode, moon icon for dark mode.
 */
export function ThemeToggle({ isDark, onToggle, style }: ThemeToggleProps) {
  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onToggle}
      activeOpacity={0.7}
      accessibilityLabel={`Mudar para tema ${isDark ? 'claro' : 'escuro'}`}
      accessibilityRole="button"
    >
      <View style={[styles.track, isDark && styles.trackDark]}>
        <View style={[styles.thumb, isDark && styles.thumbDark]}>
          <Text style={styles.icon}>
            {isDark ? '🌙' : '☀️'}
          </Text>
        </View>
      </View>
      <Text variant="caption" color="secondary" style={styles.label}>
        {isDark ? 'Escuro' : 'Claro'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  track: {
    width: 60,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgb(229, 231, 235)', // gray-200
    padding: 2,
    justifyContent: 'flex-start',
    transition: 'background-color 0.2s',
  },
  trackDark: {
    backgroundColor: 'rgb(55, 65, 81)', // gray-700
    justifyContent: 'flex-end',
  },
  thumb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  thumbDark: {
    backgroundColor: 'rgb(31, 41, 55)', // gray-800
  },
  icon: {
    fontSize: 16,
  },
  label: {
    marginTop: theme.spacing.xs,
  },
});
