import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { CATEGORIES } from '../../data/categories';
import { QUESTIONS } from '../../data/questions';
import { useApp } from '../../context/AppContext';
import { getCategoryProgress } from '../../utils/quizEngine';
import { CategoryCard } from '../../components/CategoryCard';
import { BannerAdSlot } from '../../components/BannerAdSlot';
import { Colors, Fonts, Radii, Shadows, Spacing } from '../../theme/tokens';

export default function HomeScreen() {
  const { progress, triggerHaptic } = useApp();

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const handleStartDaily = () => {
    triggerHaptic('light');
    router.push({ pathname: '/quiz', params: { mode: 'daily' } });
  };

  const handleSelectCategory = (categoryId: string, isPremium: boolean) => {
    triggerHaptic('light');
    if (isPremium && !progress.isPremium) {
      router.push('/paywall');
      return;
    }
    router.push({ pathname: '/quiz', params: { mode: 'category', categoryId } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>ビジネス日本語 4択トレーニング</Text>
            <Text style={styles.appTitle}>大人の敬語帳</Text>
          </View>
          <Pressable
            onPress={() => router.push('/paywall')}
            style={({ pressed }) => [
              styles.planBadge,
              progress.isPremium ? styles.planBadgePro : styles.planBadgeFree,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Ionicons
              name={progress.isPremium ? 'checkmark-circle' : 'sparkles'}
              size={13}
              color={progress.isPremium ? Colors.correct : Colors.gold}
            />
            <Text
              style={[
                styles.planBadgeText,
                progress.isPremium ? styles.planBadgeTextPro : styles.planBadgeTextFree,
              ]}
            >
              {progress.isPremium ? '完全版' : '完全版を見る'}
            </Text>
          </Pressable>
        </View>

        {/* Stats Strip */}
        <View style={[styles.statsRow, Shadows.card]}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{progress.streakDays}</Text>
            <Text style={styles.statLabel}>連続学習日</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {progress.totalAnswered > 0 ? `${accuracy}%` : '—'}
            </Text>
            <Text style={styles.statLabel}>通算正答率</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {progress.correctIds.length}
              <Text style={styles.statSub}>/{QUESTIONS.length}</Text>
            </Text>
            <Text style={styles.statLabel}>習得問題</Text>
          </View>
        </View>

        {/* Hero CTA: Today's 5 Questions */}
        <Pressable
          onPress={handleStartDaily}
          style={({ pressed }) => [styles.heroCard, Shadows.elevated, pressed && styles.heroPressed]}
        >
          <View style={styles.heroTop}>
            <View style={styles.heroTag}>
              <Text style={styles.heroTagText}>所要時間 約2分</Text>
            </View>
            {progress.wrongIds.length > 0 && (
              <Text style={styles.heroNote}>苦手 {progress.wrongIds.length}問 を優先出題</Text>
            )}
          </View>
          <Text style={styles.heroTitle}>今日の5問に挑戦する</Text>
          <Text style={styles.heroDesc}>
            謙譲語・尊敬語の取り違えや二重敬語を、1問ごとの即解説でスッキリ定着。
          </Text>
          <View style={styles.heroButton}>
            <Text style={styles.heroButtonText}>トレーニングを始める</Text>
            <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
          </View>
        </Pressable>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>シーン別カテゴリ</Text>
          <Text style={styles.sectionHint}>無料2分野・実践4分野</Text>
        </View>

        <View style={styles.categoryList}>
          {CATEGORIES.map((category) => {
            const stats = getCategoryProgress(category.id, progress);
            const isLocked = category.isPremium && !progress.isPremium;
            return (
              <CategoryCard
                key={category.id}
                category={category}
                mastered={stats.mastered}
                totalAvailable={stats.totalAvailable}
                isLocked={isLocked}
                onPress={() => handleSelectCategory(category.id, category.isPremium)}
              />
            );
          })}
        </View>

        {/* Upgrade Promo Banner (Free users only) */}
        {!progress.isPremium && (
          <Pressable
            onPress={() => router.push('/paywall')}
            style={({ pressed }) => [styles.promoCard, pressed && { opacity: 0.9 }]}
          >
            <View style={styles.promoLeft}>
              <Text style={styles.promoKicker}>一度の買い切り・月額なし</Text>
              <Text style={styles.promoTitle}>
                メール・営業・謝罪・難関敬語まで全解放
              </Text>
              <Text style={styles.promoSub}>広告完全非表示＋苦手復習＋実力テスト付</Text>
            </View>
            <View style={styles.promoPriceBox}>
              <Text style={styles.promoPrice}>¥650</Text>
              <Text style={styles.promoPriceLabel}>詳細へ</Text>
            </View>
          </Pressable>
        )}
      </ScrollView>

      <BannerAdSlot />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.accent,
    letterSpacing: 1.1,
    fontFamily: Fonts.sans,
    marginBottom: 2,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
    letterSpacing: 0.6,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  planBadgeFree: {
    backgroundColor: Colors.goldLight,
    borderColor: '#E8D5A8',
  },
  planBadgePro: {
    backgroundColor: Colors.correctLight,
    borderColor: '#C5E1D2',
  },
  planBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  planBadgeTextFree: {
    color: Colors.gold,
  },
  planBadgeTextPro: {
    color: Colors.correct,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  statValue: {
    fontSize: 21,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  statSub: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },
  heroCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  heroPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  heroTagText: {
    color: '#F2E8D5',
    fontSize: 11,
    fontWeight: '700',
  },
  heroNote: {
    color: '#E9C9B8',
    fontSize: 11,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: Colors.textInverse,
    fontFamily: Fonts.serif,
    marginTop: 4,
  },
  heroDesc: {
    fontSize: 13,
    color: '#D4DCE8',
    lineHeight: 20,
    fontFamily: Fonts.sans,
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: '#F7F5F0',
    borderRadius: Radii.md,
    paddingVertical: 13,
    marginTop: Spacing.sm,
  },
  heroButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.sans,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  sectionHint: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  categoryList: {
    gap: Spacing.md - 2,
  },
  promoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.goldLight,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: '#E6D4A7',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  promoLeft: {
    flex: 1,
    gap: 3,
  },
  promoKicker: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.gold,
    letterSpacing: 0.6,
  },
  promoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  promoSub: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  promoPriceBox: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  promoPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textInverse,
    fontFamily: Fonts.serif,
  },
  promoPriceLabel: {
    fontSize: 10,
    color: '#D8DFEC',
    fontWeight: '700',
  },
});
