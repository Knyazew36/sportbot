// Снимок HTML-страницы в PNG установленным Chrome без окна. Путь — CHROME_PATH, иначе стандартный для ОС
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean)

// scale — плотность: макет width×height, картинка в scale раз больше
export const shoot = (page, file, width, height, scale = 1) => {
  const chrome = CHROME_CANDIDATES.find(p => existsSync(p))
  if (!chrome) throw new Error('Chrome не найден — укажи CHROME_PATH')
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      `--force-device-scale-factor=${scale}`,
      // Ждём шрифты: без бюджета Chrome снимает кадр до их загрузки
      '--virtual-time-budget=4000',
      `--window-size=${width},${height}`,
      `--screenshot=${file}`,
      page,
    ],
    { stdio: 'ignore' },
  )
}
