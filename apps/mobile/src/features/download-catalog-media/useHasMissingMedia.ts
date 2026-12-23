import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { type LocalDb, META_KEYS, useMetaValue } from '@/shared/db';
import { exercises, stretches } from '@/shared/db/schema';
import { catalogImageUrls } from '@/shared/media/offline-media';

/** Есть ли в справочнике картинки, которых не было при последней удачной загрузке (в том числе после синка) */
export const useHasMissingMedia = (db: LocalDb): boolean => {
  const downloaded = useMetaValue(db, META_KEYS.catalogMedia);
  // Подписки только ради перерисовки, когда синк поменял справочник
  useLiveQuery(db.select({ url: exercises.imageUrl }).from(exercises));
  useLiveQuery(db.select({ url: stretches.imageUrl }).from(stretches));
  const saved = new Set(downloaded?.split(' '));
  return catalogImageUrls(db).some((url) => !saved.has(url));
};
