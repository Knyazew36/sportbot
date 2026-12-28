import type { AdminUser, AdminUserDetail } from '@sportbot/api/entities/admin';

export const messengers = (u: AdminUser) =>
  [u.telegramId && 'Telegram', u.maxId && 'MAX', u.username && `@${u.username}`].filter(Boolean).join(', ');

// Состояние, ради которого админ открывает карточку: блок, пауза, недонастройка
export const userFlags = (u: AdminUser | AdminUserDetail): string[] =>
  [
    u.isAdmin && 'админ',
    u.blocked && 'заблокирован',
    'paused' in u && u.paused && 'на паузе',
    !u.onboarded && 'не прошёл настройку',
  ].filter((v) => typeof v === 'string');
