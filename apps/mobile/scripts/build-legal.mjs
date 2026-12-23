// Страницы документов для карточки RuStore (там нужна ссылка) из тех же текстов, что в приложении.
// Запуск после правки legal-docs.json: node apps/mobile/scripts/build-legal.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const source = JSON.parse(readFileSync(new URL('../src/shared/config/legal-docs.json', import.meta.url), 'utf8'))
const out = new URL('../../frontend/public/legal/', import.meta.url)

const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const fill = (s) => escape(s.replace('{operator}', source.operator).replace('{email}', source.email))
const block = (b) =>
  b.heading
    ? `<h2>${fill(b.heading)}</h2>`
    : b.list
      ? `<ul>\n${b.list.map((item) => `<li>${fill(item)}</li>`).join('\n')}\n</ul>`
      : `<p>${fill(b.text)}</p>`

mkdirSync(out, { recursive: true })
for (const [id, doc] of Object.entries(source.docs)) {
  writeFileSync(
    new URL(`${id}.html`, out),
    `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(doc.title)} — Спортбот</title>
<style>
  :root { color-scheme: light dark }
  body { font: 16px/1.6 system-ui, sans-serif; max-width: 720px; margin: 0 auto; padding: 24px 16px 64px }
  h1 { font-size: 24px; line-height: 1.3 }
  h2 { font-size: 18px; margin-top: 32px }
</style>
</head>
<body>
<h1>${escape(doc.title)}</h1>
<p>Приложение и бот «Спортбот». Редакция от ${escape(source.date)}.</p>
${doc.blocks.map(block).join('\n')}
</body>
</html>
`,
  )
}
