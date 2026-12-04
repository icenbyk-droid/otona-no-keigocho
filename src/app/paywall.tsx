import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useApp } from '../context/AppContext';
import { PRO_PLAN_CONFIG } from '../services/monetization';
import { WaCard } from '../components/WaCard';
import { Colors, Fonts, Radii, Shadows, Spacing } from '../theme/tokens';

export default function PaywallScreen() {
  const { progress, proPriceLabel, isLiveStore, purchasePro, restorePro, triggerHaptic } = useApp();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handlePurchase = async () => {
    if (busy || progress.isPremium) return;
    triggerHaptic('light');
    setBusy(true);
    setFeedback(null);
    const res = await purchasePro();
    setBusy(false);
    setFeedback(res.message);
    if (res.success) {
      triggerHaptic('success');
    }
  };

  const handleRestore = async () => {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    const res = await restorePro();
    setBusy(false);
    setFeedback(res.message);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Header */}
        <View style={[styles.hero, Shadows.elevated]}>
          <View style={styles.heroPill}>
            <Ionicons name="sparkles" size={13} color="#F2D99B" />
            <Text style={styles.heroPillText}>買い切り・追加課金なし</Text>
          </View>
          <Text style={styles.heroTitle}>大人の敬語帳 完全版</Text>
          <Text style={styles.heroSubtitle}>
            ビジネス書籍1冊の半額以下で、メール・商談・謝罪・役員対応まで広告なしで一生学べます。
          </Text>
          <View style={styles.priceBox}>
            <Text style={styles.priceValue}>{proPriceLabel}</Text>
            <Text style={styles.priceNote}>税込・一度きりの買い切り</Text>
          </View>
        </View>

        {feedback && (
          <View style={styles.feedbackBox}>
            <Ionicons
              name={progress.isPremium ? 'checkmark-circle' : 'information-circle'}
              size={18}
              color={progress.isPremium ? Colors.correct : Colors.primary}
            />
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        )}

        {/* Benefits */}
        <WaCard style={styles.benefitsCard}>
          <Text style={styles.sectionTitle}>完全版で解放される4つの特典</Text>
          <View style={styles.benefitList}>
            {PRO_PLAN_CONFIG.benefits.map((b) => (
              <View key={b.title} style={styles.benefitRow}>
                <View style={styles.checkIcon}>
                  <Ionicons name="checkmark" size={14} color={Colors.textInverse} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.benefitTitle}>{b.title}</Text>
                  <Text style={styles.benefitDesc}>{b.description}</Text>
                </View>
              </View>
            ))}
          </View>
        </WaCard>

        {/* Comparison Table */}
        <WaCard style={styles.compareCard}>
          <Text style={styles.sectionTitle}>無料版との違い</Text>
          <View style={styles.tableHeader}>
            <Text style={[styles.colLabel, { flex: 1.5 }]}>機能</Text>
            <Text style={styles.colLabel}>無料版</Text>
            <Text style={[styles.colLabel, { color: Colors.primary }]}>完全版</Text>
          </View>
          {[
            ['基礎・社内/電話カテゴリ', '○', '○'],
            ['メール・営業・謝罪・難関', '—', '全解放'],
            ['広告表示', 'あり', '完全なし'],
            ['苦手問題の集中復習', '—', '○'],
            ['実力テスト（S〜D判定）', '—', '○'],
          ].map(([label, freeVal, proVal]) => (
            <View key={label} style={styles.tableRow}>
              <Text style={[styles.rowFeature, { flex: 1.5 }]}>{label}</Text>
              <Text style={styles.rowFree}>{freeVal}</Text>
              <Text style={styles.rowPro}>{proVal}</Text>
            </View>
          ))}
        </WaCard>

        {/* CTA Buttons */}
        {progress.isPremium ? (
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.doneBtn, pressed && { opacity: 0.9 }]}
          >
            <Ionicons name="checkmark-circle" size={18} color={Colors.textInverse} />
            <Text style={styles.ctaBtnText}>完全版は購入済みです（学習へ戻る）</Text>
          </Pressable>
        ) : (
          <View style={styles.ctaArea}>
            <Pressable
              onPress={handlePurchase}
              disabled={busy}
              style={({ pressed }) => [styles.ctaBtn, pressed && { opacity: 0.9 }]}
            >
              {busy ? (
                <ActivityIndicator color={Colors.textInverse} />
              ) : (
                <>
                  <Text style={styles.ctaBtnText}>
                    {proPriceLabel} で完全版を解放する
                  </Text>
                  <Text style={styles.ctaSub}>{PRO_PLAN_CONFIG.billingNote}</Text>
                </>
              )}
            </Pressable>

            <Pressable
              onPress={handleRestore}
              disabled={busy}
              style={({ pressed }) => [styles.restoreBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.restoreText}>以前に購入済みの方はこちら（購入を復元）</Text>
            </Pressable>
          </View>
        )}

        {!isLiveStore && (
          <Text style={styles.mvpNote}>
            ※現在はローカル検証モードのため、購入ボタンは模擬決済として動作します。RevenueCat APIキーを設定した開発・本番ビルドでは自動的に App Store / Google Play 課金へ接続されます。
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
    gap: Spacing.md + 2,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  heroPillText: {
    color: '#F2D99B',
    fontSize: 11,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textInverse,
    fontFamily: Fonts.serif,
    marginTop: 4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#D4DCE8',
    textAlign: 'center',
    lineHeight: 20,
  },
  priceBox: {
    marginTop: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm + 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(242, 217, 155, 0.35)',
  },
  priceValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#F9E8BE',
    fontFamily: Fonts.serif,
  },
  priceNote: {
    fontSize: 11,
    color: '#E5ECFA',
    fontWeight: '600',
  },
  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.correctLight,
    borderColor: '#BCDCC9',
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  feedbackText: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 19,
  },
  benefitsCard: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  benefitList: {
    gap: Spacing.md,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md - 2,
  },
  checkIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.correct,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  benefitTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  benefitDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  compareCard: {
    gap: Spacing.sm,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: 6,
    marginTop: 4,
  },
  colLabel: {
    flex: 0.7,
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceSubtle,
  },
  rowFeature: {
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  rowFree: {
    flex: 0.7,
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  rowPro: {
    flex: 0.7,
    fontSize: 12,
    color: Colors.correct,
    fontWeight: '700',
    textAlign: 'center',
  },
  ctaArea: {
    gap: Spacing.sm,
  },
  ctaBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radii.lg,
    paddingVertical: 16,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: 3,
  },
  doneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.correct,
    borderRadius: Radii.lg,
    paddingVertical: 16,
  },
  ctaBtnText: {
    color: Colors.textInverse,
    fontSize: 16,
    fontWeight: '700',
  },
  ctaSub: {
    color: '#FBE5E0',
    fontSize: 11,
    fontWeight: '600',
  },
  restoreBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  restoreText: {
    fontSize: 12,
    color: Colors.textSecondary,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  mvpNote: {
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 17,
  },
});
