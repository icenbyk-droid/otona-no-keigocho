import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { CATEGORY_MAP } from '../data/categories';
import { useApp } from '../context/AppContext';
import {
  buildCategoryQuiz,
  buildDailyQuiz,
  buildSkillTestQuiz,
  buildWeaknessQuiz,
} from '../utils/quizEngine';
import { KeigoBadge } from '../components/KeigoBadge';
import { WaCard } from '../components/WaCard';
import { Colors, Fonts, Radii, Shadows, Spacing } from '../theme/tokens';
import {
  CategoryId,
  ChoiceId,
  Question,
  QuestionAnswerRecord,
  QuizMode,
} from '../types/quiz';

function difficultyLabel(level: 1 | 2 | 3): string {
  return '★'.repeat(level) + '☆'.repeat(3 - level);
}

export default function QuizScreen() {
  const params = useLocalSearchParams<{ mode?: string; categoryId?: string }>();
  const { progress, recordSession, triggerHaptic } = useApp();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const mode: QuizMode =
    params.mode === 'category' ||
    params.mode === 'weakness' ||
    params.mode === 'skill_test'
      ? params.mode
      : 'daily';

  const categoryId = params.categoryId as CategoryId | undefined;

  const sessionTitle = useMemo(() => {
    if (mode === 'category' && categoryId && CATEGORY_MAP[categoryId]) {
      return CATEGORY_MAP[categoryId].title;
    }
    if (mode === 'weakness') return '苦手問題の集中復習';
    if (mode === 'skill_test') return 'ビジネス敬語 実力テスト';
    return '今日の5問';
  }, [mode, categoryId]);

  // Freeze question set on mount so progress updates mid-session don't reshuffle
  const [questions] = useState<Question[]>(() => {
    if (mode === 'category' && categoryId) {
      return buildCategoryQuiz(categoryId, progress, 5);
    }
    if (mode === 'weakness') {
      return buildWeaknessQuiz(progress, 10);
    }
    if (mode === 'skill_test') {
      return buildSkillTestQuiz(20);
    }
    return buildDailyQuiz(progress, 5);
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<ChoiceId | null>(null);
  const [records, setRecords] = useState<QuestionAnswerRecord[]>([]);

  const currentQuestion = questions[currentIndex];

  if (!currentQuestion) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyWrap}>
          <Ionicons name="checkmark-circle-outline" size={48} color={Colors.correct} />
          <Text style={styles.emptyTitle}>出題できる問題がありません</Text>
          <Pressable onPress={() => router.back()} style={styles.nextBtn}>
            <Text style={styles.nextBtnText}>戻る</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const isAnswered = selectedId !== null;
  const selectedChoice = currentQuestion.choices.find((c) => c.id === selectedId);
  const isCorrect = Boolean(selectedChoice?.isCorrect);
  const isLast = currentIndex === questions.length - 1;
  const progressRatio = (currentIndex + (isAnswered ? 1 : 0)) / questions.length;

  const handleSelectChoice = (choiceId: ChoiceId) => {
    if (isAnswered) return;
    setSelectedId(choiceId);
    const chosen = currentQuestion.choices.find((c) => c.id === choiceId);
    const correct = Boolean(chosen?.isCorrect);
    triggerHaptic(correct ? 'success' : 'error');
    setRecords((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        selectedChoiceId: choiceId,
        isCorrect: correct,
      },
    ]);
  };

  const handleNext = () => {
    triggerHaptic('light');
    if (isLast) {
      recordSession({
        mode,
        categoryId,
        title: sessionTitle,
        records,
        completedAt: new Date().toISOString(),
      });
      router.replace('/result');
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedId(null);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const categoryMeta = CATEGORY_MAP[currentQuestion.categoryId];

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <Stack.Screen options={{ title: sessionTitle }} />

      {/* Top Progress Bar */}
      <View style={styles.progressHeader}>
        <View style={styles.progressMeta}>
          <Text style={styles.counter}>
            第 <Text style={styles.counterStrong}>{currentIndex + 1}</Text> 問 / {questions.length}問
          </Text>
          <View style={styles.metaRight}>
            <Text style={styles.categoryChip}>{categoryMeta.accentLabel}</Text>
            <Text style={styles.difficultyText}>
              難易度 {difficultyLabel(currentQuestion.difficulty)}
            </Text>
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.round(progressRatio * 100)}%` }]} />
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Question Card */}
        <WaCard style={[styles.questionCard, isAnswered && styles.questionCardCompact]}>
          <View style={styles.situationBox}>
            <Ionicons name="briefcase-outline" size={14} color={Colors.primaryMuted} />
            <Text style={styles.situationText}>{currentQuestion.situation}</Text>
          </View>
          <Text style={[styles.promptText, isAnswered && styles.promptTextCompact]}>
            {currentQuestion.prompt}
          </Text>
        </WaCard>

        {/* Verdict Banner (after answering) */}
        {isAnswered && (
          <View
            style={[
              styles.verdictBanner,
              isCorrect ? styles.verdictCorrect : styles.verdictWrong,
            ]}
          >
            <View style={styles.verdictHeader}>
              <View style={styles.verdictLeft}>
                <Ionicons
                  name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                  size={22}
                  color={isCorrect ? Colors.correct : Colors.wrong}
                />
                <Text
                  style={[
                    styles.verdictTitle,
                    { color: isCorrect ? Colors.correct : Colors.wrong },
                  ]}
                >
                  {isCorrect ? '正解です！' : '惜しい！ここがポイント'}
                </Text>
              </View>
              <KeigoBadge
                tag={currentQuestion.keigoTag}
                label={currentQuestion.keigoDirection}
              />
            </View>
            <View style={styles.takeawayBox}>
              <Text style={styles.takeawayLabel}>覚えておく要点</Text>
              <Text style={styles.takeawayText}>{currentQuestion.takeaway}</Text>
            </View>
          </View>
        )}

        {/* 4 Choices with Inline All-4-Option Explanations */}
        <View style={styles.choicesList}>
          {currentQuestion.choices.map((choice) => {
            const isSelected = selectedId === choice.id;
            const showAsCorrect = isAnswered && choice.isCorrect;
            const showAsWrong = isAnswered && isSelected && !choice.isCorrect;

            return (
              <Pressable
                key={choice.id}
                disabled={isAnswered}
                onPress={() => handleSelectChoice(choice.id)}
                style={({ pressed }) => [
                  styles.choiceCard,
                  Shadows.card,
                  showAsCorrect && styles.choiceCorrect,
                  showAsWrong && styles.choiceWrong,
                  isAnswered && !showAsCorrect && !showAsWrong && styles.choiceNeutralAnswered,
                  !isAnswered && pressed && styles.choicePressed,
                ]}
              >
                <View style={styles.choiceTopRow}>
                  <View
                    style={[
                      styles.choiceBadge,
                      showAsCorrect && styles.choiceBadgeCorrect,
                      showAsWrong && styles.choiceBadgeWrong,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceBadgeText,
                        (showAsCorrect || showAsWrong) && styles.choiceBadgeTextInverse,
                      ]}
                    >
                      {choice.id}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.choiceText,
                      showAsCorrect && styles.choiceTextCorrect,
                      showAsWrong && styles.choiceTextWrong,
                    ]}
                  >
                    {choice.text}
                  </Text>

                  {isAnswered && (
                    <Ionicons
                      name={choice.isCorrect ? 'checkmark-circle' : 'close-circle-outline'}
                      size={20}
                      color={
                        choice.isCorrect
                          ? Colors.correct
                          : showAsWrong
                            ? Colors.wrong
                            : Colors.textMuted
                      }
                    />
                  )}
                </View>

                {isAnswered && (
                  <View
                    style={[
                      styles.reasonBox,
                      choice.isCorrect ? styles.reasonCorrect : styles.reasonWrong,
                    ]}
                  >
                    <Text
                      style={[
                        styles.reasonMark,
                        { color: choice.isCorrect ? Colors.correct : Colors.wrong },
                      ]}
                    >
                      {choice.isCorrect ? '○' : '×'}
                    </Text>
                    <Text style={styles.reasonText}>{choice.reason}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Bottom Action Bar (appears after answering) */}
      {isAnswered && (
        <View style={styles.bottomBar}>
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [styles.nextBtn, pressed && { opacity: 0.9 }]}
          >
            <Text style={styles.nextBtnText}>
              {isLast ? '結果を見る' : '次の問題へ'}
            </Text>
            <Ionicons
              name={isLast ? 'flag-outline' : 'arrow-forward'}
              size={18}
              color={Colors.textInverse}
            />
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  progressHeader: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.sm + 2,
    gap: Spacing.xs + 2,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  progressMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  counter: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  counterStrong: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  metaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  categoryChip: {
    backgroundColor: Colors.surfaceTint,
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  difficultyText: {
    fontSize: 11,
    color: Colors.gold,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radii.pill,
    overflow: 'hidden',
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radii.pill,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
    gap: Spacing.sm + 4,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  questionCard: {
    padding: Spacing.md,
    gap: Spacing.sm + 2,
  },
  questionCardCompact: {
    paddingVertical: Spacing.sm + 4,
    gap: Spacing.sm,
  },
  situationBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.background,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.sm,
  },
  situationText: {
    flex: 1,
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 18,
    fontFamily: Fonts.sans,
  },
  promptText: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
    lineHeight: 25,
    fontFamily: Fonts.serif,
  },
  promptTextCompact: {
    fontSize: 15.5,
    lineHeight: 23,
  },
  verdictBanner: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.sm + 4,
    gap: Spacing.sm,
  },
  verdictCorrect: {
    backgroundColor: Colors.correctLight,
    borderColor: '#BCDCC9',
  },
  verdictWrong: {
    backgroundColor: Colors.wrongLight,
    borderColor: '#ECC4BC',
  },
  verdictHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  verdictLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verdictTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.serif,
  },
  takeawayBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: Radii.md,
    padding: Spacing.md - 2,
    gap: 3,
  },
  takeawayLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  takeawayText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  choicesList: {
    gap: Spacing.sm + 2,
  },
  choiceCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  choicePressed: {
    backgroundColor: Colors.surfaceTint,
    borderColor: Colors.primaryLight,
  },
  choiceCorrect: {
    borderColor: Colors.correct,
    backgroundColor: '#F7FBF9',
  },
  choiceWrong: {
    borderColor: Colors.wrong,
    backgroundColor: '#FDF7F6',
  },
  choiceNeutralAnswered: {
    borderColor: Colors.border,
    opacity: 0.94,
  },
  choiceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md - 2,
  },
  choiceBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceBadgeCorrect: {
    backgroundColor: Colors.correct,
  },
  choiceBadgeWrong: {
    backgroundColor: Colors.wrong,
  },
  choiceBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  choiceBadgeTextInverse: {
    color: Colors.textInverse,
  },
  choiceText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
    fontWeight: '600',
    fontFamily: Fonts.sans,
  },
  choiceTextCorrect: {
    color: Colors.correct,
    fontWeight: '700',
  },
  choiceTextWrong: {
    color: Colors.wrong,
  },
  reasonBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.sm,
  },
  reasonCorrect: {
    backgroundColor: Colors.correctLight,
  },
  reasonWrong: {
    backgroundColor: Colors.background,
  },
  reasonMark: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 1,
  },
  reasonText: {
    flex: 1,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  bottomBar: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 4,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingVertical: 14,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  nextBtnText: {
    color: Colors.textInverse,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
});
