import { usePrograms } from '@sportbot/api/entities/program'
import { BlankProgramButton } from '@/features/create-program/BlankProgramButton'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty'
import { FastingEntry } from '@/widgets/fasting/FastingEntry'
import { VacuumEntry } from '@/widgets/vacuum/VacuumEntry'

import { ActiveProgram } from './components/ActiveProgram'
import { CatalogPicks } from './components/CatalogPicks'
import { ProgramsSkeleton } from './components/ProgramsSkeleton'
import { SourceUpdate } from './components/SourceUpdate'
import { SwitchProgram } from './components/SwitchProgram'

// Программы пользователя (frontend-tz, 10.1): карточка активной с очередью, под ней три пути к другой программе.
// Своих программ нет — главное на экране сборка с нуля и лента каталога
const ProgramsPage = () => {
  const programs = usePrograms()

  return (
    <Screen className='gap-6 pt-4'>
      <ScreenTitle title='Программы' />
      <QueryScreen
        query={programs}
        loading={<ProgramsSkeleton />}
      >
        {list => {
          if (!list.length)
            return (
              <>
                <SoftEmpty
                  title='Программ пока нет'
                  description='Подбери готовую под себя или собери свою с нуля.'
                  action={<BlankProgramButton />}
                />
                <CatalogPicks title='Подобрать программу' />
              </>
            )
          const active = list.find(p => p.active)
          return (
            <>
              {active && <ActiveProgram programId={active.id} />}

              {list
                .filter(p => p.sourceUpdated)
                .map(p => (
                  <SourceUpdate
                    key={p.id}
                    program={p}
                  />
                ))}

              <SwitchProgram
                otherCount={list.filter(p => !p.active).length}
                hasActive={!!active}
              />
            </>
          )
        }}
      </QueryScreen>
      {/* В самом низу: к программам не относится, но режим питания ищут рядом с ними */}
      <FastingEntry title='Интервальное голодание' />
      <VacuumEntry title='Вакуум живота' />
    </Screen>
  )
}

export default ProgramsPage
