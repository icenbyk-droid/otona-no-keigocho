import { ConfigContext, ExpoConfig } from 'expo/config';

const DEFAULT_ANDROID_ADMOB_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
const DEFAULT_IOS_ADMOB_APP_ID = 'ca-app-pub-3940256099942544~1458002511';

export default ({ config }: ConfigContext): ExpoConfig => {
  const androidAppId =
    process.env.ADMOB_ANDROID_APP_ID || DEFAULT_ANDROID_ADMOB_APP_ID;
  const iosAppId = process.env.ADMOB_IOS_APP_ID || DEFAULT_IOS_ADMOB_APP_ID;

  const existingPlugins = (config.plugins ?? []).filter((plugin) => {
    const name = Array.isArray(plugin) ? plugin[0] : plugin;
    return name !== 'react-native-google-mobile-ads';
  });

  return {
    ...config,
    name: config.name ?? '大人の敬語帳',
    slug: config.slug ?? 'otona-no-keigocho',
    plugins: [
      ...existingPlugins,
      [
        'react-native-google-mobile-ads',
        {
          androidAppId,
          iosAppId,
          userTrackingUsageDescription:
            '学習アプリを無料で提供し続けるため、より適切な広告を表示する目的で使用します。',
        },
      ],
    ],
  };
};
