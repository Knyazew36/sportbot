// Баннеры из HTML-шаблонов banners/**/*.html: node scripts/banners.mjs [часть-имени]
// Размеры берём из самого шаблона: <meta name="banner" content="1080x1350, 1080x1080">.
// «1440x1080@2» — макет 1440×1080, картинка вдвое плотнее: 2880×2160.
// Первый размер — основной, остальные получают суффикс: fasting-poster-1080x1080.png
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { shoot } from './chrome.mjs'

const root = new URL('../', import.meta.url)
const src = new URL('banners/', root)
const out = new URL('export/banners/', root)

const only = process.argv[2]
const pages = readdirSync(src, { recursive: true })
  .map(p => String(p).replaceAll('\\', '/'))
  .filter(p => p.endsWith('.html') && (!only || p.includes(only)))

for (const page of pages) {
  const html = readFileSync(new URL(page, src), 'utf8')
  const meta = html.match(/<meta\s+name="banner"\s+content="([^"]+)"/)
  // Без размера — не баннер: витрина index.html и экраны для мокапа
  if (!meta) continue

  const sizes = meta[1].split(',').map(s => {
    const [size, scale = '1'] = s.trim().split('@')
    return [...size.split('x').map(Number), Number(scale)]
  })
  sizes.forEach(([width, height, scale], i) => {
    const name = page.replace(/\.html$/, i ? `-${width * scale}x${height * scale}.png` : '.png')
    const file = fileURLToPath(new URL(name, out))
    mkdirSync(dirname(file), { recursive: true })
    shoot(`${new URL(page, src).href}?w=${width}&h=${height}`, file, width, height, scale)
    console.log(`${name} ${width * scale}×${height * scale}`)
  })
}
