import type { MaterialTopTabBarProps } from 'expo-router/js-top-tabs';

import { useAdminCounters } from '@sportbot/api/entities/admin';
import { useSportUser } from '@sportbot/api/entities/sport-user';

import { useIsGuest } from '@/shared/api';
import { haptic } from '@/shared/lib/haptics';
import { useKeyboardShown } from '@/shared/lib/hooks/use-keyboard-shown';
import { useScreenChrome } from '@/shared/ui/kit/screen-chrome';
import { TabBar } from '@/shared/ui/kit/TabBar';

import { NAV_ITEMS } from './nav';

// Нижнее меню приложения: разделы поверх меню-острова из kit, связка с пейджером табов
export const BottomNav = ({ state, position, emitter, navigateToTab, insets }: MaterialTopTabBarProps) => {
  const keyboardShown = useKeyboardShown();
  const { navTarget } = useScreenChrome();
  // Администратору на «Профиле» — сколько дел ждёт в админке
  const isAdmin = !!useSportUser({ enabled: !useIsGuest() }).data?.isAdmin;
  const counters = useAdminCounters({ enabled: isAdmin }).data;
  const adminPending = isAdmin
    ? (counters?.requests ?? 0) + (counters?.complaints ?? 0) + (counters?.programReviews ?? 0)
    : 0;

  // Пока открыта клавиатура (поиск в справочнике), меню не висит над ней — как во фронте
  if (keyboardShown) return null;

  const focusedName = state.routes[state.index]?.name;

  const press = (name: string) => {
    const route = state.routes.find((r) => r.name === name);
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (name === focusedName || event.defaultPrevented) return;
    // По уже открытому разделу — без вибрации
    haptic.tap();
    navigateToTab(route.key);
  };

  return (
    <TabBar
      items={NAV_ITEMS.map((item) => ({
        key: item.name,
        label: item.label,
        icon: item.icon,
        badge: item.name === 'me' ? adminPending : undefined,
      }))}
      activeIndex={NAV_ITEMS.findIndex((item) => item.name === focusedName)}
      onSelect={press}
      bottomInset={insets.bottom}
      position={position}
      target={navTarget}
    />
  );
};
