import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Fonts, Radii, Spacing } from '../theme/tokens';
import { useApp } from '../context/AppContext';

export function BannerAdSlot() {
  const { progress } = useApp();

  if (progress.isPremium) {
    return null;
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.adBox}>
        <View style={styles.left}>
          <View style={styles.adBadge}>
            <Text style={styles.adBadgeText}>AD</Text>
          </View>
          <Text style={styles.adCopy} numberOfLines={1}>
            AdMob バナー広告枠（無料版のみ表示）
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/paywall')}
          style={({ pressed }) => [styles.removeBtn, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="sparkles" size={11} color={Colors.gold} />
          <Text style={styles.removeBtnText}>非表示にする</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Colors.surfaceSubtle,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  adBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    gap: Spacing.sm,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  adBadge: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  adBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  adCopy: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontFamily: Fonts.sans,
    flex: 1,
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.goldLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  removeBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.gold,
  },
});
