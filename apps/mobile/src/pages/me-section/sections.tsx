import type { ReactNode } from 'react';

import type { Profile } from '@sportbot/api/entities/profile';

import { ThemeSection } from '@/features/change-theme/ThemeSection';
import { HEALTH_SUPPORTED } from '@/features/health-connect/health-connect';
import { HealthSection } from '@/features/health-connect/HealthSection';
import type { MeSectionSlug } from '@/shared/config/me-sections';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

import { FastingEntry } from '@/widgets/fasting/FastingEntry';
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
  /** title не задан, когда пункт в разделе один */
  render: (profile: Profile, title?: string) => ReactNode;
  /** Что с пунктом у гостя: убрать или показать заглушку с причиной. Без поля — работает на телефоне */
  guest?: 'hide' | { reason: string };
};

// Пункты раздела идут на его экране подряд — порт pages/me-section/sections.tsx.
// В аккаунте сверх фронта — выход: в мобилке вход по email, а не через мессенджер
export const SECTION_ITEMS: Record<MeSectionSlug, MeItem[]> = {
  training: [
    { title: 'Расписание', render: (p, title) => <ScheduleSection profile={p} title={title} /> },
    { title: 'Таймер и сигналы', render: (p, title) => <TrainingSection profile={p} title={title} /> },
    { title: 'Пауза', render: (p, title) => <PauseSection profile={p} title={title} /> },
  ],
  body: [
    { title: 'Вес тела', render: (p, title) => <BodyWeightSection profile={p} title={title} /> },
    { title: 'Интервальное голодание', render: (_, title) => <FastingEntry title={title} /> },
    ...(HEALTH_SUPPORTED
      ? [{ title: 'Часы и пульс', render: (_: Profile, title?: string) => <HealthSection title={title} /> }]
      : []),
    { title: 'Ограничения по суставам', render: (_, title) => <LimitsSection title={title} /> },
    { title: 'Исключённые растяжки', render: (_, title) => <ExcludedStretchesSection title={title} /> },
  ],
  friends: [
    {
      title: 'Друзья',
      render: (_, title) => <FriendsSection title={title} />,
      guest: { reason: 'Друзья видят серии и тренировки друг друга только через сервер.' },
    },
    { title: 'Заблокированные', render: (_, title) => <BlockedSection title={title} />, guest: 'hide' },
  ],
  data: [
    {
      title: 'Выгрузка тренировок',
      render: (_, title) => <DataExportSection title={title} />,
      guest: { reason: 'Выгрузку и импорт плана считает сервер.' },
    },
    { title: 'Импорт плана', render: (_, title) => <PlanImportSection title={title} />, guest: 'hide' },
  ],
  account: [
    { title: 'Имя и пол', render: (p, title) => <AboutSection profile={p} title={title} /> },
    { title: 'Фото', render: (p, title) => <PhotoSection profile={p} title={title} />, guest: 'hide' },
    {
      title: 'Способы входа',
      render: (_, title) => <SignInMethodsSection title={title} />,
      guest: { reason: 'Фото, способы входа и напоминания бота есть только в аккаунте.' },
    },
    {
      title: 'Выход',
      render: (_, title) => (
        <SoftSection title={title}>
          <LogoutButton />
        </SoftSection>
      ),
      guest: 'hide',
    },
    {
      title: 'Документы',
      render: (_, title) => (
        <SoftSection title={title}>
          <LegalLinks />
        </SoftSection>
      ),
    },
    { title: 'Удаление данных', render: (_, title) => <DeleteAccountSection title={title} />, guest: 'hide' },
  ],
  offline: [{ title: 'Офлайн', render: (_, title) => <OfflineSection title={title} /> }],
  app: [{ title: 'Оформление', render: (_, title) => <ThemeSection title={title} /> }],
};
