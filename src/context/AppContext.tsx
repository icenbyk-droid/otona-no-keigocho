import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  clearUserProgress,
  computeNextStreak,
  DEFAULT_USER_PROGRESS,
  getLocalDateString,
  loadUserProgress,
  saveUserProgress,
} from '../services/storage';
import {
  isProductionMonetizationMode,
  PRO_PLAN_CONFIG,
  shouldShowInterstitialAd,
} from '../services/monetization';
import {
  initializeAds,
  isNativeAdsAvailable,
  showInterstitialAd,
} from '../services/ads';
import {
  checkProEntitlement,
  executePurchaseProLifetime,
  executeRestoreProPurchases,
  fetchProOffering,
  initializePurchases,
} from '../services/purchases';
import { calculateSkillRank } from '../utils/quizEngine';
import { AppSettings, QuizSessionResult, UserProgress } from '../types/quiz';

interface AppContextValue {
  progress: UserProgress;
  isLoading: boolean;
  lastResult: QuizSessionResult | null;
  pendingInterstitial: boolean;
  proPriceLabel: string;
  isLiveStore: boolean;
  isNativeAdsActive: boolean;
  dismissInterstitial: () => void;
  recordSession: (result: QuizSessionResult) => void;
  purchasePro: () => Promise<{ success: boolean; message: string }>;
  restorePro: () => Promise<{ success: boolean; message: string }>;
  togglePremiumForDev: () => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetAllProgress: () => Promise<void>;
  triggerHaptic: (type: 'light' | 'success' | 'error') => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_USER_PROGRESS);
  const [isLoading, setIsLoading] = useState(true);
  const [lastResult, setLastResult] = useState<QuizSessionResult | null>(null);
  const [pendingInterstitial, setPendingInterstitial] = useState(false);
  const [proPriceLabel, setProPriceLabel] = useState<string>(PRO_PLAN_CONFIG.priceLabel);
  const [isLiveStore, setIsLiveStore] = useState(false);
  const [isNativeAdsActive, setIsNativeAdsActive] = useState(false);

  const persist = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      void saveUserProgress(next);
      return next;
    });
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      const loaded = await loadUserProgress();
      if (!mounted) return;
      setProgress(loaded);
      setIsLoading(false);

      // Initialize RevenueCat & sync real store entitlement if configured
      const rcReady = await initializePurchases();
      if (rcReady && mounted) {
        const [offering, entitled] = await Promise.all([
          fetchProOffering(),
          checkProEntitlement(),
        ]);
        if (!mounted) return;
        setProPriceLabel(offering.priceLabel);
        setIsLiveStore(offering.isLiveStore);
        if (entitled !== null && entitled !== loaded.isPremium) {
          persist((prev) => ({ ...prev, isPremium: entitled }));
        }
      }

      // Initialize AdMob on native development/production builds for non-premium users
      if (isNativeAdsAvailable()) {
        const adsReady = await initializeAds();
        if (mounted) {
          setIsNativeAdsActive(adsReady);
        }
      }
    }

    void bootstrap();
    return () => {
      mounted = false;
    };
  }, [persist]);

  const recordSession = useCallback(
    (result: QuizSessionResult) => {
      setLastResult(result);
      let triggerAd = false;

      persist((prev) => {
        const answeredSet = new Set(prev.answeredIds);
        const correctSet = new Set(prev.correctIds);
        const wrongSet = new Set(prev.wrongIds);

        let sessionCorrect = 0;
        for (const rec of result.records) {
          answeredSet.add(rec.questionId);
          if (rec.isCorrect) {
            sessionCorrect += 1;
            correctSet.add(rec.questionId);
            wrongSet.delete(rec.questionId);
          } else {
            wrongSet.add(rec.questionId);
          }
        }

        const today = getLocalDateString();
        const nextStreak = computeNextStreak(prev.streakDays, prev.lastStudiedDate, today);
        const nextCompletedSets = prev.completedSets + 1;
        triggerAd = shouldShowInterstitialAd(nextCompletedSets, prev.isPremium);

        let bestSkillTestScore = prev.bestSkillTestScore;
        let bestSkillTestRank = prev.bestSkillTestRank;
        if (result.mode === 'skill_test') {
          const { rank } = calculateSkillRank(sessionCorrect, result.records.length);
          if (bestSkillTestScore === null || sessionCorrect >= bestSkillTestScore) {
            bestSkillTestScore = sessionCorrect;
            bestSkillTestRank = rank;
          }
        }

        return {
          ...prev,
          answeredIds: Array.from(answeredSet),
          correctIds: Array.from(correctSet),
          wrongIds: Array.from(wrongSet),
          totalAnswered: prev.totalAnswered + result.records.length,
          totalCorrect: prev.totalCorrect + sessionCorrect,
          completedSets: nextCompletedSets,
          streakDays: nextStreak,
          lastStudiedDate: today,
          bestSkillTestScore,
          bestSkillTestRank,
        };
      });

      if (triggerAd) {
        void showInterstitialAd().then((shownNatively) => {
          // Only display preview modal when native AdMob didn't show and we are not in production
          if (!shownNatively && !isProductionMonetizationMode()) {
            setPendingInterstitial(true);
          }
        });
      }
    },
    [persist]
  );

  const dismissInterstitial = useCallback(() => {
    setPendingInterstitial(false);
  }, []);

  const purchasePro = useCallback(async () => {
    const res = await executePurchaseProLifetime();
    if (res.success && res.isPremium) {
      persist((prev) => ({ ...prev, isPremium: true }));
      setPendingInterstitial(false);
    }
    return { success: res.success, message: res.message };
  }, [persist]);

  const restorePro = useCallback(async () => {
    const res = await executeRestoreProPurchases(progress.isPremium);
    if (res.success && res.isPremium) {
      persist((prev) => ({ ...prev, isPremium: true }));
    }
    return { success: res.success, message: res.message };
  }, [persist, progress.isPremium]);

  const togglePremiumForDev = useCallback(() => {
    persist((prev) => ({ ...prev, isPremium: !prev.isPremium }));
  }, [persist]);

  const updateSettings = useCallback(
    (partial: Partial<AppSettings>) => {
      persist((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
    },
    [persist]
  );

  const resetAllProgress = useCallback(async () => {
    await clearUserProgress();
    setProgress(DEFAULT_USER_PROGRESS);
    setLastResult(null);
    setPendingInterstitial(false);
  }, []);

  const triggerHaptic = useCallback(
    (type: 'light' | 'success' | 'error') => {
      if (!progress.settings.hapticsEnabled || Platform.OS === 'web') return;
      if (type === 'light') {
        void Haptics.selectionAsync();
      } else if (type === 'success') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    },
    [progress.settings.hapticsEnabled]
  );

  return (
    <AppContext.Provider
      value={{
        progress,
        isLoading,
        lastResult,
        pendingInterstitial,
        proPriceLabel,
        isLiveStore,
        isNativeAdsActive,
        dismissInterstitial,
        recordSession,
        purchasePro,
        restorePro,
        togglePremiumForDev,
        updateSettings,
        resetAllProgress,
        triggerHaptic,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
