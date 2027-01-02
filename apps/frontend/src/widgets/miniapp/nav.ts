import {
  BookOpenIcon,
  ChartNoAxesColumnIcon,
  HouseIcon,
  LayersIcon,
  type LucideIcon,
  UserRoundIcon,
} from 'lucide-react'
import { matchPath } from 'react-router'

import { ROUTES } from '@/shared/config/paths'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
}

/** Число на пункте меню по его `to`; ноль не показываем */
export type NavBadges = Partial<Record<string, number>>

export type ShellNav = {
  items: NavItem[]
  /** Экраны без нижнего меню */
  focus: string[]
  /** Экраны без живой полосы тренировки: сама тренировка и то, что сразу после неё */
  liveHidden?: string[]
  /** Куда ведёт системная «Назад» вместо шага по истории: экран → цель */
  backTo?: Partial<Record<string, string>>
}

// Пять разделов нижнего меню (frontend-tz, раздел 6); вход в админку — из профиля. Порядок — слева направо: главная первой, как в приложениях
export const MINIAPP_NAV: ShellNav = {
  items: [
    { label: 'Сегодня', to: ROUTES.TODAY, icon: HouseIcon },
    { label: 'Программы', to: ROUTES.PROGRAMS, icon: LayersIcon },
    { label: 'Справочник', to: ROUTES.LIBRARY, icon: BookOpenIcon },
    { label: 'Статистика', to: ROUTES.STATS, icon: ChartNoAxesColumnIcon },
    { label: 'Профиль', to: ROUTES.ME, icon: UserRoundIcon },
  ],
  // Тренировка и заминка (frontend-tz, раздел 6), первый запуск и вложенные экраны со своей кнопкой «Назад»
  focus: [
    ROUTES.ONBOARDING,
    ROUTES.TODAY_WORKOUT,
    ROUTES.WORKOUT,
    ROUTES.WORKOUT_REPLACE,
    ROUTES.WORKOUT_SUMMARY,
    ROUTES.WORKOUT_FINISHED,
    ROUTES.COOLDOWN,
    ROUTES.PROGRAM,
    ROUTES.PROGRAM_TEMPLATES,
    ROUTES.PROGRAM_TEMPLATE,
    ROUTES.PROGRAMS_MINE,
    ROUTES.PROGRAM_COMPLEX,
    ROUTES.PROGRAM_ADD_EXERCISE,
    ROUTES.EXERCISE,
    ROUTES.STRETCH,
    ROUTES.STRETCH_ROUTINES,
    ROUTES.STRETCH_ROUTINE,
    ROUTES.STRETCH_ROUTINE_RUN,
    ROUTES.ME_SECTION,
    ROUTES.FASTING,
    ROUTES.FASTING_SETUP,
    ROUTES.VACUUM,
    ROUTES.VACUUM_RUN,
    ROUTES.FRIEND,
    ROUTES.ADMIN,
    ROUTES.ADMIN_REQUEST,
    ROUTES.ADMIN_USER,
    ROUTES.ADMIN_PROGRAM_REVIEW,
    ROUTES.ADMIN_CATALOG_ITEM,
    ROUTES.ADMIN_TEMPLATE,
    ROUTES.ADMIN_TEMPLATE_COMPLEX,
    ROUTES.ADMIN_TEMPLATE_ADD_EXERCISE,
  ],
  liveHidden: [
    ROUTES.ONBOARDING,
    ROUTES.WORKOUT,
    ROUTES.WORKOUT_REPLACE,
    ROUTES.WORKOUT_SUMMARY,
    ROUTES.WORKOUT_FINISHED,
    ROUTES.COOLDOWN,
  ],
  // С тренировки «Назад» всегда на «Сегодня»: в истории до неё могли быть замена, заминка или чужой экран
  // Админка открывается и кнопкой бота, без истории, поэтому «Назад» из неё всегда в профиль
  backTo: { [ROUTES.WORKOUT]: ROUTES.TODAY, [ROUTES.ADMIN]: ROUTES.ME },
}

export const isLiveHidden = (nav: ShellNav, pathname: string) =>
  (nav.liveHidden ?? []).some(pattern => matchPath(pattern, pathname))

export const isFocusRoute = (nav: ShellNav, pathname: string) => nav.focus.some(pattern => matchPath(pattern, pathname))

/** Корень раздела нижнего меню: на нём системная кнопка «Назад» не нужна */
export const isSectionRoot = (nav: ShellNav, pathname: string) => nav.items.some(item => item.to === pathname)

/** Фиксированная цель системной «Назад» для экрана; без неё — шаг назад по истории */
export const backTarget = (nav: ShellNav, pathname: string) => nav.backTo?.[pathname]
