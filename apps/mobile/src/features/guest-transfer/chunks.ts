import type { GuestMergeData } from '@sportbot/api/entities/guest-transfer';

import { MERGE_CHUNK_ROWS, MERGE_CHUNK_SIZE } from './constants';

const KINDS = [
  'programs',
  'workouts',
  'bodyWeights',
  'fasts',
  'pauses',
  'limitations',
  'stretchExclusions',
  'stretchSessions',
  'vacuumSessions',
] as const;

/** Пачки по порядку видов: программы должны лечь раньше тренировок, которые на них ссылаются */
export const chunkGuestData = (data: GuestMergeData): GuestMergeData[] => {
  const empty = (): GuestMergeData => ({
    programs: [],
    workouts: [],
    bodyWeights: [],
    fasts: [],
    pauses: [],
    limitations: [],
    stretchExclusions: [],
    stretchSessions: [],
    vacuumSessions: [],
    activeProgramClientId: data.activeProgramClientId,
    nextComplexClientId: data.nextComplexClientId,
  });
  const chunks: GuestMergeData[] = [];
  let chunk = empty();
  let size = 0;
  for (const kind of KINDS)
    for (const row of data[kind] ?? []) {
      const length = JSON.stringify(row).length;
      if (size && (size + length > MERGE_CHUNK_SIZE || (chunk[kind] ?? []).length >= MERGE_CHUNK_ROWS)) {
        chunks.push(chunk);
        chunk = empty();
        size = 0;
      }
      (chunk[kind] as unknown[]).push(row);
      size += length;
    }
  if (size) chunks.push(chunk);
  return chunks;
};
