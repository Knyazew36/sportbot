/**
 * Ссылка на страницу-развилку `/api/open`: с установленным приложением Android открывает его (App Links),
 * без приложения человек видит выбор — мессенджер или стор. undefined — FRONTEND_URL не https:
 * такую ссылку не примут ни кнопка Telegram, ни App Links.
 */
export const openPageUrl = (to?: string): string | undefined => {
  const base = process.env.FRONTEND_URL?.trim().replace(/\/+$/, '');
  if (!base?.startsWith('https://')) return undefined;
  return `${base}/api/open${to ? `?to=${to}` : ''}`;
};
