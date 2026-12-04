import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProgress } from '../types/quiz';

const STORAGE_KEY = '@keigocho/user_progress_v1';

export const DEFAULT_USER_PROGRESS: UserProgress = {
  answeredIds: [],
  correctIds: [],
  wrongIds: [],
  totalAnswered: 0,
  totalCorrect: 0,
  completedSets: 0,
  streakDays: 0,
  lastStudiedDate: null,
  bestSkillTestScore: null,
  bestSkillTestRank: null,
  isPremium: false,
  settings: {
    hapticsEnabled: true,
    reminderEnabled: false,
  },
};

export async function loadUserProgress(): Promise<UserProgress> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_USER_PROGRESS,
      ...parsed,
      settings: {
        ...DEFAULT_USER_PROGRESS.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return DEFAULT_USER_PROGRESS;
  }
}

export async function saveUserProgress(progress: UserProgress): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore persistence failures gracefully in MVP
  }
}

export async function clearUserProgress(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function getLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeNextStreak(
  currentStreak: number,
  lastStudiedDate: string | null,
  today: string = getLocalDateString()
): number {
  if (!lastStudiedDate) return 1;
  if (lastStudiedDate === today) return Math.max(1, currentStreak);

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getLocalDateString(yesterdayDate);

  if (lastStudiedDate === yesterday) {
    return currentStreak + 1;
  }
  return 1;
}
