import { BookOpen, ChartNoAxesColumn, Clock, Dumbbell, House, Layers, UserRound } from 'lucide-react-native';

export const SECTIONS = [
  { value: 'keys', label: 'Кнопки' },
  { value: 'hero', label: 'Карточки' },
  { value: 'lists', label: 'Списки' },
  { value: 'forms', label: 'Поля' },
  { value: 'days', label: 'Календарь' },
  { value: 'surfaces', label: 'Поверхности' },
] as const;

export type SectionKey = (typeof SECTIONS)[number]['value'];

export const HERO_FACTS = [
  { icon: Dumbbell, text: '6 упражнений' },
  { icon: Clock, text: '≈ 55 мин' },
];

export const TAB_DEMO = [
  { key: 'today', label: 'Сегодня', icon: House },
  { key: 'programs', label: 'Программы', icon: Layers },
  { key: 'library', label: 'Справочник', icon: BookOpen },
  { key: 'stats', label: 'Статистика', icon: ChartNoAxesColumn },
  { key: 'me', label: 'Профиль', icon: UserRound, badge: 2 },
];

export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export const EXERCISES = [
  { name: 'Жим лёжа', meta: '4 × 8 · 60 кг', superset: null },
  { name: 'Тяга в наклоне', meta: '4 × 10 · 45 кг', superset: 1 },
  { name: 'Отжимания', meta: '4 × 15', superset: 1 },
];
