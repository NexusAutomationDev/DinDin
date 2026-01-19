import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Text } from '@dindin/mobile-ui';
import { theme } from '@dindin/mobile-ui';
import { getCategories } from '../../../lib/api/categories';
import type { TransactionType, Category } from '@dindin/shared';

interface CategoryPickerProps {
  type: TransactionType;
  selected: string | null;
  onSelect: (_category: Category) => void;
}

export function CategoryPicker({ type, selected, onSelect }: CategoryPickerProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, [type]);

  async function loadCategories() {
    try {
      setIsLoading(true);
      const data = await getCategories(type);
      setCategories(data);
    } catch (error) {
      console.warn('Failed to load categories:', error);
      // Keep default empty array
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={theme.colors.primary[500]} />
      </View>
    );
  }

  return (
    <View style={styles.grid}>
      {categories.map((cat) => {
        const isSelected = selected === cat.id;
        return (
          <TouchableOpacity
            key={cat.id}
            style={[styles.categoryButton, isSelected && styles.categoryButtonSelected]}
            onPress={() => onSelect(cat)}
            activeOpacity={0.7}
          >
            <Text style={styles.emoji}>{cat.emoji}</Text>
            <Text
              variant="caption"
              weight={isSelected ? 'semibold' : 'medium'}
              style={[styles.name, isSelected && styles.nameSelected]}
              numberOfLines={1}
            >
              {cat.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -theme.spacing.xs,
  },
  categoryButton: {
    width: '25%',
    padding: theme.spacing.xs,
    alignItems: 'center',
  },
  categoryButtonSelected: {
    // Selection will be indicated by the inner container
  },
  categoryButtonInner: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.gray[100],
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: 70,
    justifyContent: 'center',
  },
  categoryButtonInnerSelected: {
    backgroundColor: theme.colors.primary[500],
  },
  emoji: {
    fontSize: 28,
    marginBottom: theme.spacing.xs,
  },
  name: {
    textAlign: 'center',
    fontSize: 11,
  },
  nameSelected: {
    color: theme.colors.primary[500],
  },
});
