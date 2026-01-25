import React, { useState, useEffect } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text, H3, Button } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { CURRENT_VERSION, getLatestRelease, hasNewRelease } from '../../../lib/data/releases';
import { WhatsNewCard } from './WhatsNewCard';
import { WhatsNewSheet } from './WhatsNewSheet';

const STORAGE_KEY = 'whats-new-seen-version';

export function WhatsNewModal() {
  const [visible, setVisible] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);

  useEffect(() => {
    checkForNewRelease();
  }, []);

  const checkForNewRelease = async () => {
    try {
      const lastSeen = await AsyncStorage.getItem(STORAGE_KEY);
      if (hasNewRelease(lastSeen)) {
        // Small delay to not show immediately on app load
        setTimeout(() => setVisible(true), 1000);
      }
    } catch (error) {
      console.warn('Error checking for new release:', error);
    }
  };

  const handleClose = async () => {
    setVisible(false);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, CURRENT_VERSION);
    } catch (error) {
      console.warn('Error saving version:', error);
    }
  };

  const handleViewAll = async () => {
    setVisible(false);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, CURRENT_VERSION);
    } catch (error) {
      console.warn('Error saving version:', error);
    }
    setSheetVisible(true);
  };

  const latestRelease = getLatestRelease();

  return (
    <>
      <Modal
        visible={visible}
        animationType="fade"
        transparent
        onRequestClose={handleClose}
      >
        <View style={styles.overlay}>
          <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <Text style={styles.sparkle}>✨</Text>
              </View>
              <H3 weight="bold" style={styles.title}>
                Novidades na v{latestRelease.version}
              </H3>
              <Text variant="body" color="secondary" style={styles.subtitle}>
                {latestRelease.title}
              </Text>
            </View>

            {/* Features */}
            <ScrollView
              style={styles.featuresContainer}
              showsVerticalScrollIndicator={false}
            >
              {latestRelease.features.map((feature, index) => (
                <View key={index} style={styles.featureWrapper}>
                  <WhatsNewCard feature={feature} />
                </View>
              ))}
            </ScrollView>

            {/* Buttons */}
            <View style={styles.buttons}>
              <Button onPress={handleClose} style={styles.primaryButton}>
                Entendi!
              </Button>
              <TouchableOpacity onPress={handleViewAll} style={styles.secondaryButton}>
                <Text variant="body" color="secondary">
                  Ver todas as novidades →
                </Text>
              </TouchableOpacity>
            </View>

            {/* Close button */}
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Text style={styles.closeIcon}>×</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <WhatsNewSheet visible={sheetVisible} onClose={() => setSheetVisible(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  container: {
    backgroundColor: theme.colors.light.background,
    borderRadius: theme.borderRadius.xl,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    padding: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  sparkle: {
    fontSize: 24,
  },
  title: {
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    textAlign: 'center',
  },
  featuresContainer: {
    flexGrow: 0,
    marginBottom: theme.spacing.lg,
  },
  featureWrapper: {
    marginBottom: theme.spacing.sm,
  },
  buttons: {
    gap: theme.spacing.sm,
  },
  primaryButton: {
    width: '100%',
  },
  secondaryButton: {
    alignItems: 'center',
    padding: theme.spacing.sm,
  },
  closeButton: {
    position: 'absolute',
    top: theme.spacing.md,
    right: theme.spacing.md,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeIcon: {
    fontSize: 24,
    color: theme.colors.gray[400],
  },
});
