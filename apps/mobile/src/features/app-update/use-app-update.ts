import Constants from 'expo-constants';

import { useAppSettings } from '@sportbot/api/entities/app-settings';
import { isOlderThan } from '@sportbot/api/lib/version';

import { HAS_STORE_UPDATES } from './rustore';

/** Что требуют настройки админки от этой версии. Только сборка из RuStore: остальным обновляться там нечем */
export const useAppUpdate = () => {
  const { data } = useAppSettings();
  const version = Constants.expoConfig?.version;
  const isBehind = (target?: string) => HAS_STORE_UPDATES && !!version && isOlderThan(version, target ?? '');

  return { required: isBehind(data?.minVersion), available: isBehind(data?.latestVersion) };
};
