import React from 'react';
import { View, StyleSheet } from 'react-native';
import { H2, Text, Card } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';

export default function TransactionsScreen() {
  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <H2 weight="semibold">Transações</H2>
        <Text variant="body" color="secondary" style={styles.text}>
          Tela em construção...
        </Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.light.background,
    padding: theme.spacing.lg,
  },
  card: {
    padding: theme.spacing.lg,
  },
  text: {
    marginTop: theme.spacing.md,
  },
});
