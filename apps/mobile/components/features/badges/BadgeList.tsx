import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { Card, Text, H3, ProgressBar } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { BadgeCard } from './BadgeCard';
import { getMyBadges, type BadgeWithStatus } from '../../../lib/api/badges';

export function BadgeList() {
  const [badges, setBadges] = useState<BadgeWithStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadBadges();
  }, []);

  async function loadBadges() {
    try {
      const data = await getMyBadges();
      setBadges(data);
    } catch (error) {
      console.error('Error loading badges:', error);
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
  const progress = totalBadges > 0 ? (unlockedCount / totalBadges) * 100 : 0;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
      }
    >
      {/* Stats Card */}
      <Card variant="elevated" style={styles.statsCard}>
        <Text variant="body" weight="semibold" style={styles.statsText}>
          {unlockedCount} de {totalBadges} conquistas desbloqueadas
        </Text>
        <ProgressBar value={unlockedCount} max={totalBadges} gradient showLabel />
      </Card>

      {/* Unlocked Badges Section */}
      {unlockedBadges.length > 0 && (
        <View style={styles.section}>
          <H3 weight="bold" style={styles.sectionTitle}>
            Conquistadas 🎉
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
          <H3 weight="bold" style={styles.sectionTitleGray}>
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
        <Card style={styles.emptyCard}>
          <Text variant="body" color="secondary" style={styles.emptyText}>
            Nenhuma conquista disponível ainda.
          </Text>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsCard: {
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  statsText: {
    marginBottom: theme.spacing.md,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    color: theme.colors.success.main,
    marginBottom: theme.spacing.md,
  },
  sectionTitleGray: {
    color: theme.colors.gray[600],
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
  emptyCard: {
    padding: theme.spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
  },
});
