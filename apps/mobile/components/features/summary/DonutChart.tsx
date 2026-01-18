import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { formatMoney } from '../../../lib/utils/format';
import type { CategorySummary } from '@dindin/shared';

interface DonutChartProps {
  data: CategorySummary[];
}

const screenWidth = Dimensions.get('window').width;

export function DonutChart({ data }: DonutChartProps) {
  if (data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>🍩</Text>
        <Text variant="body" weight="semibold">
          Sem gastos para exibir
        </Text>
        <Text variant="caption" color="secondary">
          O gráfico aparecerá quando você tiver gastos
        </Text>
      </View>
    );
  }

  const chartData = data.map((item) => ({
    name: `${item.category.emoji} ${item.category.name}`,
    population: item.total,
    color: item.category.color || theme.colors.primary[500],
    legendFontColor: theme.colors.gray[700],
    legendFontSize: 12,
  }));

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  };

  return (
    <View style={styles.container}>
      <PieChart
        data={chartData}
        width={screenWidth - theme.spacing.lg * 2}
        height={220}
        chartConfig={chartConfig}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        center={[10, 0]}
        absolute
        hasLegend={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 2,
    gap: theme.spacing.sm,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: theme.spacing.md,
  },
});
