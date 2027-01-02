import { router } from 'expo-router';

import type { VacuumPose } from '@sportbot/api/entities/vacuum';

import { routeHref, ROUTES } from '@/shared/config/routes';

// navigate, а не push: второе нажатие «Начать» попадает на уже открытое занятие и не открывает ещё одно,
// чей таймер шёл бы под верхним и писал лишнюю запись
export const openVacuumRun = (level: number, pose: VacuumPose) =>
  // Href слишком велик для проверки типов (TS2590)
  (router as { navigate: (href: unknown) => void }).navigate(routeHref(ROUTES.VACUUM_RUN, { level, pose }));
