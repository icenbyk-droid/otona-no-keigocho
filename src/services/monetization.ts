/**
 * 収益化（課金・広告）の共通設定とポリシー
 *
 * 実SDK呼び出しはプラットフォーム別モジュールに分離しています：
 * - 広告: `src/services/ads.native.ts` (Google AdMob) / `src/services/ads.ts` (Web)
 * - 課金: `src/services/purchases.native.ts` (RevenueCat) / `src/services/purchases.ts` (Web)
 */

export const PRO_PLAN_CONFIG = {
  productId: 'keigocho_pro_unlock_lifetime',
  displayName: '完全版アンロック（買い切り）',
  priceLabel: '¥650',
  billingNote: '一度のご購入でずっと使えます（月額課金なし）',
  benefits: [
    {
      title: 'すべての広告を永久非表示',
      description: '下部バナー・セット終了後の全画面広告を完全に消去し、学習に集中できます。',
    },
    {
      title: '実践ビジネス4カテゴリ（100問）を解放',
      description: 'メール・営業交渉・謝罪/お断り・管理職/冠婚葬祭の応用問題をすべて学習可能。',
    },
    {
      title: '苦手問題の集中復習モード',
      description: '過去に間違えた問題だけを自動抽出し、弱点を効率よく潰せます。',
    },
    {
      title: 'ビジネス敬語 実力テスト（S〜D判定）',
      description: '全200問から横断出題する20問模擬テストで、現在のビジネス敬語レベルを可視化します。',
    },
  ],
} as const;

export interface PurchaseResult {
  success: boolean;
  isPremium: boolean;
  message: string;
}

export function isProductionMonetizationMode(): boolean {
  return !__DEV__ && process.env.EXPO_PUBLIC_MONETIZATION_MODE === 'production';
}

/**
 * 2セット完了ごとに全画面広告を表示（初回1セット目は離脱防止のためスキップ）
 */
export function shouldShowInterstitialAd(
  nextCompletedSets: number,
  isPremium: boolean
): boolean {
  if (isPremium) return false;
  return nextCompletedSets > 0 && nextCompletedSets % 2 === 0;
}
