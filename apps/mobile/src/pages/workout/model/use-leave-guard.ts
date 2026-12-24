import { useCallback, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect } from 'expo-router';

/**
 * Перехват системной «Назад» Android (кнопка и свайп от края), пока экран в фокусе: на экранах поверх
 * тренировки (замена, добавление) «Назад» обычная. null — перехват выключен
 */
export const useLeaveGuard = (onBack: (() => void) | null) => {
  const active = onBack !== null;
  // Обработчик новый каждый рендер. Переподписка поставила бы его поверх подписки открытого диалога,
  // и «Назад» не доходила бы до него
  const latest = useRef(onBack);
  useEffect(() => {
    latest.current = onBack;
  });

  useFocusEffect(
    useCallback(() => {
      if (!active) return;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        latest.current?.();
        return true;
      });
      return () => subscription.remove();
    }, [active]),
  );
};
