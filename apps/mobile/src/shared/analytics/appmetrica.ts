// AppMetrica: только «какими экранами пользуются». Местоположение, рекламные идентификаторы, покупки и адреса
// открытия (в ссылках бывают токены) не собираем; падения идут в свой GlitchTip, а не сюда.
// Как и мониторинг: из дев-сборки и без ключа ничего не отправляется
import AppMetrica from '@appmetrica/react-native-analytics';

import { APPMETRICA_API_KEY } from './constants';

const enabled = !__DEV__ && Boolean(APPMETRICA_API_KEY);

if (enabled) {
  AppMetrica.activate({
    apiKey: APPMETRICA_API_KEY,
    locationTracking: false,
    advIdentifiersTracking: false,
    revenueAutoTrackingEnabled: false,
    appOpenTrackingEnabled: false,
    crashReporting: false,
    nativeCrashReporting: false,
  });
}

/** Просмотр экрана: имя — шаблон маршрута («stats-exercises/[exerciseId]»), без идентификаторов */
export const trackScreen = (screen: string) => {
  if (enabled) AppMetrica.reportEvent('screen', { screen });
};
