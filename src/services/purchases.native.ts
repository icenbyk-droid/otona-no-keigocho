import { Platform } from 'react-native';
import Constants from 'expo-constants';
import Purchases, {
  CustomerInfo,
  LOG_LEVEL,
  PurchasesPackage,
} from 'react-native-purchases';
import { PRO_PLAN_CONFIG, PurchaseResult } from './monetization';

export interface ProOfferingInfo {
  priceLabel: string;
  isLiveStore: boolean;
}

const isExpoGo = Constants.appOwnership === 'expo';
const ENTITLEMENT_ID =
  process.env.EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID?.trim() || 'pro';

function getRevenueCatApiKey(): string | null {
  const raw =
    Platform.OS === 'ios'
      ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY
      : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;
  return raw && raw.trim().length > 0 ? raw.trim() : null;
}

let configured = false;
let cachedPackage: PurchasesPackage | null = null;

function hasProEntitlement(info: CustomerInfo): boolean {
  return Boolean(info.entitlements.active[ENTITLEMENT_ID]);
}

export function isNativePurchasesAvailable(): boolean {
  if (isExpoGo) return false;
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return false;
  return Boolean(getRevenueCatApiKey());
}

export async function initializePurchases(): Promise<boolean> {
  if (configured) return true;
  if (!isNativePurchasesAvailable()) return false;
  const apiKey = getRevenueCatApiKey();
  if (!apiKey) return false;

  try {
    if (__DEV__) {
      await Purchases.setLogLevel(LOG_LEVEL.WARN);
    }
    Purchases.configure({ apiKey });
    configured = true;
    return true;
  } catch {
    return false;
  }
}

export async function fetchProOffering(): Promise<ProOfferingInfo> {
  if (!configured && !(await initializePurchases())) {
    return {
      priceLabel: PRO_PLAN_CONFIG.priceLabel,
      isLiveStore: false,
    };
  }

  try {
    const offerings = await Purchases.getOfferings();
    const current = offerings.current;
    const pkg =
      current?.lifetime ??
      current?.availablePackages.find(
        (p) => p.product.identifier === PRO_PLAN_CONFIG.productId
      ) ??
      current?.availablePackages[0] ??
      null;

    if (pkg) {
      cachedPackage = pkg;
      return {
        priceLabel: pkg.product.priceString || PRO_PLAN_CONFIG.priceLabel,
        isLiveStore: true,
      };
    }
  } catch {
    // Fall back to default price label if offline or offerings not ready
  }

  return {
    priceLabel: PRO_PLAN_CONFIG.priceLabel,
    isLiveStore: false,
  };
}

export async function checkProEntitlement(): Promise<boolean | null> {
  if (!configured && !(await initializePurchases())) {
    return null;
  }
  try {
    const info = await Purchases.getCustomerInfo();
    return hasProEntitlement(info);
  } catch {
    return null;
  }
}

export async function executePurchaseProLifetime(): Promise<PurchaseResult> {
  // If RevenueCat API key is not configured yet (e.g. Expo Go / early local testing),
  // gracefully use mock unlock in non-production builds.
  if (!isNativePurchasesAvailable()) {
    if (process.env.EXPO_PUBLIC_MONETIZATION_MODE === 'production') {
      return {
        success: false,
        isPremium: false,
        message: 'ストア課金の初期化が完了していません。しばらくしてから再度お試しください。',
      };
    }
    await new Promise((resolve) => setTimeout(resolve, 450));
    return {
      success: true,
      isPremium: true,
      message: '完全版が解放されました（ローカル検証モード）。',
    };
  }

  try {
    if (!configured) {
      await initializePurchases();
    }
    if (!cachedPackage) {
      await fetchProOffering();
    }
    if (!cachedPackage) {
      return {
        success: false,
        isPremium: false,
        message: 'ストアの商品情報を取得できませんでした。通信環境をご確認のうえ再度お試しください。',
      };
    }

    const { customerInfo } = await Purchases.purchasePackage(cachedPackage);
    const unlocked = hasProEntitlement(customerInfo);
    return {
      success: unlocked,
      isPremium: unlocked,
      message: unlocked
        ? 'ご購入ありがとうございます！完全版が解放されました。'
        : '購入処理は完了しましたが、権限の反映に少し時間がかかっています。しばらくして「購入を復元」をお試しください。',
    };
  } catch (err: unknown) {
    const maybeErr = err as { userCancelled?: boolean; message?: string };
    if (maybeErr?.userCancelled) {
      return {
        success: false,
        isPremium: false,
        message: '購入をキャンセルしました。',
      };
    }
    return {
      success: false,
      isPremium: false,
      message: '購入処理中にエラーが発生しました。通信環境をご確認のうえ再度お試しください。',
    };
  }
}

export async function executeRestoreProPurchases(
  currentlyPremium: boolean
): Promise<PurchaseResult> {
  if (!isNativePurchasesAvailable()) {
    if (currentlyPremium) {
      return {
        success: true,
        isPremium: true,
        message: '完全版の購入状態を復元しました。',
      };
    }
    return {
      success: false,
      isPremium: false,
      message: '復元可能な購入履歴が見つかりませんでした。',
    };
  }

  try {
    if (!configured) {
      await initializePurchases();
    }
    const customerInfo = await Purchases.restorePurchases();
    const unlocked = hasProEntitlement(customerInfo);
    return {
      success: unlocked,
      isPremium: unlocked,
      message: unlocked
        ? '購入履歴を確認し、完全版を復元しました。'
        : 'このアカウントに紐づく購入履歴が見つかりませんでした。',
    };
  } catch {
    return {
      success: false,
      isPremium: false,
      message: '購入の復元中にエラーが発生しました。通信環境をご確認のうえ再度お試しください。',
    };
  }
}
