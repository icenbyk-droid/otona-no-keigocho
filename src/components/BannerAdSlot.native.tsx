import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { Colors, Fonts, Radii, Spacing } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { getBannerAdUnitId, isNativeAdsAvailable } from '../services/ads.native';

export function BannerAdSlot() {
  const { progress } = useApp();
  const [adFailed, setAdFailed] = useState(false);

  if (progress.isPremium) {
    return null;
  }

  const canRenderNativeAd = isNativeAdsAvailable() && !adFailed;

  return (
    <View style={styles.wrapper}>
      {canRenderNativeAd ? (
        <View style={styles.nativeContainer}>
          <BannerAd
            unitId={getBannerAdUnitId()}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            onAdFailedToLoad={() => setAdFailed(true)}
          />
          <Pressable
            onPress={() => router.push('/paywall')}
            style={({ pressed }) => [styles.nativeRemoveLink, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="sparkles" size={11} color={Colors.gold} />
            <Text style={styles.removeBtnText}>買い切りで広告を非表示にする</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.adBox}>
          <View style={styles.left}>
            <View style={styles.adBadge}>
              <Text style={styles.adBadgeText}>AD</Text>
            </View>
            <Text style={styles.adCopy} numberOfLines={1}>
              AdMob バナー広告枠（開発ビルドで実広告表示）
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
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Colors.surfaceSubtle,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  nativeContainer: {
    alignItems: 'center',
    gap: 4,
  },
  nativeRemoveLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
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
