import { NativeModules, Platform } from 'react-native';

import { IS_RUSTORE } from '@/shared/config/store';

export const RUSTORE_PAGE_URL = 'https://www.rustore.ru/catalog/app/ru.sportbot.app';

/** Обновления приходят только в сборке для RuStore */
export const HAS_STORE_UPDATES = IS_RUSTORE && Platform.OS === 'android';

/**
 * SDK грузим лениво: при импорте он сразу обращается к нативному модулю, которого нет
 * в iOS и в dev-клиенте, собранном до его установки
 */
export const loadRustoreSdk = () => {
  if (!HAS_STORE_UPDATES || !NativeModules.RustoreUpdate) return null;
  return require('react-native-rustore-update') as typeof import('react-native-rustore-update');
};
