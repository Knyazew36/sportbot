import type { MessengerLoginStart, MessengerProvider } from '@sportbot/api/entities/session';

/**
 * Токен входа через мессенджер живёт в памяти, а не в параметрах маршрута: параметры можно задать
 * ссылкой sportbot://messenger-login?token=… снаружи, и приложение вошло бы в чужой аккаунт
 */
let pending: (MessengerLoginStart & { provider: MessengerProvider }) | null = null;

export const setPendingLogin = (provider: MessengerProvider, data: MessengerLoginStart) => {
  pending = { ...data, provider };
};

export const getPendingLogin = (provider: MessengerProvider) => (pending?.provider === provider ? pending : null);

export const clearPendingLogin = () => {
  pending = null;
};
