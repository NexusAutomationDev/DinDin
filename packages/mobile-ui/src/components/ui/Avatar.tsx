import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle } from 'react-native';

const AVATAR_COLORS = [
  '#EF4444', // red
  '#F97316', // orange
  '#F59E0B', // amber
  '#EAB308', // yellow
  '#84CC16', // lime
  '#22C55E', // green
  '#10B981', // emerald
  '#14B8A6', // teal
  '#06B6D4', // cyan
  '#0EA5E9', // sky
  '#3B82F6', // blue
  '#6366F1', // indigo
  '#8B5CF6', // violet
  '#A855F7', // purple
  '#D946EF', // fuchsia
  '#EC4899', // pink
  '#F43F5E', // rose
];

export interface AvatarProps {
  name: string;
  imageUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

function getColorForName(name: string): string {
  const hash = name.split('').reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name: string): string {
  if (!name || name.trim().length === 0) {
    return '??';
  }

  const words = name.trim().split(/\s+/);

  if (words.length === 1) {
    // Single word: take first 2 characters
    return words[0].substring(0, 2).toUpperCase();
  }

  // Multiple words: take first character of first and last word
  const firstInitial = words[0].charAt(0);
  const lastInitial = words[words.length - 1].charAt(0);
  return (firstInitial + lastInitial).toUpperCase();
}

export function Avatar({ name, imageUrl, size = 'md', style }: AvatarProps) {
  const backgroundColor = getColorForName(name);
  const initials = getInitials(name);

  const sizeStyle = styles[`size_${size}`];
  const textSizeStyle = styles[`textSize_${size}`];

  return (
    <View style={[styles.container, sizeStyle, { backgroundColor }, style]}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={[sizeStyle, styles.image]} />
      ) : (
        <Text style={[styles.text, textSizeStyle]}>{initials}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 9999, // Fully circular
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  image: {
    borderRadius: 9999,
  },

  text: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // Sizes
  size_sm: {
    width: 32,
    height: 32,
  },
  size_md: {
    width: 36,
    height: 36,
  },
  size_lg: {
    width: 48,
    height: 48,
  },

  // Text sizes
  textSize_sm: {
    fontSize: 12,
  },
  textSize_md: {
    fontSize: 14,
  },
  textSize_lg: {
    fontSize: 18,
  },
});
