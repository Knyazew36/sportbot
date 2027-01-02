import type { Href } from 'expo-router';

// Пути приложения — единственный источник для редиректов и ссылок (expo-router, файлы в src/app).
// Параметры — в квадратных скобках, как имена файлов роутов: router.push({ pathname, params }).
// Кабинет организаций (/app/:orgId/*) в мобилку не переносим (MOBILE_TZ.md)
export const ROUTES = {
  HOME: '/',

  WELCOME: '/welcome',
  LOGIN: '/login',
  REGISTER: '/register',
  VERIFY_EMAIL: '/verify-email',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  MESSENGER_LOGIN: '/messenger-login',

  /** Выбор между записями телефона и аккаунта после входа */
  GUEST_TRANSFER: '/guest-transfer',
  // Вне групп (auth)/(app): открывается и гостю, и вошедшему
  LEGAL: '/legal/[doc]',

  TODAY: '/today',
  /** Состав ближайшей тренировки: посмотреть, что предстоит, не начиная её */
  TODAY_WORKOUT: '/today-workout/[complexId]',
  PROGRAMS: '/programs',
  LIBRARY: '/library',
  // Всё, куда уходят с вкладок, — в стеке поверх табов (src/app/(app)), без нижнего меню:
  // «Назад» возвращает на вкладку, с которой ушли. Под табами только сами пять разделов
  LIBRARY_MINE: '/library-mine',
  EXERCISE: '/exercises/[exerciseId]',
  STATS: '/stats',
  STATS_WORKOUT: '/stats-workouts/[workoutId]',
  STATS_EXERCISES: '/stats-exercises',
  STATS_EXERCISE: '/stats-exercises/[exerciseId]',
  STATS_RECORDS: '/stats-records',
  STATS_DAY: '/stats-days/[date]',
  PROGRAM: '/program/[programId]',
  PROGRAM_TEMPLATES: '/program-templates',
  PROGRAMS_MINE: '/programs-mine',
  PROGRAM_TEMPLATE: '/program-templates/[templateId]',
  PROGRAM_SHARED: '/program-shared/[token]',
  PROGRAM_COMPLEX: '/program/[programId]/complex/[complexId]',
  PROGRAM_ADD_EXERCISE: '/program/[programId]/add/[complexId]',
  STRETCH: '/stretches/[stretchId]',
  STRETCH_ROUTINES: '/stretch-routines',
  STRETCH_ROUTINE: '/stretch-routines/[routineId]',
  STRETCH_ROUTINE_RUN: '/stretch-routines/[routineId]/run',
  /** Интервальное голодание: таймер и история; настройка режима — отдельным экраном */
  FASTING: '/fasting',
  FASTING_SETUP: '/fasting/setup',
  /** Вакуум живота: выбор позы и уровня, занятие — отдельным экраном поверх */
  VACUUM: '/vacuum',
  VACUUM_RUN: '/vacuum/run',
  ME: '/me',
  ME_SECTION: '/me-section/[section]',
  ME_DEVELOPER: '/me-developer',
  ME_EMAIL: '/me-email',
  FRIEND: '/friend/[friendId]',
  FRIEND_INVITE: '/friend-invite/[code]',

  // Админка: только администратору и только онлайн (shared/layouts/layout-admin)
  ADMIN: '/admin',
  ADMIN_REQUEST: '/admin/moderation/[requestId]',
  ADMIN_USER: '/admin/users/[userId]',
  ADMIN_PROGRAM_REVIEW: '/admin/program-reviews/[programId]',
  ADMIN_CATALOG_ITEM: '/admin/catalog/[kind]/[itemId]',
  ADMIN_TEMPLATE: '/admin/templates/[templateId]',
  ADMIN_TEMPLATE_COMPLEX: '/admin/templates/[templateId]/complex/[complexId]',
  ADMIN_TEMPLATE_ADD_EXERCISE: '/admin/templates/[templateId]/add/[complexId]',

  WORKOUT: '/workout',
  WORKOUT_REPLACE: '/workout/replace/[itemId]',
  WORKOUT_ADD: '/workout/add',
  WORKOUT_SUMMARY: '/workout/[workoutId]/summary',
  WORKOUT_FINISHED: '/workout/[workoutId]/finished',
  WORKOUT_EDIT: '/workout/[workoutId]/edit',
  WORKOUT_EDIT_ADD: '/workout/[workoutId]/edit/add',
  COOLDOWN: '/workout/[workoutId]/cooldown',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

type RouteParams = Record<string, string | number | undefined>;

/**
 * Ссылка на экран с параметрами пути и адреса — buildPath фронта. Пустые параметры не пишем.
 * Приведение к Href: часть экранов ещё не заведена в src/app, и typed routes их не знают.
 * Выбирать между двумя ссылками — через if, а не тернарником: Href так велик, что TS его не считает (TS2590)
 */
export const routeHref = (pathname: RoutePath, params: RouteParams = {}): Href => {
  const clean = Object.fromEntries(
    Object.entries(params)
      .filter(([, v]) => v != null && v !== '')
      .map(([k, v]) => [k, String(v)]),
  );
  return { pathname, params: clean } as unknown as Href;
};

/**
 * Адрес экрана строкой: параметры подставлены в путь — для виджетов, которые дописывают к ссылке свой
 * параметр (withSupersetTarget) или сравнивают адреса
 */
export const routePath = (pathname: RoutePath, params: RouteParams = {}): string =>
  pathname.replace(/\[(\w+)\]/g, (_, key: string) => encodeURIComponent(String(params[key] ?? '')));
