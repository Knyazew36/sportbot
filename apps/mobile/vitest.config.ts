import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { defineConfig } from 'vitest/config';

const mobile = __dirname;
const server = resolve(__dirname, '../server');

/**
 * Тесты переноса гостя в аккаунт: код телефона и сервера в одном процессе, поэтому «@/» — по тому, кто
 * импортирует. TypeScript транспилирует сам компилятор: Nest нужен emitDecoratorMetadata, esbuild его
 * не умеет. Нужна тестовая база сервера (*_test)
 */
export default defineConfig({
  esbuild: false,
  define: { __DEV__: 'false' },
  plugins: [
    {
      name: 'sportbot-test',
      enforce: 'pre',
      async resolveId(id, importer) {
        const from = importer?.replaceAll('\\', '/') ?? '';
        const root = from.includes('/apps/server/') ? server : mobile;
        const target = id.startsWith('@/')
          ? resolve(root, 'src', id.slice(2))
          : id.startsWith('prisma/') || id.startsWith('src/')
            ? resolve(server, id)
            : null;
        return target ? this.resolve(target, importer, { skipSelf: true }) : null;
      },
      transform(code, id) {
        // Миграции телефона — .sql строкой, в приложении это делает babel-plugin-inline-import
        if (id.endsWith('.sql')) return `export default ${JSON.stringify(readFileSync(id, 'utf8'))}`;
        if (!id.endsWith('.ts') || id.includes('node_modules')) return null;
        const out = ts.transpileModule(code, {
          fileName: id,
          compilerOptions: {
            target: ts.ScriptTarget.ES2022,
            module: ts.ModuleKind.ESNext,
            experimentalDecorators: true,
            emitDecoratorMetadata: true,
            useDefineForClassFields: false,
            sourceMap: true,
          },
        });
        return { code: out.outputText, map: out.sourceMapText };
      },
    },
  ],
  resolve: { alias: { 'expo-sqlite': resolve(__dirname, 'test/support/expo-sqlite.ts') } },
  test: {
    include: ['test/**/*.int-spec.ts'],
    environment: 'node',
    server: { deps: { inline: [/drizzle-orm/] } },
    globalSetup: [resolve(server, 'test/setup/global-setup.ts')],
    setupFiles: [resolve(server, 'test/setup/env.ts')],
    fileParallelism: false,
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
