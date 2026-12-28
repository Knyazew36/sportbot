// Рендер картинки поста в PNG: node docs/marketing/posts/2026-12-28-fasting/src/render.mjs [часть-имени]
// Без аргумента снимает все три формата; для публикации выбран 16:9 — `render.mjs image.png`
// Снимает установленный Chrome без окна. Путь к нему — CHROME_PATH, иначе стандартный для ОС
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean)
const chrome = CHROME_CANDIDATES.find(p => existsSync(p))
if (!chrome) throw new Error('Chrome не найден — укажи CHROME_PATH')

// [шаблон, картинка, ширина, высота]. Картинка кладётся в папку поста, рядом с text.md
const targets = [
  ['post-a.html?f=16x9', '../image.png', 1280, 720],
  ['post-a.html?f=4x5', '../image-4x5.png', 1080, 1350],
  ['post-a.html?f=1x1', '../image-1x1.png', 1280, 1280],
]

const only = process.argv[2]
for (const [src, name, width, height] of targets) {
  if (only && !name.includes(only)) continue
  const file = fileURLToPath(new URL(name, import.meta.url))
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      '--force-device-scale-factor=1',
      // Ждём шрифты: без бюджета Chrome снимает кадр до их загрузки
      '--virtual-time-budget=4000',
      `--window-size=${width},${height}`,
      `--screenshot=${file}`,
      new URL(src, import.meta.url).href,
    ],
    { stdio: 'ignore' },
  )
  console.log(`${name} ${width}×${height}`)
}
