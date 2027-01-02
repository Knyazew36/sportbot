import { useCallback, useRef } from 'react';
import { BackHandler } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';

/**
 * Закрытие занятия: шаг назад, туда, откуда начали, а без истории (открыли по ссылке) — на страницу вакуума.
 * Срабатывает один раз: двойной тап «Закончить» снял бы со стека и экран под занятием
 */
export const useCloseRun = () => {
  const closed = useRef(false);

  const close = useCallback(() => {
    if (closed.current) return;
    closed.current = true;
    if (router.canGoBack()) router.back();
    // Href слишком велик для проверки типов (TS2590)
    else (router as { replace: (href: unknown) => void }).replace(ROUTES.VACUUM);
  }, []);

  // Без истории системная «Назад» закрыла бы приложение — ведём туда же, куда кнопка
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        if (router.canGoBack()) return false;
        close();
        return true;
      });
      return () => subscription.remove();
    }, [close]),
  );

  return close;
};
