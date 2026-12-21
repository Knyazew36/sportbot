// Первым импортом в main.tsx: ловим и то, что упадёт при инициализации приложения.
// События принимает свой GlitchTip (протокол Sentry). Без VITE_SENTRY_DSN отправка выключена
import * as Sentry from '@sentry/react'

// Мессенджер передаёт initData в hash адреса — параметры и hash не отправляем
const stripUrl = (url: string) => url.split(/[?#]/)[0]

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  beforeSend(event) {
    if (event.request?.url) event.request.url = stripUrl(event.request.url)
    delete event.request?.headers
    delete event.user
    return event
  },
  beforeBreadcrumb(breadcrumb) {
    for (const key of ['url', 'from', 'to']) {
      const value = breadcrumb.data?.[key]
      if (typeof value === 'string') breadcrumb.data![key] = stripUrl(value)
    }
    return breadcrumb
  },
})
