import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Fonts, Radii, Shadows, Spacing } from '../theme/tokens';
import { PRO_PLAN_CONFIG } from '../services/monetization';

interface InterstitialAdModalProps {
  visible: boolean;
  onClose: () => void;
}

export function InterstitialAdModal({ visible, onClose }: InterstitialAdModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.dialog, Shadows.elevated]}>
          <View style={styles.topBar}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>PR / インタースティシャル広告プレビュー</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={Colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.adBody}>
            <Ionicons name="megaphone-outline" size={38} color={Colors.primary} />
            <Text style={styles.adTitle}>無料版は2セットごとに広告が表示されます</Text>
            <Text style={styles.adDesc}>
              Phase 3 で Google AdMob の全画面広告に差し替わります。初回セットでは表示せず、学習テンポを損なわない頻度設計です。
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => {
                onClose();
                router.push('/paywall');
              }}
              style={({ pressed }) => [styles.proBtn, pressed && { opacity: 0.85 }]}
            >
              <Ionicons name="sparkles" size={16} color={Colors.textInverse} />
              <Text style={styles.proBtnText}>
                買い切り {PRO_PLAN_CONFIG.priceLabel} で広告を永久非表示
              </Text>
            </Pressable>

            <Pressable
              onPress={onClose}
              style={({ pressed }) => [styles.skipBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.skipBtnText}>結果を見る（広告を閉じる）</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 25, 38, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tag: {
    backgroundColor: Colors.surfaceSubtle,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  closeBtn: {
    padding: 4,
  },
  adBody: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  adTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'center',
    fontFamily: Fonts.serif,
    marginTop: Spacing.xs,
  },
  adDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: Fonts.sans,
  },
  actions: {
    gap: Spacing.sm,
  },
  proBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingVertical: 14,
  },
  proBtnText: {
    color: Colors.textInverse,
    fontSize: 14,
    fontWeight: '700',
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  skipBtnText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
});
