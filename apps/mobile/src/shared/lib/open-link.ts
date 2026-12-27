import { routePath, ROUTES } from '@/shared/config/routes';

const OPEN_LINK = /^(?:https:\/\/[^/]+\/api\/open|sportbot:\/\/\/?open|\/(?:api\/)?open)\/?(?:\?(.*))?$/;
/** Код приглашения и токен программы подставляются в адрес запроса: ничего, кроме этих знаков, туда не пускаем */
export const isLinkKey = (value: unknown): boolean => typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value);

const TARGET = /(?:^|&)to=(fr|ps)_([A-Za-z0-9_-]{1,64})(?:&|$)/;

/**
 * Экран по ссылке развилки; чужие ссылки возвращает как есть. Ссылка без цели («Вернуться в приложение»)
 * только поднимает приложение: пустая строка — роутер никуда не переходит, и ожидание входа не сбивается
 */
export const resolveOpenLink = (path: string, initial: boolean): string => {
  const link = OPEN_LINK.exec(path);
  if (!link) return path;
  const target = TARGET.exec(link[1] ?? '');
  if (!target) return initial ? '/' : '';
  const [, kind, value] = target;
  return kind === 'fr'
    ? routePath(ROUTES.FRIEND_INVITE, { code: value })
    : routePath(ROUTES.PROGRAM_SHARED, { token: value });
};
