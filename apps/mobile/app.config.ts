import type { ConfigContext, ExpoConfig } from 'expo/config'

import pkg from './package.json'

type AppVariant = 'development' | 'preview' | 'production'

const variant = (process.env.APP_VARIANT ?? 'development') as AppVariant

const variants: Record<AppVariant, { name: string; bundleId: string }> = {
  development: { name: 'Спортбот Dev', bundleId: 'ru.sportbot.app.dev' },
  preview: { name: 'Спортбот Preview', bundleId: 'ru.sportbot.app.preview' },
  production: { name: 'Спортбот', bundleId: 'ru.sportbot.app' },
}

// Версия живёт в package.json; APP_VERSION передаёт build-apk.sh, пока новая версия ещё не записана в файл
const version = process.env.APP_VERSION || pkg.version
// Android не ставит APK поверх большего versionCode, поэтому код растёт вместе с версией: 1.2.3 → 1002003
const [major, minor, patch] = version.split('.').map(Number)
const versionCode = major * 1_000_000 + minor * 1_000 + patch

// App Links: https-ссылки развилки `/api/open` открывают приложение. Домен — тот же, что у API; подпись
// проверяется по apps/frontend/public/.well-known/assetlinks.json
const linkHost = /^https:\/\/([^/:]+)/.exec(process.env.EXPO_PUBLIC_API_URL ?? '')?.[1]

// EXPO_PUBLIC_API_URL подставляется Expo из .env автоматически.
// APP_VARIANT задаётся в eas.json (профили) или перед запуском: APP_VARIANT=preview npx expo start.
export default ({ config }: ConfigContext): ExpoConfig => {
  const app = variants[variant]

  return {
    ...config,
    name: app.name,
    slug: 'sportbot',
    scheme: 'sportbot',
    version,
    // expo-updates стоит в зависимостях, но OTA не используем: JS обновляется только релизом в стор
    runtimeVersion: { policy: 'appVersion' },
    updates: { enabled: false },
    extra: {
      ...config.extra,
      variant,
      eas: { projectId: '3cb53e91-d333-41b1-8477-0d444a716022' },
    },
    orientation: 'portrait',
    userInterfaceStyle: 'automatic',
    icon: './assets/images/icon.png',
    ios: {
      ...config.ios,
      bundleIdentifier: app.bundleId,
      buildNumber: String(versionCode),
      supportsTablet: false,
    },
    android: {
      ...config.android,
      package: app.bundleId,
      versionCode,
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        // Иконка Android 13+ в «тематическом» режиме: система красит силуэт сама
        monochromeImage: './assets/images/adaptive-icon-monochrome.png',
        backgroundColor: '#d1ffca',
      },
      predictiveBackGestureEnabled: false,
      intentFilters: linkHost
        ? [
            {
              action: 'VIEW',
              autoVerify: true,
              data: [{ scheme: 'https', host: linkHost, path: '/api/open' }],
              category: ['BROWSABLE', 'DEFAULT'],
            },
          ]
        : [],
      // Чтение пульса с часов (features/health-connect)
      permissions: ['android.permission.health.READ_HEART_RATE'],
      // Токен в SecureStore, но кэш профиля и тренировок в MMKV/SQLite не должен уезжать в облачный бэкап
      allowBackup: false,
      // Приезжают из библиотек, приложению не нужны — в сторе каждое пришлось бы обосновывать
      blockedPermissions: [
        // expo-dev-client
        'android.permission.SYSTEM_ALERT_WINDOW',
        // Фото берём системным выбором, файлы — из своего кэша
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        // SecureStore без биометрии
        'android.permission.USE_BIOMETRIC',
        'android.permission.USE_FINGERPRINT',
        // Уведомления только локальные: без пушей и значков на иконке
        'com.google.android.c2dm.permission.RECEIVE',
        'com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE',
        'com.sec.android.provider.badge.permission.READ',
        'com.sec.android.provider.badge.permission.WRITE',
        'com.htc.launcher.permission.READ_SETTINGS',
        'com.htc.launcher.permission.UPDATE_SHORTCUT',
        'com.sonyericsson.home.permission.BROADCAST_BADGE',
        'com.sonymobile.home.permission.PROVIDER_INSERT_BADGE',
        'com.anddoes.launcher.permission.UPDATE_COUNT',
        'com.majeur.launcher.permission.UPDATE_BADGE',
        'com.huawei.android.launcher.permission.CHANGE_BADGE',
        'com.huawei.android.launcher.permission.READ_SETTINGS',
        'com.huawei.android.launcher.permission.WRITE_SETTINGS',
        'android.permission.READ_APP_BADGE',
        'com.oppo.launcher.permission.READ_SETTINGS',
        'com.oppo.launcher.permission.WRITE_SETTINGS',
        'me.everything.badger.permission.BADGE_COUNT_READ',
        'me.everything.badger.permission.BADGE_COUNT_WRITE',
      ],
    },
    plugins: [
      'expo-router',
      './plugins/with-release-signing',
      // Health Connect: намерения в манифесте — от библиотеки, регистрация диалога разрешений — своя.
      // Библиотека требует Android 8 (API 26)
      'react-native-health-connect',
      './plugins/with-health-connect',
      // Репозиторий VK нужен SDK входа из modules/vk-id
      [
        'expo-build-properties',
        { android: { minSdkVersion: 26, extraMavenRepos: ['https://nexus-external.vkteam.ru/repository/maven/'] } },
      ],
      './plugins/with-vk-id',
      [
        'expo-splash-screen',
        {
          backgroundColor: '#fff8f1',
          image: './assets/images/splash-icon.png',
          imageWidth: 128,
          dark: { backgroundColor: '#070d1a' },
        },
      ],
      // Фото профиля из галереи: камеру и микрофон не просим — приложение получает только выбранный снимок
      [
        'expo-image-picker',
        {
          photosPermission: 'Фото нужно для аватара в профиле',
          cameraPermission: false,
          microphonePermission: false,
        },
      ],
      // Идущая тренировка на экране блокировки iOS: Live Activity (виджет-расширение генерирует плагин).
      // Live Activity регистрируется в коде (widgets/workout-live), widgets[] пуст.
      // На Android вместо неё свой модуль modules/workout-live: foreground service и Live Update
      ['expo-widgets', { widgets: [] }],
      // Локальная база офлайн-режима (src/shared/db)
      'expo-sqlite',
      // Без системной подложки под кнопками навигации: иначе Android (Samsung) рисует там светлую полосу
      // поверх фона приложения. Цвет значков по теме ставит <NavigationBar> в ThemeProvider
      ['expo-navigation-bar', { enforceContrast: false }],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
      // Обход файлов Metro в монорепо теряет node_modules/expo-widgets, и gradle падает на generateExpoWidgetsBundle.
      // Этот режим дочитывает с диска всё, чего нет в карте файлов (false не спасает)
      // в типах Expo режим не описан, CLI его понимает
      onDemandFilesystem: 'UNSTABLE_ALLOW_ALL' as unknown as boolean,
    },
  }
}
