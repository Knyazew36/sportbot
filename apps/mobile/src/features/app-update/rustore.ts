import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';

export const RUSTORE_PAGE_URL = 'https://www.rustore.ru/catalog/app/ru.sportbot.app';

/**
 * Обновления есть у Android-сборки с пакетом из стора (вариант production, в том числе rustore).
 * У preview и dev другой id пакета: заблокированным им было бы нечего поставить из RuStore
 */
export const HAS_STORE_UPDATES = Platform.OS === 'android' && Constants.expoConfig?.extra?.variant === 'production';

/**
 * SDK грузим лениво: при импорте он сразу обращается к нативному модулю, которого нет
 * в iOS и в dev-клиенте, собранном до его установки
 */
export const loadRustoreSdk = () => {
  if (!HAS_STORE_UPDATES || !NativeModules.RustoreUpdate) return null;
  return require('react-native-rustore-update') as typeof import('react-native-rustore-update');
};
