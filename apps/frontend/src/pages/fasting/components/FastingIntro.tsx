import { BellRingIcon, FlameIcon, SlidersHorizontalIcon, TimerIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'

const POINTS = [
  { icon: TimerIcon, title: 'Расписание', meta: 'Видно, можно ли сейчас есть и сколько осталось' },
  { icon: BellRingIcon, title: 'Напоминания', meta: 'Перед концом окна еды, в начале без еды и когда снова можно есть' },
  { icon: FlameIcon, title: 'Серия', meta: 'Каждый день или столько дней в неделю, сколько выберешь' },
]

// Голодание выключено: что это даёт и одна кнопка — настроить. История, если была, показывается ниже
export const FastingIntro = () => (
  <>
    <ScreenTitle
      title='Интервальное голодание'
      description='Ешь в выбранное окно, остальное время — без еды. Приложение само считает отрезки и ведёт серию.'
    />
    <div className='px-gutter flex flex-col gap-4'>
      <RowGroup>
        {POINTS.map(point => (
          <Row
            key={point.title}
            icon={point.icon}
            title={point.title}
            meta={point.meta}
          />
        ))}
      </RowGroup>
      <KeyLink
        to={ROUTES.FASTING_SETUP}
        tone='blue'
        icon={SlidersHorizontalIcon}
      >
        Настроить режим
      </KeyLink>
    </div>
  </>
)
