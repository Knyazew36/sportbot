// Скриншоты голодания для карточки RuStore: 1080×1920, как screenshots/1…6.
//
// Запуск (из корня репозитория; веб и сервер уже подняты: :5173 и :4003):
//   SHOT_USER=123 node apps/mobile/store/rustore/shoot-fasting.mjs          — все кадры
//   SHOT_USER=123 node apps/mobile/store/rustore/shoot-fasting.mjs setup    — только кадры с «setup» в имени
// В PowerShell: $env:SHOT_USER='123'; node apps/mobile/store/rustore/shoot-fasting.mjs
//
// Переменные окружения:
//   SHOT_USER    id dev-пользователя (?devUser=…), уже прошедшего онбординг; без него берётся
//                VITE_DEV_TG_USER_ID из .env фронта. Незнакомый id сервер заведёт как нового пользователя
//   SHOT_URL     адрес веба, по умолчанию http://localhost:5173
//   SHOT_OUT     папка для результата, по умолчанию screenshots/ рядом со скриптом
//   SHOT_PLAIN=1 без строки состояния и полоски жестов
//   SHOT_REAL=1  без демо-данных и без подмены часов: голодание пользователя как есть
//   CHROME_PATH  путь к Chrome/Chromium
//
// Что это за кадры. Снимается веб-версия (копия мобилки по дизайну), а не само приложение: телефона и
// запущенного эмулятора не было. Чтобы кадры встали в один ряд со снятыми с телефона:
//   • строка состояния Android (9:41) берётся из screenshots/2-today.png, полоска жестов дорисовывается;
//   • отступы под них вёрстка получает через свои же переменные --tg-safe-area-inset-*.
// Данные голодания — демо: ответы GET /fasting/settings и /fasting/list подменяются на лету (режим 16:8
// с 20:00, две недели истории, идущее голодание со вчерашнего вечера), часы страницы стоят на 9:41.
// В базу ничего не пишется: скрипт ничего не нажимает, а POST на /fasting/* блокирует.
// Зависимостей нет: Chrome без окна управляется по DevTools-протоколу через встроенный WebSocket (Node 22+).
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('./', import.meta.url))
const BASE = process.env.SHOT_URL ?? 'http://localhost:5173'
const OUT = process.env.SHOT_OUT ?? join(here, 'screenshots')
const PLAIN = process.env.SHOT_PLAIN === '1'
const REAL = process.env.SHOT_REAL === '1'
const only = process.argv[2]

// Итог 1080×1920. Вёрстка проверяется от 375 px, поэтому ширина 375 и масштаб 2.88
const OUT_W = 1080
const OUT_H = 1920
const WIDTH = 375
const SCALE = OUT_W / WIDTH
// Высота полосы со строкой состояния в 2-today.png, px кадра
const BAR = 150
// Отступы вёрстки под строку состояния и полоску жестов, px вёрстки — подобраны по кадрам с телефона
const INSET_TOP = PLAIN ? 0 : 50
const INSET_BOTTOM = PLAIN ? 0 : 26

// scroll — прокрутка в px вёрстки; place — [селектор блока, где по высоте кадра встаёт его середина, 0…1]
const shots = [
  { name: '7-fasting.png', route: '/fasting', scroll: 75 },
  { name: '8-fasting-setup.png', route: '/fasting/setup', scroll: 110 },
  // Плитка голодания стоит под карточкой тренировки: 0.675 — карточка над ней входит в кадр целиком
  { name: '9-today-fasting.png', route: '/today', place: ['[aria-label="Интервальное голодание"]', 0.67] },
  { name: '10-fasting-stats.png', route: '/stats?tab=fasting' },
]

// ── Демо-данные ──────────────────────────────────────────────────────────────
const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE
const atToday = (hours, minutes = 0) => new Date().setHours(hours, minutes, 0, 0)
// Часы страницы: сегодня 9:41, как в строке состояния
const FAKE_NOW = atToday(9, 41) + 20_000

// [сдвиг старта от 20:00, мин; длина, мин] по дням назад от вчера; null — день пропущен
const HISTORY = [
  [5, 975],
  [-10, 990],
  null,
  [20, 965],
  [0, 1010],
  [12, 962],
  [-5, 1045],
  null,
  [8, 970],
  [0, 985],
  [15, 960],
  [-20, 1020],
  [3, 968],
  null,
  [10, 980],
]
const demoFasts = () => {
  const evening = atToday(20) - DAY
  const iso = ms => new Date(ms).toISOString()
  const running = { clientId: 'demo-running', startedAt: iso(evening), endedAt: null, targetMinutes: 960 }
  const done = HISTORY.flatMap((day, i) => {
    if (!day) return []
    const startedAt = evening - (i + 1) * DAY + day[0] * MINUTE
    return [
      {
        clientId: `demo-${i}`,
        startedAt: iso(startedAt),
        endedAt: iso(startedAt + day[1] * MINUTE),
        targetMinutes: 960,
      },
    ]
  })
  return [running, ...done]
}
// Сервер отдаёт конверт { status, data } — меняем только data
const patchFasting = (url, body) => {
  const { data } = body
  if (/\/fasting\/settings(\?|$)/.test(url)) {
    const settings = { ...data, enabled: true, fastStart: '20:00', fastMinutes: 960, streakMode: 'WEEKLY', weeklyGoal: 5 }
    return { ...body, data: settings }
  }
  if (/\/fasting\/list(\?|$)/.test(url)) {
    const items = demoFasts().map((fast, i) => ({ id: i + 1, ...fast }))
    const meta = { ...data.meta, total: items.length, page: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false }
    return { ...body, data: { items, meta } }
  }
  return null
}

// ── Chrome ───────────────────────────────────────────────────────────────────
const findChrome = () => {
  const pw = join(homedir(), 'AppData/Local/ms-playwright')
  const bundled = existsSync(pw)
    ? readdirSync(pw)
        .filter(d => /^chromium-\d+$/.test(d))
        .sort()
        .reverse()
        .map(d => join(pw, d, 'chrome-win64/chrome.exe'))
    : []
  const found = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    ...bundled,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ]
    .filter(Boolean)
    .find(p => existsSync(p))
  if (!found) throw new Error('Chrome не найден — укажи CHROME_PATH')
  return found
}

// Отдельный временный профиль и свой процесс: открытые окна и вкладки пользователя не затрагиваются
const profile = mkdtempSync(join(tmpdir(), 'sportbot-shots-'))
const chrome = spawn(
  findChrome(),
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
)
const wsUrl = await new Promise((resolve, reject) => {
  let log = ''
  chrome.stderr.on('data', chunk => {
    log += chunk
    const m = log.match(/DevTools listening on (ws:\/\/\S+)/)
    if (m) resolve(m[1])
  })
  chrome.on('exit', () => reject(new Error(`Chrome закрылся раньше времени:\n${log}`)))
  setTimeout(() => reject(new Error('Chrome не ответил за 20 с')), 20000)
})

// ── DevTools-протокол ────────────────────────────────────────────────────────
const ws = new WebSocket(wsUrl)
await new Promise((resolve, reject) => {
  ws.onopen = resolve
  ws.onerror = reject
})
let seq = 0
const pending = new Map()
// sessionId → обработчик событий вкладки
const listeners = new Map()
ws.onmessage = event => {
  const msg = JSON.parse(event.data)
  if (!msg.id) return void listeners.get(msg.sessionId)?.(msg.method, msg.params)
  const waiter = pending.get(msg.id)
  if (!waiter) return
  pending.delete(msg.id)
  if (msg.error) waiter.reject(new Error(`${waiter.method}: ${msg.error.message}`))
  else waiter.resolve(msg.result)
}
const send = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    const id = ++seq
    pending.set(id, { resolve, reject, method })
    ws.send(JSON.stringify({ id, method, params, sessionId }))
  })
const sleep = ms => new Promise(r => setTimeout(r, ms))

const openTab = async (width, height, scale) => {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const cdp = (method, params) => send(method, params, sessionId)
  await cdp('Page.enable')
  await cdp('Runtime.enable')
  await cdp('Emulation.setDeviceMetricsOverride', {
    width: Math.ceil(width),
    height: Math.ceil(height),
    deviceScaleFactor: scale,
    mobile: scale !== 1,
  })
  return {
    cdp,
    on: handler => listeners.set(sessionId, handler),
    close: () => {
      listeners.delete(sessionId)
      return send('Target.closeTarget', { targetId })
    },
  }
}
const evaluate = async (cdp, expression) => {
  const { result, exceptionDetails } = await cdp('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  })
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
  return result.value
}
const capture = async cdp => (await cdp('Page.captureScreenshot', { format: 'png' })).data

// ── Подмена данных и часов ───────────────────────────────────────────────────
// Ответы голодания заменяем демо-данными, запись в голодание не пропускаем вовсе
const mockFasting = async ({ cdp, on }) => {
  on((method, params) => {
    if (method !== 'Fetch.requestPaused') return
    const { requestId, request, responseStatusCode, responseHeaders } = params
    const pass = () => cdp('Fetch.continueRequest', { requestId }).catch(() => {})
    if (responseStatusCode === undefined) {
      if (request.method === 'POST') return void cdp('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' })
      return void pass()
    }
    if (request.method !== 'GET' || responseStatusCode !== 200) return void pass()
    void (async () => {
      const { body, base64Encoded } = await cdp('Fetch.getResponseBody', { requestId })
      const json = JSON.parse(base64Encoded ? Buffer.from(body, 'base64').toString('utf8') : body)
      const patched = patchFasting(request.url, json)
      if (!patched) return pass()
      await cdp('Fetch.fulfillRequest', {
        requestId,
        responseCode: 200,
        // Длину тела Chrome посчитает сам; заголовки CORS оставляем как пришли
        responseHeaders: responseHeaders.filter(h => !/^content-(length|encoding)$/i.test(h.name)),
        body: Buffer.from(JSON.stringify(patched)).toString('base64'),
      })
    })().catch(pass)
  })
  await cdp('Fetch.enable', {
    patterns: [
      { urlPattern: '*/api/fasting/*', requestStage: 'Request' },
      { urlPattern: '*/api/fasting/*', requestStage: 'Response' },
    ],
  })
}

// Часы страницы идут от FAKE_NOW: таймер тикает, но «сейчас» — утро
const fakeClock = cdp =>
  cdp('Page.addScriptToEvaluateOnNewDocument', {
    source: `(() => {
      const RealDate = Date
      const shift = ${FAKE_NOW} - RealDate.now()
      class FakeDate extends RealDate {
        constructor(...args) {
          if (args.length === 0) super(RealDate.now() + shift)
          else super(...args)
        }
        static now() {
          return RealDate.now() + shift
        }
      }
      globalThis.Date = FakeDate
    })()`,
  })

// ── Съёмка ───────────────────────────────────────────────────────────────────
const shootPage = async ({ route, scroll, place }) => {
  const tab = await openTab(WIDTH, OUT_H / SCALE, SCALE)
  const { cdp } = tab
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true })
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })
  if (!REAL) {
    await mockFasting(tab)
    await fakeClock(cdp)
  }
  const url = new URL(route, BASE)
  if (process.env.SHOT_USER) url.searchParams.set('devUser', process.env.SHOT_USER)
  await cdp('Page.navigate', { url: url.href })
  await sleep(1500)
  // Отступы под строку состояния и полоску жестов, затем ждём: скелетоны ушли, шрифты и картинки на месте
  await evaluate(
    cdp,
    `(async () => {
      const style = document.createElement('style')
      style.textContent = ':root{--tg-safe-area-inset-top:${INSET_TOP}px!important;--tg-safe-area-inset-bottom:${INSET_BOTTOM}px!important}'
      document.head.append(style)
      const started = performance.now()
      while (performance.now() - started < 15000) {
        const busy = document.querySelector('[data-slot="skeleton"], .animate-pulse, [aria-busy="true"]')
        const images = [...document.images].every(img => img.complete)
        if (!busy && images && document.body.innerText.trim().length > 20) break
        await new Promise(r => setTimeout(r, 200))
      }
      await document.fonts.ready
    })()`,
  )
  // Сбой сети или сервера в кадр попасть не должен
  const text = await evaluate(cdp, 'document.body.innerText')
  if (/Нет связи|Открой из бота|Что-то пошло не так/.test(text)) {
    await tab.close()
    throw new Error(`${route}: вместо экрана — «${text.trim().split('\n')[0]}»`)
  }
  if (scroll) await evaluate(cdp, `window.scrollTo({ top: ${scroll}, behavior: 'instant' })`)
  if (place) {
    await evaluate(
      cdp,
      `(() => {
        const el = document.querySelector(${JSON.stringify(place[0])})
        if (!el) throw new Error('Нет блока ' + ${JSON.stringify(place[0])} + ' — у пользователя не включено голодание?')
        const box = el.getBoundingClientRect()
        window.scrollBy({ top: box.top + box.height / 2 - innerHeight * ${place[1]}, behavior: 'instant' })
      })()`,
    )
  }
  // Картинки ниже первого экрана грузятся лениво — после прокрутки ждём и их
  await evaluate(
    cdp,
    `(async () => {
      const started = performance.now()
      while (performance.now() - started < 8000 && ![...document.images].every(img => img.complete)) {
        await new Promise(r => setTimeout(r, 200))
      }
    })()`,
  )
  // Анимации появления и кольца
  await sleep(2000)
  const png = await capture(cdp)
  await tab.close()
  return png
}

// Кадр веба + строка состояния с настоящего скриншота + полоска жестов → один PNG 1080×1920
const compose = async png => {
  const sample = readFileSync(join(here, 'screenshots/2-today.png')).toString('base64')
  const { cdp, close } = await openTab(OUT_W, OUT_H, 1)
  const html = `<body style="margin:0;overflow:hidden"><canvas id="c" width="${OUT_W}" height="${OUT_H}" style="display:block"></canvas></body>`
  await cdp('Page.navigate', { url: `data:text/html,${encodeURIComponent(html)}` })
  await sleep(300)
  await evaluate(
    cdp,
    `(async () => {
      const load = src => new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = reject
        img.src = 'data:image/png;base64,' + src
      })
      const [shot, sample] = await Promise.all([load(${JSON.stringify(png)}), load(${JSON.stringify(sample)})])
      const ctx = document.getElementById('c').getContext('2d')
      ctx.drawImage(shot, 0, 0)
      if (${PLAIN}) return

      // Из полосы настоящего кадра берём только значки и время: фон там ровный, а у веба — с зерном,
      // поэтому фон превращаем в прозрачность
      const strip = new OffscreenCanvas(${OUT_W}, ${BAR})
      const sctx = strip.getContext('2d')
      sctx.drawImage(sample, 0, 0)
      const image = sctx.getImageData(0, 0, ${OUT_W}, ${BAR})
      const px = image.data
      const lum = i => px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114
      const paper = lum(0)
      let ink = paper
      let inkAt = 0
      for (let i = 0; i < px.length; i += 4) if (lum(i) < ink) { ink = lum(i); inkAt = i }
      const [r, g, b] = [px[inkAt], px[inkAt + 1], px[inkAt + 2]]
      for (let i = 0; i < px.length; i += 4) {
        const alpha = Math.max(0, Math.min(1, (paper - lum(i)) / (paper - ink)))
        px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = Math.round(alpha * 255)
      }
      sctx.putImageData(image, 0, 0)
      // Под строкой состояния — ровный фон страницы: прокрученное содержимое под значки не заезжает
      const [pr, pg, pb] = ctx.getImageData(4, 4, 1, 1).data
      ctx.fillStyle = 'rgb(' + pr + ',' + pg + ',' + pb + ')'
      ctx.fillRect(0, 0, ${OUT_W}, ${Math.round(INSET_TOP * SCALE)})
      ctx.drawImage(strip, 0, 0)

      // Полоска жестов Android — место и размер как на кадрах с телефона
      ctx.fillStyle = 'rgba(96, 94, 92, 0.92)'
      ctx.beginPath()
      ctx.roundRect(378, 1879, 324, 10, 5)
      ctx.fill()
    })()`,
  )
  const result = await capture(cdp)
  await close()
  return result
}

// Dev-сервер изредка отвечает сбоем (страница показывает «Нет связи») — такой кадр переснимаем
const retry = async (shoot, attempts = 3) => {
  for (let i = 1; ; i++) {
    try {
      return await shoot()
    } catch (error) {
      if (i === attempts) throw error
      console.warn(`${error.message} — ещё попытка`)
      await sleep(2000)
    }
  }
}

mkdirSync(OUT, { recursive: true })
try {
  for (const shot of shots) {
    if (only && !shot.name.includes(only)) continue
    const buffer = Buffer.from(await compose(await retry(() => shootPage(shot))), 'base64')
    writeFileSync(join(OUT, shot.name), buffer)
    console.log(`${shot.name} ${buffer.readUInt32BE(16)}×${buffer.readUInt32BE(20)} ${(buffer.length / 1024).toFixed(0)} КБ`)
  }
} finally {
  ws.close()
  chrome.kill()
  await sleep(500)
  try {
    rmSync(profile, { recursive: true, force: true })
  } catch {
    // Профиль временный: не удалился сразу — уберёт система
  }
}
