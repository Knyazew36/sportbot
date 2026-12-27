import { ChartNoAxesColumnIcon, PlusIcon } from 'lucide-react'
import { useNavigate } from 'react-router'

import { useState } from 'react'

import type { DayToday } from '@sportbot/api/entities/day'
import { ROUTES } from '@/shared/config/paths'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'

import { OtherComplexSheet } from './OtherComplexSheet'

// Ещё одна тренировка (внеплановая, как в боте) или статистика
export const DoneActions = ({ day }: { day: DayToday }) => {
  const navigate = useNavigate()
  const [pickOpen, setPickOpen] = useState(false)

  return (
    <>
      <div className='flex gap-2.5 px-3'>
        <SoftButton
          className='h-11 min-w-0 flex-1'
          disabled={!day.complexes.length}
          onClick={() => setPickOpen(true)}
        >
          <PlusIcon aria-hidden />
          Ещё одна тренировка
        </SoftButton>
        <SoftLink
          to={ROUTES.STATS}
          size='icon'
          aria-label='Статистика'
        >
          <ChartNoAxesColumnIcon aria-hidden />
        </SoftLink>
      </div>
      <OtherComplexSheet
        open={pickOpen}
        onOpenChange={setPickOpen}
        programName={day.programName}
        complexes={day.complexes}
        currentId={-1}
        onPick={id => navigate(`${ROUTES.WORKOUT}?complexId=${id}`)}
      />
    </>
  )
}
