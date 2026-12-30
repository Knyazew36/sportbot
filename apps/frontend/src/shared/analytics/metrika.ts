// Яндекс Метрика: только «какими экранами пользуются». Мессенджер передаёт initData в hash адреса, а в путях
// бывают токены приглашений и ссылок — поэтому настоящий адрес не отправляем, только шаблон маршрута.
// Всё, что читает страницу само (вебвизор, карта кликов, ссылки, отказы), выключено
import { METRIKA_ID, METRIKA_SRC } from './constants'

type Ym = ((id: number, method: string, ...args: unknown[]) => void) & { a?: unknown[][]; l?: number }

declare global {
  interface Window {
    ym?: Ym
  }
}

let lastPath: string | null = null

/** url — шаблон первого экрана: без него init сам отправляет настоящий адрес, вместе с hash и query */
const load = (url: string): Ym => {
  if (window.ym) return window.ym
  const ym: Ym = (...args) => {
    ;(ym.a ??= []).push(args)
  }
  ym.l = Date.now()
  window.ym = ym

  const script = document.createElement('script')
  script.async = true
  script.src = METRIKA_SRC
  document.head.append(script)

  ym(METRIKA_ID, 'init', {
    defer: true,
    url,
    referrer: window.location.origin,
    webvisor: false,
    clickmap: false,
    trackLinks: false,
    accurateTrackBounce: false,
    trackHash: false,
  })
  return ym
}

/** Просмотр экрана по шаблону маршрута («/program/:programId»). Только в боевой сборке */
export const trackScreen = (pattern: string) => {
  if (!import.meta.env.PROD || !METRIKA_ID || pattern === lastPath) return
  const url = window.location.origin + pattern
  // Пустой referer библиотека считает не заданным и может подставить document.referrer
  const referer = window.location.origin + (lastPath ?? '')
  lastPath = pattern
  load(url)(METRIKA_ID, 'hit', url, { referer, title: pattern })
}
