import { BookOpen, ChartNoAxesColumn, House, Layers, type LucideIcon, UserRound } from 'lucide-react-native';

export type NavItem = {
  /** Имя маршрута таба в (tabs)/_layout */
  name: string;
  label: string;
  icon: LucideIcon;
};

// Разделы нижнего меню — как MINIAPP_NAV во фронте: порядок слева направо, главная первой.
// Этот же порядок — у страниц пейджера, иначе свайп уводит не в соседний пункт.
// Раздела «Админ» в приложении нет (MOBILE_TZ.md)
export const NAV_ITEMS: NavItem[] = [
  { name: 'today', label: 'Сегодня', icon: House },
  { name: 'programs', label: 'Программы', icon: Layers },
  { name: 'library', label: 'Справочник', icon: BookOpen },
  { name: 'stats', label: 'Статистика', icon: ChartNoAxesColumn },
  { name: 'me', label: 'Профиль', icon: UserRound },
];

/** Открыт сам раздел меню: только на них видно нижнее меню, всё остальное — в стеке поверх табов */
export const isTabPath = (pathname: string) => NAV_ITEMS.some((item) => pathname === `/${item.name}`);
