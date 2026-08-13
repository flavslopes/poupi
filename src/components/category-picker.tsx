import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { categoriesByType } from '@/constants/categories';
import { colors, fontSize, radius, spacing } from '@/theme';
import type { TransactionType } from '@/types';

interface CategoryPickerProps {
  type: TransactionType;
  value: string;
  onChange: (categoryId: string) => void;
}

/** Grade de categorias com ícone — usada no cadastro de lançamentos. */
export function CategoryPicker({ type, value, onChange }: CategoryPickerProps) {
  const categories = categoriesByType(type);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}>
      {categories.map((category) => {
        const selected = category.id === value;
        return (
          <Pressable
            key={category.id}
            onPress={() => onChange(category.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            style={[styles.item, selected && { borderColor: category.color, backgroundColor: `${category.color}12` }]}>
            <View style={[styles.icon, { backgroundColor: `${category.color}1F` }]}>
              <Ionicons
                name={category.icon as keyof typeof Ionicons.glyphMap}
                size={20}
                color={category.color}
              />
            </View>
            <Text style={[styles.label, selected && { color: category.color }]} numberOfLines={1}>
              {category.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingRight: spacing.lg,
  },
  item: {
    width: 88,
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.inkSoft,
    textAlign: 'center',
  },
});
