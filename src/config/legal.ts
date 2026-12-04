/**
 * ストア公開用の法務・サポートページ URL
 * GitHub Pages 公開後、環境変数またはこのファイルの既定 URL を差し替えてください。
 * 静的HTMLは `docs/site/` に同梱されています。
 */
const BASE_SITE_URL =
  process.env.EXPO_PUBLIC_SUPPORT_SITE_URL?.replace(/\/$/, '') ||
  'https://icenbyk-droid.github.io/otona-no-keigocho/site';

export const LEGAL_URLS = {
  support: `${BASE_SITE_URL}/`,
  privacyPolicy: `${BASE_SITE_URL}/privacy.html`,
  termsOfUse: `${BASE_SITE_URL}/terms.html`,
} as const;
