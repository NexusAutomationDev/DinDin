import React, { useState, useEffect } from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { CURRENT_VERSION, hasNewRelease } from '../../../lib/data/releases';
import { WhatsNewSheet } from './WhatsNewSheet';

const STORAGE_KEY = 'whats-new-seen-version';

export function WhatsNewButton() {
  const [sheetVisible, setSheetVisible] = useState(false);
  const [showBadge, setShowBadge] = useState(false);

  useEffect(() => {
    checkForNewRelease();
  }, []);

  const checkForNewRelease = async () => {
    try {
      const lastSeen = await AsyncStorage.getItem(STORAGE_KEY);
      setShowBadge(hasNewRelease(lastSeen));
    } catch (error) {
      console.warn('Error checking for new release:', error);
    }
  };

  const handlePress = async () => {
    setSheetVisible(true);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, CURRENT_VERSION);
      setShowBadge(false);
    } catch (error) {
      console.warn('Error saving version:', error);
    }
  };

  return (
    <>
      <TouchableOpacity style={styles.button} onPress={handlePress}>
        <Text style={styles.icon}>✨</Text>
        {showBadge && <View style={styles.badge} />}
      </TouchableOpacity>

      <WhatsNewSheet visible={sheetVisible} onClose={() => setSheetVisible(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  icon: {
    fontSize: 20,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.primary[500],
  },
});
