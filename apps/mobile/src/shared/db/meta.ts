import { eq } from 'drizzle-orm';

import type { LocalDb } from './client';
import { meta } from './schema';

export const META_KEYS = {
  /** Курсор GET sync/pull */
  cursor: 'cursor',
  /** Курсор GET sync/catalog */
  catalogCursor: 'catalogCursor',
  /** Последний обмен с сервером, ISO */
  syncedAt: 'syncedAt',
  /** Картинки справочника скачаны для офлайна, ISO */
  mediaAt: 'mediaAt',
  /** Какие картинки справочника скачаны, — url через пробел */
  catalogMedia: 'catalogMedia',
  /** Набор картинок активной программы, скачанный последним, — url через пробел */
  programMedia: 'programMedia',
  /** Последний выданный localId (отрицательный) */
  localSeq: 'localSeq',
  /** Отклонённые сервером правки, JSON SyncIssue[] — плашка в «Я → Офлайн» */
  issues: 'issues',
  /** Отпечаток мышц, суставов, тегов и шаблонов справочника — они приходят целиком в каждом синке */
  catalogRefsHash: 'catalogRefsHash',
  /** Отпечаток профиля из pull — он тоже приходит в каждом */
  profileHash: 'profileHash',
  /** Метка копирования гостевой базы в аккаунт: по ней видно, что копия действительно легла */
  transferId: 'transferId',
  /** Свои записи гостя, уже заведённые черновиками аккаунта, — JSON OwnUpload[] */
  ownUploads: 'ownUploads',
  /** '1' — после переноса сервер отклонил хоть одну операцию. «Очистить» в «Офлайне» это не стирает */
  transferRejected: 'transferRejected',
  /** '1' — читать пульс и калории тренировок из Health Connect (только этот телефон) */
  healthEnabled: 'healthEnabled',
} as const;

export type MetaKey = (typeof META_KEYS)[keyof typeof META_KEYS];

type MetaWriter = Pick<LocalDb, 'insert'>;

export const readMeta = (db: Pick<LocalDb, 'select'>, key: MetaKey): string | undefined =>
  db.select({ value: meta.value }).from(meta).where(eq(meta.key, key)).get()?.value;

export const writeMeta = (db: MetaWriter, key: MetaKey, value: string) =>
  db.insert(meta).values({ key, value }).onConflictDoUpdate({ target: meta.key, set: { value } }).run();
