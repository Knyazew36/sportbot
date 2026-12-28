import type { AdminCatalogKind } from '@sportbot/api/entities/admin';

export type Gap = 'all' | 'no-image' | 'no-muscles' | 'user-published' | 'private';

export const KINDS: { value: AdminCatalogKind; label: string }[] = [
  { value: 'exercise', label: 'Упражнения' },
  { value: 'stretch', label: 'Растяжки' },
];

// Фильтры наполнения (чего записи не хватает, frontend-tz, 14.1) и публикации: что пришло от пользователей
export const GAPS: { value: Gap; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'no-image', label: 'Без картинки' },
  { value: 'no-muscles', label: 'Без мышц' },
  { value: 'user-published', label: 'От пользователей' },
  { value: 'private', label: 'Не в справочнике' },
];
