import React, { useState, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator, View } from 'react-native';
import { Text, H2 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { getStreak, type UserStreak } from '../../../lib/api/streaks';
import { lightHaptic } from '../../../lib/utils/haptics';

export function StreakBadge() {
  const [streak, setStreak] = useState<UserStreak | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadStreak();
  }, []);

  async function loadStreak() {
    try {
      const data = await getStreak();
      setStreak(data);
    } catch (error) {
      console.warn('Failed to load streak:', error);
      // Silently fail - component will return null if streak is not available
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRefresh() {
    if (isRefreshing) return;

    setIsRefreshing(true);
    lightHaptic();

    try {
      await loadStreak();
    } finally {
      setIsRefreshing(false);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color="#FFFFFF" />
      </View>
    );
  }

  if (!streak) return null;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handleRefresh}
      activeOpacity={0.7}
      disabled={isRefreshing}
    >
      <Text style={styles.emoji}>🔥</Text>
      <H2 weight="bold" style={styles.streakNumber}>
        {streak.currentStreak}
      </H2>
      {streak.isActiveToday && (
        <View style={styles.activeBadge}>
          <Text variant="small" style={styles.activeText}>
            Ativo hoje
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: '#F97316', // Orange-500
    // Gradient simulation - in a real app, use react-native-linear-gradient
    // From orange-500 to red-500
    minHeight: 48,
  },
  emoji: {
    fontSize: 24,
    marginRight: theme.spacing.xs,
  },
  streakNumber: {
    color: '#FFFFFF',
    marginRight: theme.spacing.sm,
  },
  activeBadge: {
    backgroundColor: 'rgba(34, 197, 94, 0.9)', // Green-500 with opacity
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  activeText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
