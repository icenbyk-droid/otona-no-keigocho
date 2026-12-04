/**
 * Web プラットフォーム用 AdMob フォールバック実装
 * （ネイティブ iOS / Android では自動的に ads.native.ts が読み込まれます）
 */

export function isNativeAdsAvailable(): boolean {
  return false;
}

export async function initializeAds(): Promise<boolean> {
  return false;
}

export function preloadInterstitialAd(): void {
  // No-op on web; InterstitialAdModal preview handles UX validation
}

/**
 * 実SDKの全画面広告を表示できた場合は true、未対応環境（Web/Expo Go）は false を返す
 */
export async function showInterstitialAd(): Promise<boolean> {
  return false;
}
