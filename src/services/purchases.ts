import { PRO_PLAN_CONFIG, PurchaseResult } from './monetization';

/**
 * Web プラットフォーム用 課金フォールバック実装
 * （ネイティブ iOS / Android では自動的に purchases.native.ts が読み込まれます）
 */

export interface ProOfferingInfo {
  priceLabel: string;
  isLiveStore: boolean;
}

export function isNativePurchasesAvailable(): boolean {
  return false;
}

export async function initializePurchases(): Promise<boolean> {
  return false;
}

export async function fetchProOffering(): Promise<ProOfferingInfo> {
  return {
    priceLabel: PRO_PLAN_CONFIG.priceLabel,
    isLiveStore: false,
  };
}

export async function checkProEntitlement(): Promise<boolean | null> {
  return null;
}

export async function executePurchaseProLifetime(): Promise<PurchaseResult> {
  await new Promise((resolve) => setTimeout(resolve, 450));
  return {
    success: true,
    isPremium: true,
    message: '完全版が解放されました。すべての機能と全200問をご利用いただけます。',
  };
}

export async function executeRestoreProPurchases(
  currentlyPremium: boolean
): Promise<PurchaseResult> {
  await new Promise((resolve) => setTimeout(resolve, 350));
  if (currentlyPremium) {
    return {
      success: true,
      isPremium: true,
      message: '購入履歴を確認し、完全版を復元しました。',
    };
  }
  return {
    success: false,
    isPremium: false,
    message: '復元可能な購入履歴が見つかりませんでした。（Web検証中は設定画面からも切替可能です）',
  };
}
