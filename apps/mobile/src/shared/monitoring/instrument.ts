// Первым импортом в корневом layout: SDK должен встать до всего остального.
// События принимает свой GlitchTip (протокол Sentry). Из дев-сборки и без DSN ничего не отправляется
import * as Sentry from '@sentry/react-native';

const stripUrl = (url: string) => url.split(/[?#]/)[0];

// Нативная часть SDK флаг enabled не читает и поднимается по одному DSN, поэтому в dev его не передаём
const dsn = __DEV__ ? undefined : process.env.EXPO_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  beforeSend(event) {
    if (event.request?.url) event.request.url = stripUrl(event.request.url);
    delete event.request?.headers;
    delete event.user;
    return event;
  },
  beforeBreadcrumb(breadcrumb) {
    const url = breadcrumb.data?.url;
    if (typeof url === 'string') breadcrumb.data!.url = stripUrl(url);
    return breadcrumb;
  },
});
