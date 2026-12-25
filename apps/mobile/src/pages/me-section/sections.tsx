import type { ReactNode } from 'react';

import type { Profile } from '@sportbot/api/entities/profile';

import { ThemeSection } from '@/features/change-theme/ThemeSection';
import { HEALTH_SUPPORTED } from '@/features/health-connect/health-connect';
import { HealthSection } from '@/features/health-connect/HealthSection';
import type { MeSectionSlug } from '@/shared/config/me-sections';

import { LegalLinks } from '@/widgets/legal-links/LegalLinks';

import { AboutSection } from './components/AboutSection';
import { BlockedSection } from './components/BlockedSection';
import { BodyWeightSection } from './components/BodyWeightSection';
import { DataExportSection } from './components/DataExportSection';
import { DeleteAccountSection } from './components/DeleteAccountSection';
import { ExcludedStretchesSection } from './components/ExcludedStretchesSection';
import { FriendsSection } from './components/FriendsSection';
import { LimitsSection } from './components/LimitsSection';
import { LogoutButton } from '@/features/logout/LogoutButton';
import { OfflineSection } from './components/OfflineSection';
import { PauseSection } from './components/PauseSection';
import { PhotoSection } from './components/PhotoSection';
import { PlanImportSection } from './components/PlanImportSection';
import { ScheduleSection } from './components/ScheduleSection';
import { SignInMethodsSection } from './components/SignInMethodsSection';
import { TrainingSection } from './components/TrainingSection';

export type MeItem = {
  title: string;
  render: (profile: Profile) => ReactNode;
  /** Что с пунктом у гостя: убрать или показать заглушку с причиной. Без поля — работает на телефоне */
  guest?: 'hide' | { reason: string };
};

// Пункты раздела идут на его экране подряд — порт pages/me-section/sections.tsx.
// В аккаунте сверх фронта — выход: в мобилке вход по email, а не через мессенджер
export const SECTION_ITEMS: Record<MeSectionSlug, MeItem[]> = {
  training: [
    { title: 'Расписание', render: (p) => <ScheduleSection profile={p} /> },
    { title: 'Таймер и сигналы', render: (p) => <TrainingSection profile={p} /> },
    { title: 'Пауза', render: (p) => <PauseSection profile={p} /> },
  ],
  body: [
    { title: 'Вес тела', render: (p) => <BodyWeightSection profile={p} /> },
    ...(HEALTH_SUPPORTED ? [{ title: 'Часы и пульс', render: () => <HealthSection /> }] : []),
    { title: 'Ограничения по суставам', render: () => <LimitsSection /> },
    { title: 'Исключённые растяжки', render: () => <ExcludedStretchesSection /> },
  ],
  friends: [
    {
      title: 'Друзья',
      render: () => <FriendsSection />,
      guest: { reason: 'Друзья видят серии и тренировки друг друга только через сервер.' },
    },
    { title: 'Заблокированные', render: () => <BlockedSection />, guest: 'hide' },
  ],
  data: [
    {
      title: 'Выгрузка тренировок',
      render: () => <DataExportSection />,
      guest: { reason: 'Выгрузку и импорт плана считает сервер.' },
    },
    { title: 'Импорт плана', render: () => <PlanImportSection />, guest: 'hide' },
  ],
  account: [
    { title: 'Имя и пол', render: (p) => <AboutSection profile={p} /> },
    { title: 'Фото', render: (p) => <PhotoSection profile={p} />, guest: 'hide' },
    {
      title: 'Способы входа',
      render: () => <SignInMethodsSection />,
      guest: { reason: 'Фото, способы входа и напоминания бота есть только в аккаунте.' },
    },
    { title: 'Выход', render: () => <LogoutButton />, guest: 'hide' },
    { title: 'Документы', render: () => <LegalLinks /> },
    { title: 'Удаление данных', render: () => <DeleteAccountSection />, guest: 'hide' },
  ],
  offline: [{ title: 'Офлайн', render: () => <OfflineSection /> }],
  app: [{ title: 'Оформление', render: () => <ThemeSection /> }],
};
