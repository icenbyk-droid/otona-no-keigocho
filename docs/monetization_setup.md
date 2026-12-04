# 大人の敬語帳 — 収益化（AdMob / RevenueCat）＆ EAS Build 手順書

Windows 環境のまま、テスト広告・Sandbox 課金の実機検証から App Store / Google Play 提出まで進めるためのチェックリストです。

---

## 1. 事前準備（アカウント登録）

1. **Expo (EAS) アカウント**（無料枠で月間クラウドビルド可）
   - https://expo.dev で作成
2. **Google AdMob**（無料）
   - https://admob.google.com でアプリ登録（iOS / Android それぞれ1つずつ）
   - 作成する広告ユニット（計4つ）：
     - iOS バナー広告 / iOS インタースティシャル広告
     - Android バナー広告 / Android インタースティシャル広告
3. **RevenueCat**（月間売上 \$2,500 まで完全無料）
   - https://www.revenuecat.com でプロジェクト作成
   - **Entitlement（権限）** を `pro` として作成
   - **Product（商品）** に App Store / Google Play で登録する非消耗型（買い切り）商品 `keigocho_pro_unlock_lifetime`（¥650）を紐付け
   - **Offering（販売構成）** の `default` に `$rc_lifetime`（Lifetime パッケージ）として追加
4. **ストア開発者アカウント**（本番リリース時）
   - Google Play Console：初回のみ \$25
   - Apple Developer Program：年間 \$99（小規模事業者プログラム申請で手数料 30% → 15% に軽減可能）

---

## 2. 環境変数の設定

プロジェクト直下の `.env.example` をコピーして `.env` を作成し、取得したキーを記入します（`.env` は `.gitignore` 済みなので安全です）。

```powershell
Copy-Item .env.example .env
```

EAS クラウドビルドで本番キーを使う場合は、`eas env:create`（または Expo ダッシュボードの Environment Variables）へ以下を登録します：

- `ADMOB_IOS_APP_ID` / `ADMOB_ANDROID_APP_ID`
- `EXPO_PUBLIC_ADMOB_IOS_BANNER_ID` / `EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID`
- `EXPO_PUBLIC_ADMOB_IOS_INTERSTITIAL_ID` / `EXPO_PUBLIC_ADMOB_ANDROID_INTERSTITIAL_ID`
- `EXPO_PUBLIC_REVENUECAT_IOS_KEY` / `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`
- `EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID`（既定値：`pro`）

> **安全設計**：`development` / `preview` プロファイルおよび未設定時は、自動的に Google 公式のテスト広告IDが使用されるため、AdMob のポリシー違反（自己クリック等）を防止できます。

---

## 3. 実機テスト用ビルド（EAS Development Build）

AdMob・RevenueCat はネイティブコードを含むため、実機検証には **Expo Go ではなく開発ビルド** を使います。

```powershell
# 初回のみ：EAS にログイン＆プロジェクト紐付け
npx eas-cli@latest login
npx eas-cli@latest init

# Android 実機テスト用 APK をクラウドビルド
npx eas-cli@latest build --profile development --platform android

# iOS 実機テスト用ビルド（Apple Developer 登録後、Windowsから実行可能）
npx eas-cli@latest build --profile development --platform ios
```

ビルド完了後に表示される QR コードから実機へインストールし、PC側で以下を実行するとライブ反映しながら実機テストできます：

```powershell
npx expo start --dev-client
```

### 実機で確認するチェック項目
- [ ] ホーム・リザルト画面の下部に Google テストバナーが表示される
- [ ] 2セット（10問）完了時に Google テスト全画面広告が表示される（1セット目は出ない）
- [ ] 購入画面でストア価格が表示され、Sandbox アカウントで買い切り購入ができる
- [ ] 購入後、すべての広告が消え、実践4カテゴリ・苦手復習・実力テストが解放される
- [ ] アプリ再インストール後に「購入を復元する」で完全版が復元される

---

## 4. 本番ビルド＆ストア提出

`eas.json` の `production` プロファイルでは `EXPO_PUBLIC_MONETIZATION_MODE=production` が自動設定され、設定画面の「開発・検証ツール」は自動的に非表示になります。

```powershell
# 本番ビルド（iOS / Android）
npx eas-cli@latest build --profile production --platform all

# ストア提出
npx eas-cli@latest submit --platform android
npx eas-cli@latest submit --platform ios
```
