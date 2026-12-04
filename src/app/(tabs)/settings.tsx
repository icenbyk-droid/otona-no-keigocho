import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { isProductionMonetizationMode } from '../../services/monetization';
import { LEGAL_URLS } from '../../config/legal';
import { WaCard } from '../../components/WaCard';
import { Colors, Fonts, Radii, Spacing } from '../../theme/tokens';

export default function SettingsScreen() {
  const {
    progress,
    proPriceLabel,
    isLiveStore,
    isNativeAdsActive,
    updateSettings,
    restorePro,
    togglePremiumForDev,
    resetAllProgress,
  } = useApp();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const showDevTools = !isProductionMonetizationMode();

  const handleRestore = async () => {
    const res = await restorePro();
    setStatusMessage(res.message);
  };

  const handleReset = () => {
    if (Platform.OS === 'web') {
      void resetAllProgress().then(() => {
        setStatusMessage('学習履歴とプラン状態を初期状態にリセットしました。');
      });
      return;
    }
    Alert.alert(
      '学習データをリセット',
      '回答履歴・連続学習日数・苦手リストをすべて初期化しますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: 'リセットする',
          style: 'destructive',
          onPress: () => {
            void resetAllProgress();
            setStatusMessage('学習データを初期化しました。');
          },
        },
      ]
    );
  };

  const handleOpenExternal = async (url: string, label: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        setStatusMessage(`${label}のページを開けませんでした。`);
      }
    } catch {
      setStatusMessage(`${label}のページを開けませんでした。`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.kicker}>環境設定・ご購入管理</Text>
          <Text style={styles.title}>設定</Text>
        </View>

        {statusMessage && (
          <View style={styles.noticeBox}>
            <Ionicons name="information-circle-outline" size={18} color={Colors.primary} />
            <Text style={styles.noticeText}>{statusMessage}</Text>
          </View>
        )}

        {/* Plan Card */}
        <WaCard style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>ご利用プラン</Text>
          <View style={styles.planRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.planName}>
                {progress.isPremium ? '完全版（アンロック済）' : '無料プラン（広告あり）'}
              </Text>
              <Text style={styles.planDesc}>
                {progress.isPremium
                  ? '全カテゴリ・苦手復習・実力テストが広告なしで利用可能です。'
                  : '買い切り ¥650 で広告完全非表示と全ビジネス実践問題が解放されます。'}
              </Text>
            </View>
          </View>

          <View style={styles.planActions}>
            {!progress.isPremium && (
              <Pressable
                onPress={() => router.push('/paywall')}
                style={({ pressed }) => [styles.upgradeBtn, pressed && { opacity: 0.85 }]}
              >
                <Ionicons name="sparkles" size={15} color={Colors.textInverse} />
                <Text style={styles.upgradeBtnText}>
                  完全版を見る（{proPriceLabel} 買い切り）
                </Text>
              </Pressable>
            )}
            <Pressable
              onPress={handleRestore}
              style={({ pressed }) => [styles.outlineBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.outlineBtnText}>購入を復元する</Text>
            </Pressable>
          </View>
        </WaCard>

        {/* Preferences */}
        <WaCard style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>学習設定</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>振動フィードバック</Text>
              <Text style={styles.settingSub}>回答選択・正誤判定時に控えめに振動します</Text>
            </View>
            <Switch
              value={progress.settings.hapticsEnabled}
              onValueChange={(v) => updateSettings({ hapticsEnabled: v })}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.surface}
            />
          </View>
        </WaCard>

        {/* Dev Testing Controls (automatically hidden in production builds) */}
        {showDevTools && (
          <WaCard style={styles.devCard}>
            <View style={styles.devHeader}>
              <Ionicons name="construct-outline" size={16} color={Colors.gold} />
              <Text style={styles.devTitle}>開発・検証ツール（本番ビルドでは自動非表示）</Text>
            </View>
            <Text style={styles.devDesc}>
              課金SDK：{isLiveStore ? 'RevenueCat 実ストア接続済' : 'ローカル模擬モード'} ／ 広告SDK：
              {isNativeAdsActive ? 'AdMob ネイティブ接続済' : 'プレビュー枠'}
            </Text>
            <View style={styles.devRow}>
              <Pressable
                onPress={togglePremiumForDev}
                style={({ pressed }) => [styles.devBtn, pressed && { opacity: 0.8 }]}
              >
                <Text style={styles.devBtnText}>
                  {progress.isPremium ? '無料版に戻す' : '完全版を模擬ON'}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleReset}
                style={({ pressed }) => [styles.dangerBtn, pressed && { opacity: 0.8 }]}
              >
                <Text style={styles.dangerBtnText}>進捗リセット</Text>
              </Pressable>
            </View>
          </WaCard>
        )}

        {/* App Info */}
        <WaCard style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>アプリ情報</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>アプリ名</Text>
            <Text style={styles.infoVal}>大人の敬語帳</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>バージョン</Text>
            <Text style={styles.infoVal}>1.0.0（全200問収録）</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>データ保存</Text>
            <Text style={styles.infoVal}>完全オフライン・端末内保存のみ</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>準拠基準</Text>
            <Text style={styles.infoVal}>文化庁『敬語の指針』準拠</Text>
          </View>

          <View style={styles.legalLinks}>
            <Pressable
              onPress={() => handleOpenExternal(LEGAL_URLS.privacyPolicy, 'プライバシーポリシー')}
              style={({ pressed }) => [styles.legalRow, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.legalRowText}>プライバシーポリシー</Text>
              <Ionicons name="open-outline" size={16} color={Colors.textMuted} />
            </Pressable>
            <Pressable
              onPress={() => handleOpenExternal(LEGAL_URLS.termsOfUse, '利用規約')}
              style={({ pressed }) => [styles.legalRow, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.legalRowText}>利用規約</Text>
              <Ionicons name="open-outline" size={16} color={Colors.textMuted} />
            </Pressable>
            <Pressable
              onPress={() => handleOpenExternal(LEGAL_URLS.support, 'サポート・お問い合わせ')}
              style={({ pressed }) => [styles.legalRow, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.legalRowText}>サポート・お問い合わせ</Text>
              <Ionicons name="open-outline" size={16} color={Colors.textMuted} />
            </Pressable>
          </View>
        </WaCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
    gap: Spacing.md + 2,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    gap: 2,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.accent,
    letterSpacing: 1.1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceTint,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: '#CED8EA',
    padding: Spacing.md,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    color: Colors.primary,
    lineHeight: 19,
  },
  sectionCard: {
    gap: Spacing.md,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 0.8,
  },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  planName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
    fontFamily: Fonts.serif,
    marginBottom: 4,
  },
  planDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  planActions: {
    gap: Spacing.sm,
  },
  upgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingVertical: 13,
  },
  upgradeBtnText: {
    color: Colors.textInverse,
    fontSize: 14,
    fontWeight: '700',
  },
  outlineBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    paddingVertical: 11,
  },
  outlineBtnText: {
    color: Colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  settingInfo: {
    flex: 1,
    gap: 2,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  settingSub: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  devCard: {
    backgroundColor: '#FCF9F2',
    borderColor: '#E7D8B5',
    gap: Spacing.sm,
  },
  devHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  devTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.gold,
  },
  devDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  devRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
  },
  devBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  devBtnText: {
    color: Colors.textInverse,
    fontSize: 12,
    fontWeight: '700',
  },
  dangerBtn: {
    flex: 1,
    backgroundColor: Colors.accentLight,
    borderRadius: Radii.md,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9C3BC',
  },
  dangerBtnText: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceSubtle,
  },
  infoKey: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  infoVal: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  legalLinks: {
    marginTop: Spacing.xs,
    gap: 2,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceSubtle,
  },
  legalRowText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.primary,
  },
});
