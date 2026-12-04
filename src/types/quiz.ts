export type KeigoTag =
  | 'sonkeigo'   // 尊敬語（相手↑）
  | 'kenjougo'   // 謙譲語（自分↓）
  | 'teichougo'  // 丁重語
  | 'cushion'    // クッション言葉・婉曲表現
  | 'business';  // ビジネス慣用・マナー

export type ChoiceId = 'A' | 'B' | 'C' | 'D';

export interface Choice {
  id: ChoiceId;
  text: string;
  isCorrect: boolean;
  reason: string;
}

export interface Question {
  id: string;
  categoryId: CategoryId;
  isPremium: boolean;
  difficulty: 1 | 2 | 3;
  situation: string;
  prompt: string;
  keigoTag: KeigoTag;
  keigoDirection: string;
  choices: [Choice, Choice, Choice, Choice];
  takeaway: string;
}

export type CategoryId =
  | 'basics'
  | 'office_phone'
  | 'email_chat'
  | 'sales_negotiation'
  | 'apology_refusal'
  | 'executive_ceremony';

export interface Category {
  id: CategoryId;
  title: string;
  subtitle: string;
  isPremium: boolean;
  plannedTotal: number; // v1リリース時の目標問題数（計200問）
  iconName: string;
  accentLabel: string;
}

export type QuizMode = 'category' | 'daily' | 'weakness' | 'skill_test';

export interface QuestionAnswerRecord {
  questionId: string;
  selectedChoiceId: ChoiceId;
  isCorrect: boolean;
}

export interface QuizSessionResult {
  mode: QuizMode;
  categoryId?: CategoryId;
  title: string;
  records: QuestionAnswerRecord[];
  completedAt: string;
}

export type SkillRank = 'S' | 'A' | 'B' | 'C' | 'D';

export interface AppSettings {
  hapticsEnabled: boolean;
  reminderEnabled: boolean;
}

export interface UserProgress {
  answeredIds: string[];
  correctIds: string[];
  wrongIds: string[]; // 間違えたまま未克服の問題ID
  totalAnswered: number;
  totalCorrect: number;
  completedSets: number;
  streakDays: number;
  lastStudiedDate: string | null; // YYYY-MM-DD
  bestSkillTestScore: number | null;
  bestSkillTestRank: SkillRank | null;
  isPremium: boolean;
  settings: AppSettings;
}
