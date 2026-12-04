import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { getQuestionById } from '../../data/questions';
import { WaCard } from '../../components/WaCard';
import { BannerAdSlot } from '../../components/BannerAdSlot';
import { Colors, Fonts, Radii, Spacing } from '../../theme/tokens';

export default function ReviewScreen() {
  const { progress, triggerHaptic } = useApp();
  const wrongQuestions = progress.wrongIds
    .map((id) => getQuestionById(id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  const handleStartWeakness = () => {
    triggerHaptic('light');
    if (!progress.isPremium) {
      router.push('/paywall');
      return;
    }
    if (wrongQuestions.length === 0) return;
    router.push({ pathname: '/quiz', params: { mode: 'weakness' } });
  };

  const handleStartSkillTest = () => {
    triggerHaptic('light');
    if (!progress.isPremium) {
      router.push('/paywall');
      return;
    }
    router.push({ pathname: '/quiz', params: { mode: 'skill_test' } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.kicker}>弱点克服・レベル診断</Text>
          <Text style={styles.title}>復習・実力テスト</Text>
        </View>

        {/* Weakness Review Card */}
        <WaCard style={styles.card}>
          <View style={styles.cardTop}>
            <View style={[styles.iconBox, { backgroundColor: Colors.accentLight }]}>
              <Ionicons name="refresh-circle-outline" size={24} color={Colors.accent} />
            </View>
            <View style={styles.cardHeading}>
              <View style={styles.headingRow}>
                <Text style={styles.cardTitle}>苦手問題の集中復習</Text>
                {!progress.isPremium && (
                  <View style={styles.proPill}>
                    <Ionicons name="lock-closed" size={10} color={Colors.gold} />
                    <Text style={styles.proPillText}>完全版</Text>
                  </View>
                )}
              </View>
              <Text style={styles.cardSub}>
                未克服の苦手問題：
                <Text style={styles.highlightCount}>{wrongQuestions.length}問</Text>
              </Text>
            </View>
          </View>

          <Text style={styles.cardDesc}>
            過去に誤答した問題だけを自動でピックアップします。正解すると苦手リストから自動で解消されます。
          </Text>

          {wrongQuestions.length > 0 && (
            <View style={styles.previewList}>
              {wrongQuestions.slice(0, 3).map((q) => (
                <View key={q.id} style={styles.previewItem}>
                  <View style={styles.dot} />
                  <Text style={styles.previewText} numberOfLines={1}>
                    {q.prompt}
                  </Text>
                </View>
              ))}
              {wrongQuestions.length > 3 && (
                <Text style={styles.moreText}>ほか {wrongQuestions.length - 3}問</Text>
              )}
            </View>
          )}

          <Pressable
            onPress={handleStartWeakness}
            disabled={progress.isPremium && wrongQuestions.length === 0}
            style={({ pressed }) => [
              styles.primaryBtn,
              progress.isPremium && wrongQuestions.length === 0 && styles.disabledBtn,
              pressed && { opacity: 0.88 },
            ]}
          >
            <Ionicons
              name={progress.isPremium ? 'play' : 'lock-closed'}
              size={15}
              color={Colors.textInverse}
            />
            <Text style={styles.primaryBtnText}>
              {!progress.isPremium
                ? '完全版で苦手復習を解放する'
                : wrongQuestions.length > 0
                  ? `苦手 ${wrongQuestions.length}問 を復習する`
                  : '現在、苦手な問題はありません'}
            </Text>
          </Pressable>
        </WaCard>

        {/* Business Skill Test Card */}
        <WaCard style={styles.card}>
          <View style={styles.cardTop}>
            <View style={[styles.iconBox, { backgroundColor: Colors.surfaceTint }]}>
              <Ionicons name="ribbon-outline" size={24} color={Colors.primary} />
            </View>
            <View style={styles.cardHeading}>
              <View style={styles.headingRow}>
                <Text style={styles.cardTitle}>ビジネス敬語 実力テスト</Text>
                {!progress.isPremium && (
                  <View style={styles.proPill}>
                    <Ionicons name="lock-closed" size={10} color={Colors.gold} />
                    <Text style={styles.proPillText}>完全版</Text>
                  </View>
                )}
              </View>
              <Text style={styles.cardSub}>全6カテゴリ横断・20問（S〜Dランク判定）</Text>
            </View>
          </View>

          <Text style={styles.cardDesc}>
            基礎敬語から営業交渉・謝罪・役員対応までランダムに20問出題。現在の敬語運用レベルを5段階で評価します。
          </Text>

          <View style={styles.rankBox}>
            <View>
              <Text style={styles.rankLabel}>これまでの最高判定</Text>
              <Text style={styles.rankValue}>
                {progress.bestSkillTestRank
                  ? `ランク ${progress.bestSkillTestRank}（${progress.bestSkillTestScore}/20問）`
                  : '未受験'}
              </Text>
            </View>
            <View style={styles.rankScale}>
              {(['S', 'A', 'B', 'C', 'D'] as const).map((r) => (
                <View
                  key={r}
                  style={[
                    styles.rankChip,
                    progress.bestSkillTestRank === r && styles.rankChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.rankChipText,
                      progress.bestSkillTestRank === r && styles.rankChipTextActive,
                    ]}
                  >
                    {r}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <Pressable
            onPress={handleStartSkillTest}
            style={({ pressed }) => [
              styles.secondaryBtn,
              pressed && { opacity: 0.88 },
            ]}
          >
            <Ionicons
              name={progress.isPremium ? 'trophy-outline' : 'lock-closed'}
              size={16}
              color={Colors.textInverse}
            />
            <Text style={styles.primaryBtnText}>
              {progress.isPremium ? '実力テスト（20問）に挑戦する' : '完全版で実力テストを解放する'}
            </Text>
          </Pressable>
        </WaCard>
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
    gap: 2,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.accent,
    letterSpacing: 1.1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  card: {
    gap: Spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeading: {
    flex: 1,
    gap: 3,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  cardSub: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  highlightCount: {
    color: Colors.accent,
    fontWeight: '700',
  },
  proPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.goldLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  proPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.gold,
  },
  cardDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
    fontFamily: Fonts.sans,
  },
  previewList: {
    backgroundColor: Colors.background,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: 8,
  },
  previewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  previewText: {
    flex: 1,
    fontSize: 12,
    color: Colors.textPrimary,
  },
  moreText: {
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'right',
    fontWeight: '600',
  },
  rankBox: {
    backgroundColor: Colors.background,
    borderRadius: Radii.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  rankLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  rankValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
    marginTop: 2,
  },
  rankScale: {
    flexDirection: 'row',
    gap: 5,
  },
  rankChip: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankChipActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  rankChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  rankChipTextActive: {
    color: Colors.textInverse,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.accent,
    borderRadius: Radii.md,
    paddingVertical: 14,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingVertical: 14,
  },
  disabledBtn: {
    backgroundColor: Colors.borderStrong,
  },
  primaryBtnText: {
    color: Colors.textInverse,
    fontSize: 14,
    fontWeight: '700',
  },
});
