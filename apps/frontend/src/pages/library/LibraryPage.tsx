import type { CatalogKind } from '@sportbot/api/entities/catalog'
import { useSearchParams } from 'react-router'

import { useState } from 'react'

import { buildPath, ROUTES } from '@/shared/config/paths'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { CatalogBrowser, type CatalogFilterState, EMPTY_CATALOG_FILTER } from '@/widgets/catalog/CatalogBrowser'
import { ExerciseCreateSheet } from '@/widgets/catalog/ExerciseCreateSheet'
import { StretchCreateSheet } from '@/widgets/catalog/StretchCreateSheet'

import { type LibraryTab, LibraryTabs } from './components/LibraryTabs'
import { MineTab } from './components/MineTab'
import { NewEntryButton } from './components/NewEntryButton'
import { NewEntryLinks } from './components/NewEntryLinks'

// Справочник (frontend-tz, 11): упражнения и растяжки с поиском и фильтрами, «Мои» со статусами заявок
const LibraryPage = () => {
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as LibraryTab | null) ?? 'exercises'
  const [filter, setFilter] = useState<CatalogFilterState>(EMPTY_CATALOG_FILTER)
  // Какую запись создаём: шторки живут здесь, а не в кнопках — кнопки из пустого состояния пропадают с первой записью
  const [creating, setCreating] = useState<CatalogKind | null>(null)

  const openTab = (next: LibraryTab) => setParams(next === 'exercises' ? {} : { tab: next }, { replace: true })

  return (
    <Screen
      header={
        <div className='flex flex-col gap-4 pt-4'>
          <ScreenTitle
            title='Справочник'
            action={
              tab === 'stretches' && (
                <SoftLink
                  to={ROUTES.STRETCH_ROUTINES}
                  size='sm'
                  aria-label='Готовые комплексы'
                >
                  Комплексы
                </SoftLink>
              )
            }
          />
          <LibraryTabs
            value={tab}
            onValueChange={openTab}
          />
        </div>
      }
      footer={
        tab === 'mine' && (
          <StickyFooter>
            <NewEntryButton onCreate={setCreating} />
          </StickyFooter>
        )
      }
      className='gap-4 pt-4'
    >
      {tab === 'mine' ? (
        <MineTab />
      ) : (
        <CatalogBrowser
          kind={tab === 'exercises' ? 'exercise' : 'stretch'}
          filter={filter}
          onFilterChange={patch => setFilter(prev => ({ ...prev, ...patch }))}
          linkTo={id =>
            tab === 'exercises'
              ? buildPath(ROUTES.EXERCISE, { exerciseId: id })
              : buildPath(ROUTES.STRETCH, { stretchId: id })
          }
          emptyAction={
            <NewEntryLinks
              onCreate={setCreating}
              size='default'
            />
          }
        />
      )}
      <ExerciseCreateSheet
        open={creating === 'exercise'}
        onOpenChange={open => !open && setCreating(null)}
      />
      <StretchCreateSheet
        open={creating === 'stretch'}
        onOpenChange={open => !open && setCreating(null)}
      />
    </Screen>
  )
}

export default LibraryPage
