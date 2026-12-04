import { Platform, ViewStyle } from 'react-native';

export const Colors = {
  // Base Wa-modern surfaces
  background: '#F7F5F0',      // 生成り (Kinari off-white)
  surface: '#FFFFFF',         // 白 (Clean card surface)
  surfaceSubtle: '#F0ECE3',   // 淡い生成り (Subtle panel)
  surfaceTint: '#EDF0F5',     // 淡い紺 (Primary tint)

  // Brand & accents
  primary: '#1B2A4A',         // 勝色・濃紺 (Trust, intellect)
  primaryLight: '#2E436E',
  primaryMuted: '#5A6B8C',
  accent: '#B83B2A',          // 朱色 (Japanese vermilion accent)
  accentLight: '#FBECE9',
  gold: '#A67C2E',            // 落ち着いた金茶 (Pro / S-Rank accent)
  goldLight: '#FAF3E3',

  // Semantic colors
  correct: '#2D6A4F',         // 深緑 (Correct answer)
  correctLight: '#E8F3ED',
  wrong: '#B83B2A',           // 朱 (Wrong answer)
  wrongLight: '#FCECE9',

  // Keigo tag colors
  sonkeigoBg: '#E9EFF8',
  sonkeigoText: '#1B3B6F',
  kenjougoBg: '#F6ECF3',
  kenjougoText: '#6E2B53',
  teichougoBg: '#EAF4F0',
  teichougoText: '#1F5C48',
  cushionBg: '#FAF2E4',
  cushionText: '#7D5416',
  businessBg: '#EFECE6',
  businessText: '#443E35',

  // Text & borders
  textPrimary: '#1A1C20',
  textSecondary: '#4E5563',
  textMuted: '#7C828E',
  textInverse: '#FFFFFF',
  border: '#E5E0D5',
  borderStrong: '#D3CCB9',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  xxl: 36,
} as const;

export const Radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const Fonts = {
  serif: Platform.select({
    ios: 'Hiragino Mincho ProN',
    android: 'serif',
    web: '"Noto Serif JP", "Yu Mincho", "Hiragino Mincho ProN", Georgia, serif',
    default: 'serif',
  }),
  sans: Platform.select({
    ios: 'Hiragino Sans',
    android: 'sans-serif',
    web: '"Noto Sans JP", "Hiragino Sans", "Yu Gothic", system-ui, sans-serif',
    default: 'sans-serif',
  }),
} as const;

export const Shadows: Record<'card' | 'elevated', ViewStyle> = {
  card: Platform.select({
    ios: {
      shadowColor: '#1B2A4A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
    },
    android: {
      elevation: 2,
    },
    web: {
      boxShadow: '0 2px 10px rgba(27, 42, 74, 0.06)',
    } as ViewStyle,
    default: {},
  }) ?? {},
  elevated: Platform.select({
    ios: {
      shadowColor: '#1B2A4A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
    },
    android: {
      elevation: 5,
    },
    web: {
      boxShadow: '0 6px 20px rgba(27, 42, 74, 0.12)',
    } as ViewStyle,
    default: {},
  }) ?? {},
};
