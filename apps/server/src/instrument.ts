// Импортируется сразу после dotenv и раньше всего остального: SDK должен встать до загрузки модулей.
// События принимает свой GlitchTip (протокол Sentry). Без SENTRY_DSN отправка выключена
import * as Sentry from '@sentry/node';

// Токены ботов и initData попадают в тексты ошибок вместе с адресами запросов
const scrub = (text: string): string =>
  text
    .replace(/bot\d+:[\w-]+/g, 'bot<token>')
    .replace(/(tgWebAppData|initData|access_token|token)=[^&\s"']+/gi, '$1=<hidden>');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV || 'production',
  tracesSampleRate: 0,
  beforeSend(event) {
    // Заголовки, тело и параметры запроса — это токены и персональные данные
    if (event.request) {
      delete event.request.headers;
      delete event.request.cookies;
      delete event.request.data;
      delete event.request.query_string;
      if (event.request.url) event.request.url = scrub(event.request.url);
    }
    delete event.user;
    if (event.message) event.message = scrub(event.message);
    for (const exception of event.exception?.values ?? []) {
      if (exception.value) exception.value = scrub(exception.value);
    }
    return event;
  },
  // В крошках — адреса исходящих запросов и строки console, там же бывают токены
  beforeBreadcrumb(breadcrumb) {
    if (breadcrumb.message) breadcrumb.message = scrub(breadcrumb.message);
    if (typeof breadcrumb.data?.url === 'string') {
      breadcrumb.data.url = scrub(breadcrumb.data.url);
    }
    return breadcrumb;
  },
});
