import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, H3 } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { BottomSheet } from '@dindin/mobile-ui';
import { releases } from '../../../lib/data/releases';
import { WhatsNewCard } from './WhatsNewCard';

interface WhatsNewSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function WhatsNewSheet({ visible, onClose }: WhatsNewSheetProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Novidades"
      height={600}
    >
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {releases.map((release) => (
          <View key={release.version} style={styles.releaseSection}>
            {/* Version Header */}
            <View style={styles.versionHeader}>
              <View style={styles.versionBadge}>
                <Text variant="caption" weight="semibold" style={styles.versionText}>
                  v{release.version}
                </Text>
              </View>
              <Text variant="body" weight="medium" style={styles.releaseTitle}>
                {release.title}
              </Text>
              <Text variant="caption" color="secondary">
                {formatDate(release.date)}
              </Text>
            </View>

            {/* Features */}
            <View style={styles.featuresList}>
              {release.features.map((feature, index) => (
                <WhatsNewCard key={index} feature={feature} />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  releaseSection: {
    marginBottom: theme.spacing.xl,
  },
  versionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    flexWrap: 'wrap',
  },
  versionBadge: {
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.full,
  },
  versionText: {
    color: theme.colors.primary[600],
  },
  releaseTitle: {
    flex: 1,
  },
  featuresList: {
    gap: theme.spacing.sm,
  },
});
