import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { BottomSheet } from '@dindin/mobile-ui';
import { releases } from '../../../lib/data/releases';
import { WhatsNewCard } from './WhatsNewCard';

interface WhatsNewSheetProps {
  visible: boolean;
  onClose: () => void;
}

type TabType = 'releases' | 'mobile';

export function WhatsNewSheet({ visible, onClose }: WhatsNewSheetProps) {
  const [activeTab, setActiveTab] = useState<TabType>('releases');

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
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'releases' && styles.tabActive]}
          onPress={() => setActiveTab('releases')}
        >
          <Text
            variant="caption"
            weight="semibold"
            style={activeTab === 'releases' ? styles.tabTextActive : styles.tabText}
          >
            Atualizacoes
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'mobile' && styles.tabActive]}
          onPress={() => setActiveTab('mobile')}
        >
          <Text
            variant="caption"
            weight="semibold"
            style={activeTab === 'mobile' ? styles.tabTextActive : styles.tabText}
          >
            Em Breve
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'releases' ? (
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {releases.map((release) => (
            <View key={release.version} style={styles.releaseSection}>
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
              <View style={styles.featuresList}>
                {release.features.map((feature, index) => (
                  <WhatsNewCard key={index} feature={feature} />
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      ) : (
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Status */}
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <Text style={styles.statusEmoji}>🚧</Text>
              <Text variant="body" weight="semibold" style={styles.statusTitle}>
                Em Construcao
              </Text>
            </View>
            <Text variant="caption" style={styles.statusDescription}>
              O app mobile do DinDin esta sendo desenvolvido e em breve estara disponivel!
            </Text>
          </View>

          {/* Features planned */}
          <Text variant="caption" color="secondary" style={styles.sectionTitle}>
            O que vem por ai:
          </Text>

          <View style={styles.featuresList}>
            <WhatsNewCard feature={{
              emoji: '📱',
              title: 'App nativo',
              description: 'Versao para iOS e Android com React Native',
            }} />
            <WhatsNewCard feature={{
              emoji: '🔔',
              title: 'Notificacoes push',
              description: 'Receba lembretes e alertas no celular',
            }} />
            <WhatsNewCard feature={{
              emoji: '🔐',
              title: 'Login biometrico',
              description: 'Acesso rapido com digital ou Face ID',
            }} />
          </View>

          {/* Progress */}
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text variant="body" weight="medium">Progresso</Text>
              <Text variant="caption" color="secondary">70%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: '70%' }]} />
            </View>
            <Text variant="caption" color="secondary" style={styles.progressText}>
              Previsao: Em breve
            </Text>
          </View>
        </ScrollView>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.gray[100],
    borderRadius: theme.borderRadius.lg,
    padding: 4,
    marginBottom: theme.spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
    borderRadius: theme.borderRadius.md,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
  },
  tabText: {
    color: theme.colors.gray[600],
  },
  tabTextActive: {
    color: theme.colors.gray[900],
  },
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
  statusCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  statusEmoji: {
    fontSize: 20,
  },
  statusTitle: {
    color: '#B45309',
  },
  statusDescription: {
    color: '#B45309',
  },
  sectionTitle: {
    marginBottom: theme.spacing.md,
  },
  progressCard: {
    borderWidth: 1,
    borderColor: theme.colors.light.border,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.gray[200],
    borderRadius: 4,
  },
  progressFill: {
    height: 8,
    backgroundColor: theme.colors.primary[500],
    borderRadius: 4,
  },
  progressText: {
    marginTop: theme.spacing.xs,
  },
});
