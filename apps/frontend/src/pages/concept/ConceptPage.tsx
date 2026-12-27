import { cn } from '@/shared/lib/utils'

import { ConceptControls, ConceptNotes } from './components/ConceptPanel'
import { DayHero } from './components/DayHero'
import { ExerciseRail } from './components/ExerciseRail'
import { ContextTiles, NextUpRow, PlanChange } from './components/HomeExtras'
import { HomeTop } from './components/HomeTop'
import { TabBar } from './components/TabBar'
import { HEADLINE, PROGRESS_DONE, weekFor } from './model/concept-data'
import { useConceptFlow } from './model/use-concept-flow'

// Концепт новой главной: на телефоне — сам экран, на широком — телефон в рамке и пояснения рядом
const ConceptPage = () => {
  const flow = useConceptFlow()
  const { state } = flow

  return (
    <main className='bg-canvas text-foreground flex h-dvh flex-col lg:flex-row lg:items-center lg:justify-center lg:gap-16 lg:px-10'>
      <aside className='flex flex-col gap-8 p-2 lg:w-[420px] lg:p-0'>
        <div className='hidden lg:block'>
          <ConceptNotes />
        </div>
        <ConceptControls
          state={state}
          onState={flow.setState}
          dark={flow.dark}
          onToggleDark={flow.toggleDark}
        />
      </aside>

      <div
        className={cn(
          'bg-sb-paper text-sb-ink relative min-h-0 flex-1 overflow-hidden',
          'lg:border-sb-ink lg:h-[min(844px,calc(100dvh-48px))] lg:w-[390px] lg:flex-none lg:rounded-[48px] lg:border-[10px]',
        )}
      >
        {/* Ключ возвращает прокрутку наверх при смене состояния дня */}
        <div
          key={state}
          className='no-scrollbar flex h-full flex-col gap-6 overflow-y-auto pb-28'
        >
          <HomeTop
            headline={HEADLINE[state]}
            week={weekFor(state)}
          />
          <DayHero
            state={state}
            clock={flow.clock}
          />
          {state === 'training' && <ExerciseRail />}
          {state === 'progress' && <ExerciseRail doneCount={PROGRESS_DONE} />}
          {(state === 'done' || state === 'training') && <NextUpRow />}
          <ContextTiles />
          {state === 'training' && <PlanChange />}
        </div>
        <TabBar />
      </div>
    </main>
  )
}

export default ConceptPage
