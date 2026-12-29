import type { CreateDraftDto } from '@sportbot/api/generated/model';
import { draftControllerCreate, draftControllerMine } from '@sportbot/api/generated/drafts/drafts';

import { getApiErrorStatus } from '@/shared/api';
import { type OwnUpload, readGuestExercises, readGuestStretches, readOwnUploads, saveOwnUpload } from '@/shared/db/guest-transfer';

const KINDS = [
  { kind: 'exercise', read: readGuestExercises },
  { kind: 'stretch', read: readGuestStretches },
] as const;

const PAGE = 50;

/** id своих записей аккаунта: прошлую загрузку могли стереть сбросом, а вход — быть уже в другой аккаунт */
const mineIds = async (kind: OwnUpload['kind']) => {
  const ids = new Set<number>();
  for (let page = 1; ; page++) {
    const res = await draftControllerMine({ filter_kind: kind, page, limit: PAGE });
    for (const item of res?.items ?? []) ids.add(item.id);
    if (!res?.meta?.hasNextPage) return ids;
  }
};

// Ссылку на видео сервер проверяет строже формы: из-за неё одной перенос не должен встать навсегда
const create = (body: CreateDraftDto) =>
  draftControllerCreate(body).catch((error: unknown) => {
    if (getApiErrorStatus(error) !== 400 || !body.videoUrl) throw error;
    return draftControllerCreate({ ...body, videoUrl: undefined });
  });

/**
 * Свои упражнения и растяжки гостя заводим черновиками аккаунта и запоминаем их серверные id — перенос
 * подставит их в то, что уходит в аккаунт. Запоминаем после каждого ответа: повтор не заведёт принятые второй раз
 */
export const uploadGuestOwn = async (): Promise<void> => {
  const uploads = await readOwnUploads();
  for (const { kind, read } of KINDS) {
    const rows = await read();
    const before = uploads.filter((u) => u.kind === kind);
    const known = before.length ? await mineIds(kind) : new Set<number>();
    for (const { localId, body } of rows) {
      if (before.some((u) => u.localId === localId && known.has(u.serverId))) continue;
      const { id } = await create(body);
      await saveOwnUpload({ kind, localId, serverId: id });
    }
  }
};
