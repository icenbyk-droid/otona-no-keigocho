import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useApp } from '../context/AppContext';
import { getQuestionById } from '../data/questions';
import { calculateSkillRank } from '../utils/quizEngine';
import { WaCard } from '../components/WaCard';
import { KeigoBadge } from '../components/KeigoBadge';
import { BannerAdSlot } from '../components/BannerAdSlot';
import { InterstitialAdModal } from '../components/InterstitialAdModal';
import { Colors, Fonts, Radii, Spacing } from '../theme/tokens';

export default function ResultScreen() {
  const {
    progress,
    lastResult,
    pendingInterstitial,
    dismissInterstitial,
    triggerHaptic,
  } = useApp();

  if (!lastResult) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.fallback}>
          <Text style={styles.fallbackText}>学習結果がありません。</Text>
          <Pressable onPress={() => router.replace('/')} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>ホームへ戻る</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const total = lastResult.records.length;
  const correctCount = lastResult.records.filter((r) => r.isCorrect).length;
  const scoreRate = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const isSkillTest = lastResult.mode === 'skill_test';
  const rankInfo = isSkillTest ? calculateSkillRank(correctCount, total) : null;

  const handlePlayAgain = () => {
    triggerHaptic('light');
    if (lastResult.mode === 'category' && lastResult.categoryId) {
      router.replace({
        pathname: '/quiz',
        params: { mode: 'category', categoryId: lastResult.categoryId },
      });
      return;
    }
    router.replace({ pathname: '/quiz', params: { mode: lastResult.mode } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <InterstitialAdModal
        visible={pendingInterstitial}
        onClose={dismissInterstitial}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Score Summary Card */}
        <WaCard elevated style={styles.scoreCard}>
          <Text style={styles.sessionLabel}>{lastResult.title}</Text>

          {rankInfo ? (
            <View style={styles.rankHero}>
              <View style={styles.rankMedal}>
                <Text style={styles.rankMedalSub}>判定ランク</Text>
                <Text style={styles.rankMedalChar}>{rankInfo.rank}</Text>
              </View>
              <Text style={styles.rankTitle}>{rankInfo.label}</Text>
              <Text style={styles.rankComment}>{rankInfo.comment}</Text>
            </View>
          ) : (
            <View style={styles.scoreHero}>
              <Text style={styles.scoreNumber}>
                {correctCount}
                <Text style={styles.scoreDenom}> / {total} 問正解</Text>
              </Text>
              <View style={styles.ratePill}>
                <Text style={styles.ratePillText}>正答率 {scoreRate}%</Text>
              </View>
              <Text style={styles.encourageText}>
                {scoreRate === 100
                  ? '全問正解！洗練されたビジネス敬語が身についています。'
                  : scoreRate >= 60
                    ? '良い調子です。間違えた表現の「NG理由」だけ見直しておきましょう。'
                    : '伸びしろ十分です！誤答した問題は苦手リストに自動保存されました。'}
              </Text>
            </View>
          )}

          <View style={styles.ctaRow}>
            <Pressable
              onPress={handlePlayAgain}
              style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
            >
              <Ionicons name="refresh" size={16} color={Colors.textInverse} />
              <Text style={styles.primaryBtnText}>もう一度解く</Text>
            </Pressable>
            <Pressable
              onPress={() => router.replace('/')}
              style={({ pressed }) => [styles.outlineBtn, pressed && { opacity: 0.75 }]}
            >
              <Text style={styles.outlineBtnText}>ホームへ戻る</Text>
            </Pressable>
          </View>
        </WaCard>

        {/* Upgrade Banner (for Free users) */}
        {!progress.isPremium && (
          <Pressable
            onPress={() => router.push('/paywall')}
            style={({ pressed }) => [styles.upsellCard, pressed && { opacity: 0.9 }]}
          >
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.upsellKicker}>買い切り ¥650・広告なし</Text>
              <Text style={styles.upsellTitle}>
                今の苦手問題を集中復習＆実践4カテゴリを解放
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.gold} />
          </Pressable>
        )}

        {/* Question Breakdown */}
        <Text style={styles.sectionTitle}>今回の振り返り</Text>
        <View style={styles.reviewList}>
          {lastResult.records.map((rec, idx) => {
            const q = getQuestionById(rec.questionId);
            if (!q) return null;
            const correctChoice = q.choices.find((c) => c.isCorrect);
            return (
              <WaCard key={`${rec.questionId}-${idx}`} style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <View style={styles.reviewIndexRow}>
                    <Ionicons
                      name={rec.isCorrect ? 'checkmark-circle' : 'close-circle'}
                      size={18}
                      color={rec.isCorrect ? Colors.correct : Colors.wrong}
                    />
                    <Text style={styles.reviewNum}>第{idx + 1}問</Text>
                  </View>
                  <KeigoBadge tag={q.keigoTag} label={q.keigoDirection} />
                </View>

                <Text style={styles.reviewPrompt}>{q.prompt}</Text>
                {correctChoice && (
                  <View style={styles.answerBox}>
                    <Text style={styles.answerLabel}>正解表現</Text>
                    <Text style={styles.answerText}>{correctChoice.text}</Text>
                  </View>
                )}
                <Text style={styles.takeaway}>{q.takeaway}</Text>
              </WaCard>
            );
          })}
        </View>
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
  scoreCard: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  sessionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 0.8,
  },
  scoreHero: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  scoreNumber: {
    fontSize: 40,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  scoreDenom: {
    fontSize: 18,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  ratePill: {
    backgroundColor: Colors.surfaceTint,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  ratePillText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  encourageText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 4,
  },
  rankHero: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rankMedal: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankMedalSub: {
    fontSize: 10,
    color: '#E7D8B5',
    fontWeight: '700',
  },
  rankMedalChar: {
    fontSize: 38,
    fontWeight: '700',
    color: Colors.textInverse,
    fontFamily: Fonts.serif,
    lineHeight: 42,
  },
  rankTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
    textAlign: 'center',
  },
  rankComment: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    width: '100%',
    marginTop: Spacing.xs,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingVertical: 13,
  },
  primaryBtnText: {
    color: Colors.textInverse,
    fontSize: 14,
    fontWeight: '700',
  },
  outlineBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    paddingVertical: 13,
  },
  outlineBtnText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  upsellCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.goldLight,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: '#E5D3A7',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  upsellKicker: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.gold,
  },
  upsellTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  reviewList: {
    gap: Spacing.md,
  },
  reviewCard: {
    gap: Spacing.sm,
  },
  reviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  reviewIndexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reviewNum: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  reviewPrompt: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    lineHeight: 21,
    fontFamily: Fonts.serif,
  },
  answerBox: {
    backgroundColor: Colors.correctLight,
    borderRadius: Radii.sm,
    padding: Spacing.sm + 2,
    gap: 2,
  },
  answerLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.correct,
  },
  answerText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 19,
  },
  takeaway: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  fallbackText: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
