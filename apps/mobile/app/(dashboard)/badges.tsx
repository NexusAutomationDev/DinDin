import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { H1, Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { useTheme } from '../../lib/hooks/useTheme';
import { BadgeList } from '../../components/features/badges/BadgeList';

export default function BadgesScreen() {
  const { colors } = useTheme();
  const [refreshKey, setRefreshKey] = useState(0);

  // This will be called by BadgeList's pull-to-refresh
  // We can trigger re-fetch by changing refreshKey
  function handleRefresh() {
    setRefreshKey((prev) => prev + 1);
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.lg,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    trophyCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#F97316', // orange-500
      justifyContent: 'center',
      alignItems: 'center',
    },
    trophy: {
      fontSize: 20,
    },
    headerText: {
      flex: 1,
    },
    subtitle: {
      marginTop: 2,
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.trophyCircle}>
          <Text style={styles.trophy}>🏆</Text>
        </View>
        <View style={styles.headerText}>
          <H1 weight="bold">Conquistas</H1>
          <Text variant="caption" color="secondary" style={styles.subtitle}>
            Complete desafios e desbloqueie badges
          </Text>
        </View>
      </View>

      {/* Badge List */}
      <BadgeList refreshKey={refreshKey} />
    </SafeAreaView>
  );
}
