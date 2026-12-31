import { useEffect } from 'react';

import { useSegments } from 'expo-router';

import { trackScreen } from './appmetrica';

/** Отмечает открытые экраны. Сегменты роутера уже без значений параметров; группы «(app)» не нужны */
export const useScreenTracking = () => {
  const screen = useSegments()
    .filter((segment) => !segment.startsWith('('))
    .join('/');

  useEffect(() => {
    trackScreen(screen || 'index');
  }, [screen]);
};
