/** Только https: схемы javascript:, intent:, file: и открытый http из данных сервера не открываем */
export const safeHttpsUrl = (value: string | null | undefined): string | null => {
  if (!value) return null;
  try {
    return new URL(value).protocol === 'https:' ? value : null;
  } catch {
    return null;
  }
};

/** Ссылки на ботов: бот Telegram и MAX живут только на этих хостах */
const MESSENGER_HOSTS = ['t.me', 'max.ru'];

export const safeMessengerUrl = (value: string | null | undefined): string | null => {
  const url = safeHttpsUrl(value);
  return url && MESSENGER_HOSTS.includes(new URL(url).hostname) ? url : null;
};
