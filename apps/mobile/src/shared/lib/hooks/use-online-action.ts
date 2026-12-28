import { type LucideIcon, WifiOff } from 'lucide-react-native';

import { useIsOnline } from '@/shared/api';

/**
 * Кнопка действия, которому нужен сервер (шаринг, публикация, фото, чужие программы).
 * Остальное приложение работает офлайн на базе телефона, а это без сети гасится и вместо своей иконки
 * показывает «нет сети» — иначе нажатие закончилось бы тостом ошибки. Подписи с причиной на кнопке нет:
 * она остаётся только для экранного диктора
 */
export const useOnlineAction = () => {
  const online = useIsOnline();
  return {
    online,
    disabled: !online,
    icon: (icon?: LucideIcon) => (online ? icon : WifiOff),
    label: (text: string) => (online ? text : `${text} · нужна сеть`),
  };
};
