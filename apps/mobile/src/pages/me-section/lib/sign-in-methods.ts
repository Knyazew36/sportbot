import type { Messenger } from '@sportbot/api/entities/link';

export const MESSENGERS: Messenger[] = ['TELEGRAM', 'MAX'];

export const NOTIFY_BOTH = 'BOTH';

export const NOTIFY_OPTIONS = [
  { value: 'TELEGRAM', label: 'Telegram' },
  { value: 'MAX', label: 'MAX' },
  { value: NOTIFY_BOTH, label: 'Оба' },
];

/** Ключ мессенджера в canUnlink сервера */
export const UNLINK_KEY = { TELEGRAM: 'telegram', MAX: 'max' } as const;
