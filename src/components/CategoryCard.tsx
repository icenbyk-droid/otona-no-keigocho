import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Radii, Shadows, Spacing } from '../theme/tokens';
import { Category } from '../types/quiz';

interface CategoryCardProps {
  category: Category;
  mastered: number;
  totalAvailable: number;
  isLocked: boolean;
  onPress: () => void;
}

export function CategoryCard({
  category,
  mastered,
  totalAvailable,
  isLocked,
  onPress,
}: CategoryCardProps) {
  const ratio = totalAvailable > 0 ? Math.min(1, mastered / totalAvailable) : 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        Shadows.card,
        isLocked && styles.lockedContainer,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconWrap, isLocked ? styles.iconWrapLocked : styles.iconWrapFree]}>
        <Ionicons
          name={category.iconName as keyof typeof Ionicons.glyphMap}
          size={22}
          color={isLocked ? Colors.gold : Colors.primary}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {category.title}
          </Text>
          {category.isPremium ? (
            <View style={[styles.pill, isLocked ? styles.pillLocked : styles.pillUnlocked]}>
              {isLocked && (
                <Ionicons name="lock-closed" size={10} color={Colors.gold} style={styles.lockIcon} />
              )}
              <Text style={[styles.pillText, isLocked ? styles.pillTextLocked : styles.pillTextUnlocked]}>
                {isLocked ? '完全版' : '解放済'}
              </Text>
            </View>
          ) : (
            <View style={styles.freePill}>
              <Text style={styles.freePillText}>無料</Text>
            </View>
          )}
        </View>

        <Text style={styles.subtitle} numberOfLines={2}>
          {category.subtitle}
        </Text>

        <View style={styles.progressRow}>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${Math.round(ratio * 100)}%`,
                  backgroundColor: isLocked ? Colors.borderStrong : Colors.primary,
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {mastered}/{totalAvailable}問
          </Text>
        </View>
      </View>

      <Ionicons
        name={isLocked ? 'lock-closed-outline' : 'chevron-forward'}
        size={18}
        color={isLocked ? Colors.gold : Colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  lockedContainer: {
    backgroundColor: '#FCFBF8',
    borderColor: '#E8DFCC',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapFree: {
    backgroundColor: Colors.surfaceTint,
  },
  iconWrapLocked: {
    backgroundColor: Colors.goldLight,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: Fonts.sans,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontFamily: Fonts.sans,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  pillLocked: {
    backgroundColor: Colors.goldLight,
  },
  pillUnlocked: {
    backgroundColor: Colors.correctLight,
  },
  lockIcon: {
    marginRight: 3,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  pillTextLocked: {
    color: Colors.gold,
  },
  pillTextUnlocked: {
    color: Colors.correct,
  },
  freePill: {
    backgroundColor: Colors.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  freePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 4,
  },
  track: {
    flex: 1,
    height: 5,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radii.pill,
  },
  progressText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '600',
    minWidth: 44,
    textAlign: 'right',
  },
});
