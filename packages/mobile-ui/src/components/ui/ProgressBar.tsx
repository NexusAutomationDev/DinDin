import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Text } from './Text';

export interface ProgressBarProps {
  value: number; // 0-100
  max?: number;
  height?: number;
  showLabel?: boolean;
  gradient?: boolean;
  style?: ViewStyle;
}

export function ProgressBar({
  value,
  max = 100,
  height = 8,
  showLabel = false,
  gradient = false,
  style,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const barStyle: ViewStyle = {
    height,
    width: `${percentage}%`,
    borderRadius: height / 2,
  };

  if (gradient) {
    // Orange to red gradient (simulated with orange for now, can use react-native-linear-gradient)
    barStyle.backgroundColor = '#F97316'; // Orange-500
  } else {
    barStyle.backgroundColor = '#1E90FF'; // Primary blue
  }

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.track, { height, borderRadius: height / 2 }]}>
        <View style={barStyle} />
      </View>
      {showLabel && (
        <Text variant="caption" weight="medium" style={styles.label}>
          {Math.round(percentage)}%
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  track: {
    width: '100%',
    backgroundColor: '#E5E7EB', // Gray-200
    overflow: 'hidden',
  },
  label: {
    marginTop: 4,
    textAlign: 'right',
  },
});
