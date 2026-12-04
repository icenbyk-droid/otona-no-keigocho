import { Platform } from 'react-native';
import Constants from 'expo-constants';
import mobileAds, {
  AdEventType,
  InterstitialAd,
  TestIds,
} from 'react-native-google-mobile-ads';

const isExpoGo = Constants.appOwnership === 'expo';

function shouldUseTestAds(): boolean {
  return __DEV__ || process.env.EXPO_PUBLIC_MONETIZATION_MODE !== 'production';
}

export function getBannerAdUnitId(): string {
  if (shouldUseTestAds()) return TestIds.ADAPTIVE_BANNER;
  const prodId =
    Platform.OS === 'ios'
      ? process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_ID
      : process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID;
  return prodId && prodId.trim().length > 0 ? prodId.trim() : TestIds.ADAPTIVE_BANNER;
}

export function getInterstitialAdUnitId(): string {
  if (shouldUseTestAds()) return TestIds.INTERSTITIAL;
  const prodId =
    Platform.OS === 'ios'
      ? process.env.EXPO_PUBLIC_ADMOB_IOS_INTERSTITIAL_ID
      : process.env.EXPO_PUBLIC_ADMOB_ANDROID_INTERSTITIAL_ID;
  return prodId && prodId.trim().length > 0 ? prodId.trim() : TestIds.INTERSTITIAL;
}

let initialized = false;
let interstitialInstance: InterstitialAd | null = null;
let interstitialLoaded = false;

export function isNativeAdsAvailable(): boolean {
  if (isExpoGo) return false;
  return Platform.OS === 'ios' || Platform.OS === 'android';
}

export async function initializeAds(): Promise<boolean> {
  if (!isNativeAdsAvailable() || initialized) return initialized;
  try {
    await mobileAds().initialize();
    initialized = true;
    preloadInterstitialAd();
    return true;
  } catch {
    return false;
  }
}

export function preloadInterstitialAd(): void {
  if (!isNativeAdsAvailable()) return;
  try {
    const unitId = getInterstitialAdUnitId();
    const ad = InterstitialAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly: false,
    });
    interstitialLoaded = false;

    ad.addAdEventListener(AdEventType.LOADED, () => {
      interstitialLoaded = true;
    });

    ad.addAdEventListener(AdEventType.CLOSED, () => {
      interstitialLoaded = false;
      preloadInterstitialAd();
    });

    ad.addAdEventListener(AdEventType.ERROR, () => {
      interstitialLoaded = false;
    });

    interstitialInstance = ad;
    ad.load();
  } catch {
    interstitialLoaded = false;
  }
}

export async function showInterstitialAd(): Promise<boolean> {
  if (!isNativeAdsAvailable() || !interstitialInstance || !interstitialLoaded) {
    return false;
  }
  try {
    await interstitialInstance.show();
    interstitialLoaded = false;
    return true;
  } catch {
    return false;
  }
}
