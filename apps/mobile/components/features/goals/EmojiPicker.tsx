import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';

interface EmojiPickerProps {
  selected: string;
  onSelect: (_emoji: string) => void;
}

const emojiOptions = ['🎯', '💰', '🎮', '✈️', '📱', '🎁', '🏠', '🚗', '👕', '🍻'];

export function EmojiPicker({ selected, onSelect }: EmojiPickerProps) {
  return (
    <View style={styles.container}>
      {emojiOptions.map((emojiOption) => {
        const isSelected = selected === emojiOption;
        return (
          <TouchableOpacity
            key={emojiOption}
            style={[styles.emojiButton, isSelected && styles.emojiButtonSelected]}
            onPress={() => onSelect(emojiOption)}
            activeOpacity={0.7}
          >
            <Text style={styles.emoji}>{emojiOption}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  emojiButton: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiButtonSelected: {
    backgroundColor: theme.colors.primary[500],
    transform: [{ scale: 1.1 }],
  },
  emoji: {
    fontSize: 28,
  },
});
