import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { BadgeCard } from './BadgeCard';
import { getMyBadges } from '../../../lib/api/badges';
import type { BadgeWithStatus } from '@dindin/shared';

interface BadgeListProps {
  refreshKey?: number;
}

export function BadgeList({ refreshKey = 0 }: BadgeListProps) {
  const [badges, setBadges] = useState<BadgeWithStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadBadges();
  }, [refreshKey]);

  async function loadBadges() {
    try {
      setIsLoading(true);
      const data = await getMyBadges();
      setBadges(data);
    } catch (error) {
      console.warn('Failed to load badges:', error);
      // Keep default empty array
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    await loadBadges();
    setIsRefreshing(false);
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
      </View>
    );
  }

  const unlockedBadges = badges.filter((b) => b.unlocked);
  const lockedBadges = badges.filter((b) => !b.unlocked);
  const totalBadges = badges.length;
  const unlockedCount = unlockedBadges.length;
  const progressPercentage = totalBadges > 0 ? (unlockedCount / totalBadges) * 100 : 0;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
      }
    >
      {/* Stats */}
      <View style={styles.statsContainer}>
        <Text variant="body" color="secondary" style={styles.statsText}>
          <Text variant="body" weight="semibold" style={styles.statsNumber}>
            {unlockedCount}
          </Text>{' '}
          de{' '}
          <Text variant="body" weight="semibold" style={styles.statsNumber}>
            {totalBadges}
          </Text>{' '}
          conquistas desbloqueadas
        </Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progressPercentage}%`,
              },
            ]}
          />
        </View>
      </View>

      {/* Unlocked Badges Section */}
      {unlockedBadges.length > 0 && (
        <View style={styles.section}>
          <H3 weight="semibold" style={styles.sectionTitle}>
            Conquistadas
          </H3>
          <View style={styles.grid}>
            {unlockedBadges
              .sort((a, b) => {
                const dateA = a.unlockedAt ? new Date(a.unlockedAt).getTime() : 0;
                const dateB = b.unlockedAt ? new Date(b.unlockedAt).getTime() : 0;
                return dateB - dateA;
              })
              .map((badge) => (
                <View key={badge.id} style={styles.gridItem}>
                  <BadgeCard badge={badge} />
                </View>
              ))}
          </View>
        </View>
      )}

      {/* Locked Badges Section */}
      {lockedBadges.length > 0 && (
        <View style={styles.section}>
          <H3 weight="semibold" style={styles.sectionTitle}>
            A conquistar
          </H3>
          <View style={styles.grid}>
            {lockedBadges
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((badge) => (
                <View key={badge.id} style={styles.gridItem}>
                  <BadgeCard badge={badge} />
                </View>
              ))}
          </View>
        </View>
      )}

      {/* Empty State */}
      {badges.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🏆</Text>
          <Text variant="h3" weight="semibold" style={styles.emptyTitle}>
            Nenhuma conquista ainda
          </Text>
          <Text variant="body" color="secondary">
            Complete desafios para desbloquear badges!
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl * 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 2,
  },
  statsContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  statsText: {
    textAlign: 'center',
    fontSize: 14,
  },
  statsNumber: {
    color: theme.colors.gray[900],
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  progressBar: {
    width: '100%',
    maxWidth: 300,
    height: 8,
    backgroundColor: theme.colors.gray[200],
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#F97316', // orange-500
    borderRadius: 4,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    marginBottom: theme.spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -theme.spacing.xs,
  },
  gridItem: {
    width: '50%',
    padding: theme.spacing.xs,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 2,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: theme.spacing.lg,
  },
  emptyTitle: {
    marginBottom: theme.spacing.xs,
  },
});
