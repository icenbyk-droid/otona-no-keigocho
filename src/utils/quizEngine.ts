import { QUESTIONS, getQuestionsByCategory } from '../data/questions';
import { CategoryId, Question, SkillRank, UserProgress } from '../types/quiz';

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 未回答・苦手問題を優先しつつ指定件数を抽出
 */
function pickPrioritized(
  pool: Question[],
  count: number,
  progress: UserProgress
): Question[] {
  const wrongSet = new Set(progress.wrongIds);
  const answeredSet = new Set(progress.answeredIds);

  const wrong = shuffle(pool.filter((q) => wrongSet.has(q.id)));
  const unseen = shuffle(
    pool.filter((q) => !answeredSet.has(q.id) && !wrongSet.has(q.id))
  );
  const mastered = shuffle(
    pool.filter((q) => answeredSet.has(q.id) && !wrongSet.has(q.id))
  );

  return [...unseen, ...wrong, ...mastered].slice(0, Math.min(count, pool.length));
}

export function buildCategoryQuiz(
  categoryId: CategoryId,
  progress: UserProgress,
  count = 5
): Question[] {
  const pool = getQuestionsByCategory(categoryId);
  return pickPrioritized(pool, count, progress);
}

export function buildDailyQuiz(progress: UserProgress, count = 5): Question[] {
  const pool = progress.isPremium
    ? QUESTIONS
    : QUESTIONS.filter((q) => !q.isPremium);
  return pickPrioritized(pool, count, progress);
}

export function buildWeaknessQuiz(progress: UserProgress, maxCount = 10): Question[] {
  const wrongSet = new Set(progress.wrongIds);
  const pool = QUESTIONS.filter((q) => wrongSet.has(q.id));
  return shuffle(pool).slice(0, maxCount);
}

export function buildSkillTestQuiz(count = 20): Question[] {
  return shuffle(QUESTIONS).slice(0, Math.min(count, QUESTIONS.length));
}

export function calculateSkillRank(correct: number, total: number): {
  rank: SkillRank;
  label: string;
  comment: string;
} {
  const rate = total > 0 ? correct / total : 0;
  if (rate >= 0.95) {
    return {
      rank: 'S',
      label: '役員対応レベル（達人）',
      comment: '細やかな敬語・クッション言葉まで盤石です。どんな商談・式典でも揺るがない品格があります。',
    };
  }
  if (rate >= 0.8) {
    return {
      rank: 'A',
      label: '管理職・プロフェッショナル級',
      comment: '実務の敬語運用は高水準です。わずかな難関語彙や婉曲表現を磨けば完璧です。',
    };
  }
  if (rate >= 0.65) {
    return {
      rank: 'B',
      label: '中堅ビジネス標準レベル',
      comment: '基本は押さえています。二重敬語や「自分↓／相手↑」の取り違えを復習すると一気に安定します。',
    };
  }
  if (rate >= 0.45) {
    return {
      rank: 'C',
      label: '伸びしろ十分（基礎固め期）',
      comment: '日常でよく使われる誤用表現に引っかかりやすい状態です。苦手復習で頻出パターンを固めましょう。',
    };
  }
  return {
    rank: 'D',
    label: '入門・リスタート推奨',
    comment: 'まずは「尊敬語・謙譲語の基本」から1日5問ずつ進めるだけで、1週間後には見違えます。',
  };
}

export function getCategoryProgress(
  categoryId: CategoryId,
  progress: UserProgress
): { mastered: number; totalAvailable: number } {
  const questions = getQuestionsByCategory(categoryId);
  const correctSet = new Set(progress.correctIds);
  const mastered = questions.filter((q) => correctSet.has(q.id)).length;
  return { mastered, totalAvailable: questions.length };
}
