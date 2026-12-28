import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Ровно то из expo-sqlite, чем пользуются drizzle и db/client, поверх встроенного SQLite Node.
// Файлы настоящие, во временной папке: копия и удаление баз ведут себя как на телефоне

const { DatabaseSync } = process.getBuiltinModule('node:sqlite');

// Папка — на globalThis: vi.resetModules пересоздаёт этот модуль, а «телефон» должен остаться тем же
const state = globalThis as { sportbotPhoneDir?: string };

const fileOf = (name: string) => {
  if (!state.sportbotPhoneDir) throw new Error('Телефон не создан — база легла бы в проект');
  return join(state.sportbotPhoneDir, name);
};

/** Новый «телефон»: своя пустая папка баз */
export const newPhone = () => {
  state.sportbotPhoneDir = mkdtempSync(join(tmpdir(), 'sportbot-phone-'));
};

export const openDatabaseSync = (name: string) => {
  const path = fileOf(name);
  const db = new DatabaseSync(path);
  let open = true;
  return {
    path,
    raw: db,
    execSync: (sql: string) => db.exec(sql),
    closeSync: () => {
      if (open) db.close();
      open = false;
    },
    prepareSync: (sql: string) => {
      const stmt = db.prepare(sql);
      const reads = /^\s*(select|pragma|with)\b|\breturning\b/i.test(sql);
      return {
        executeSync: (params: never[] = []) => {
          stmt.setReturnArrays(false);
          if (!reads) {
            const done = stmt.run(...params);
            return { changes: Number(done.changes), lastInsertRowId: Number(done.lastInsertRowid) };
          }
          const rows = stmt.all(...params);
          return { changes: 0, lastInsertRowId: 0, getAllSync: () => rows, getFirstSync: () => rows[0] ?? null };
        },
        executeForRawResultSync: (params: never[] = []) => {
          stmt.setReturnArrays(true);
          const rows = stmt.all(...params);
          return { getAllSync: () => rows };
        },
      };
    },
  };
};

type Fake = ReturnType<typeof openDatabaseSync>;

/** Приёмник становится точной копией источника */
export const backupDatabaseSync = ({ sourceDatabase, destDatabase }: { sourceDatabase: Fake; destDatabase: Fake }) => {
  const dest = destDatabase.raw;
  const tables = () =>
    dest.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all();
  for (const { name } of tables()) dest.exec(`DROP TABLE "${name}"`);
  dest.prepare('ATTACH ? AS source').run(sourceDatabase.path);
  const schema = dest
    .prepare("SELECT type, name, sql FROM source.sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%'")
    .all() as { type: string; name: string; sql: string }[];
  for (const { type, name, sql } of schema.sort((a) => (a.type === 'table' ? -1 : 1))) {
    dest.exec(sql);
    if (type === 'table') dest.exec(`INSERT INTO "${name}" SELECT * FROM source."${name}"`);
  }
  dest.exec('DETACH source');
};

export const deleteDatabaseSync = (name: string) => rmSync(fileOf(name));

export const addDatabaseChangeListener = () => ({ remove: () => {} });
