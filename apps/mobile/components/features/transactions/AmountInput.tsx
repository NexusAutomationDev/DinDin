import React, { useState, useEffect } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import type { TransactionType } from '@dindin/shared';

interface AmountInputProps {
  type: TransactionType;
  value: number;
  onChange: (value: number) => void;
}

const formatCurrency = (cents: number) => {
  return (cents / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export function AmountInput({ type, value, onChange }: AmountInputProps) {
  const [displayValue, setDisplayValue] = useState(() =>
    value === 0 ? '' : formatCurrency(value)
  );

  // Sync display with controlled value
  useEffect(() => {
    setDisplayValue(value === 0 ? '' : formatCurrency(value));
  }, [value]);

  const handleChange = (text: string) => {
    const raw = text.replace(/\D/g, '');
    const cents = parseInt(raw, 10) || 0;
    onChange(cents);
  };

  const borderColor = type === 'expense' ? '#FCA5A5' : '#86EFAC'; // red-300 : green-300
  const focusBorderColor = type === 'expense' ? '#EF4444' : '#22C55E'; // red-500 : green-500
  const symbolColor = type === 'expense' ? '#EF4444' : '#22C55E';

  return (
    <View style={styles.container}>
      <Text style={[styles.symbol, { color: symbolColor }]}>R$</Text>
      <TextInput
        style={[styles.input, { borderColor }]}
        value={displayValue}
        onChangeText={handleChange}
        placeholder="0,00"
        placeholderTextColor={theme.colors.gray[400]}
        keyboardType="numeric"
        textAlign="right"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  symbol: {
    position: 'absolute',
    left: 16,
    top: '50%',
    transform: [{ translateY: -12 }],
    fontSize: 24,
    fontWeight: 'bold',
    zIndex: 1,
  },
  input: {
    width: '100%',
    borderRadius: theme.borderRadius.xl,
    borderWidth: 2,
    backgroundColor: theme.colors.light.background,
    paddingVertical: 16,
    paddingLeft: 64,
    paddingRight: 16,
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.gray[900],
  },
});
