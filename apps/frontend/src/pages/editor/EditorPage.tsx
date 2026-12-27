import { COMPOSITION_IDS } from '@sportbot/render-contract'
import { FolderOpenIcon } from 'lucide-react'

import { useRenderJobs } from '@sportbot/api/entities/render'
import { ROUTES } from '@/shared/config/paths'
import { NavTile } from '@/shared/ui/kit/NavTile'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { CompositionCard } from './components/CompositionCard'
import { filesSummary, visibleFiles } from './lib'

// Редактор: сверху — свои файлы (за ними сюда возвращаются чаще всего), ниже — ролики карточками.
// Ролики берутся из контракта: новая композиция появится здесь сама
const EditorPage = () => {
  const jobs = useRenderJobs()

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={ROUTES.ME}
          title='Редактор'
        />
      }
      className='gap-8 pt-4'
    >
      <Rise className='px-gutter'>
        <NavTile
          layout='row'
          icon={FolderOpenIcon}
          title='Мои файлы'
          summary={jobs.isPending ? 'загружаем…' : `${filesSummary(visibleFiles(jobs.data))}, лежат сутки`}
          to={ROUTES.ME_EDITOR_FILES}
        />
      </Rise>

      <SoftSection
        title='Плашки'
        aside='для своих видео'
      >
        <ul className='flex flex-col gap-2'>
          {COMPOSITION_IDS.map(id => (
            <CompositionCard
              key={id}
              id={id}
            />
          ))}
        </ul>
      </SoftSection>
    </Screen>
  )
}

export default EditorPage
