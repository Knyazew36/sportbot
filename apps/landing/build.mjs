// Собирает index.html из src/index.template.html: строка <!-- @include sections/x.html --> заменяется файлом.
// Секции лежат отдельными файлами, чтобы их можно было править независимо; на выходе — обычная статика.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, 'src');

const html = readFileSync(join(src, 'index.template.html'), 'utf8').replace(
  /^[ \t]*<!-- @include (\S+) -->[ \t]*$/gm,
  (_, file) => {
    const path = join(src, file);
    return existsSync(path) ? readFileSync(path, 'utf8').trimEnd() : `<!-- нет файла ${file} -->`;
  },
);

writeFileSync(join(root, 'index.html'), html);
console.log('index.html собран');
