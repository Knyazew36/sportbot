import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';

import { getPendingLogin, setPendingLogin } from '@/features/messenger-login/pending-login';
import {
  openMessengerUrl,
  useOpenMessengerLogin,
} from '@/features/messenger-login/use-open-messenger-login';

import {
  useCompleteMessengerLogin,
  useMessengerLoginStatus,
  type MessengerLoginStart,
  type MessengerProvider,
} from '@sportbot/api/entities/session';

// Токен и ссылка — только из памяти (pending-login), не из параметров маршрута: их можно подсунуть deep link-ом
type Params = { provider?: string };

// Ссылку запрашивает экран входа и сразу открывает мессенджер — сюда приходит готовый token.
// Здесь только ожидание статуса и повторные попытки
export const useMessengerLoginFlow = () => {
  const params = useLocalSearchParams<Params>();
  const provider: MessengerProvider = params.provider === 'max' ? 'max' : 'telegram';
  const [login, setLogin] = useState<MessengerLoginStart | null>(() => getPendingLogin(provider));
  const token = login?.token ?? null;
  const url = login?.url ?? null;

  const start = useOpenMessengerLogin();
  const status = useMessengerLoginStatus(provider, token);
  const complete = useCompleteMessengerLogin();

  // Новый токен — новый ключ запроса статуса: старый поллинг сам отключится
  const applyStart = (data: MessengerLoginStart) => {
    setPendingLogin(provider, data);
    setLogin(data);
  };

  // Экран открыли без токена (например, по прямой ссылке) — запрашиваем сами, чужой токен не принимаем
  useEffect(() => {
    if (!token) start.open(provider, applyStart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ссылка одноразовая: статус confirmed сервер отдаёт один раз — ловим его сразу, не ждём интервал
  useEffect(() => {
    complete(status.data);
  }, [status.data, complete]);

  return {
    provider,
    state: status.data?.status,
    canReopen: !!url,
    isRefreshing: start.isPending,
    startError: start.error,
    reopen: () => url && void openMessengerUrl(provider, url),
    refresh: () => start.open(provider, applyStart),
  };
};
