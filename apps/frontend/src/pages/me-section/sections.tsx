import type { ReactNode } from 'react'

import { ThemeSection } from '@/features/change-theme/ThemeSection'
import type { Profile } from '@sportbot/api/entities/profile'
import type { MeSectionSlug } from '@/shared/config/me-sections'
import { FastingEntry } from '@/widgets/fasting/FastingEntry'

import { AboutSection } from './components/AboutSection'
import { BodyWeightSection } from './components/BodyWeightSection'
import { DataExportSection } from './components/DataExportSection'
import { DeleteDataSection } from './components/DeleteDataSection'
import { ExcludedStretchesSection } from './components/ExcludedStretchesSection'
import { FriendsSection } from './components/FriendsSection'
import { LegalSection } from './components/LegalSection'
import { LimitsSection } from './components/LimitsSection'
import { PauseSection } from './components/PauseSection'
import { PhotoSection } from './components/PhotoSection'
import { PlanImportSection } from './components/PlanImportSection'
import { ScheduleSection } from './components/ScheduleSection'
import { SignInMethodsSection } from './components/SignInMethodsSection'
import { TrainingSection } from './components/TrainingSection'

export type MeItem = {
  title: string
  /** title не задан, когда пункт в разделе один */
  render: (profile: Profile, title?: string) => ReactNode
}

// Пункты раздела идут на его экране подряд. У раздела со своим экраном (редактор) пунктов нет
export const SECTION_ITEMS: Partial<Record<MeSectionSlug, MeItem[]>> = {
  training: [
    { title: 'Расписание', render: (p, title) => (
      <ScheduleSection profile={p} title={title} />
    ) },
    { title: 'Таймер и сигналы', render: (p, title) => (
      <TrainingSection profile={p} title={title} />
    ) },
    { title: 'Пауза', render: (p, title) => (
      <PauseSection profile={p} title={title} />
    ) },
  ],
  body: [
    { title: 'Вес тела', render: (p, title) => (
      <BodyWeightSection profile={p} title={title} />
    ) },
    { title: 'Интервальное голодание', render: (_, title) => <FastingEntry title={title} /> },
    { title: 'Ограничения по суставам', render: (_, title) => <LimitsSection title={title} /> },
    { title: 'Исключённые растяжки', render: (_, title) => <ExcludedStretchesSection title={title} /> },
  ],
  friends: [{ title: 'Друзья', render: (_, title) => <FriendsSection title={title} /> }],
  data: [
    { title: 'Выгрузка тренировок', render: (_, title) => <DataExportSection title={title} /> },
    { title: 'Импорт плана', render: (_, title) => <PlanImportSection title={title} /> },
  ],
  account: [
    { title: 'Имя и пол', render: (p, title) => (
      <AboutSection profile={p} title={title} />
    ) },
    { title: 'Фото', render: (p, title) => (
      <PhotoSection profile={p} title={title} />
    ) },
    { title: 'Способы входа', render: (_, title) => <SignInMethodsSection title={title} /> },
    { title: 'Документы', render: (_, title) => <LegalSection title={title} /> },
    { title: 'Удаление данных', render: (_, title) => <DeleteDataSection title={title} /> },
  ],
  app: [{ title: 'Оформление', render: (_, title) => <ThemeSection title={title} /> }],
}
