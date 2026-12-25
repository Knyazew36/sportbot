import { BarTrend } from '@/shared/ui/kit/BarTrend'
import { BodyMap } from '@/shared/ui/kit/BodyMap'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { Sparkline } from '@/shared/ui/kit/Sparkline'
import { StepChart } from '@/shared/ui/kit/StepChart'
import { Text } from '@/shared/ui/kit/Typography'

import { ATTENDANCE_BARS, HEAT, LEVEL_POINTS, SPARKS, TONNAGE_BARS } from './stats-demo-data'

// Графики статистики на одних и тех же данных: столбцы от нуля для сумм, линия без заливки для уровня,
// мини-графики на общей шкале, карта тела в три ступени
export const StatsChartsDemo = () => (
  <>
    <ScreenSection
      title='Столбцы'
      aside='суммы по неделям'
    >
      <BarTrend
        data={TONNAGE_BARS}
        initial={TONNAGE_BARS.length - 2}
        unit='кг'
        average={12000}
        label='Тоннаж по неделям'
      />
      <BarTrend
        data={ATTENDANCE_BARS}
        initial={ATTENDANCE_BARS.length - 2}
        unit=''
        label='Тренировки из плана по неделям'
      />
    </ScreenSection>
    <ScreenSection
      title='Линия'
      aside='уровень'
    >
      <StepChart
        data={LEVEL_POINTS}
        unit='кг'
        className='-mx-2'
      />
    </ScreenSection>
    <ScreenSection
      title='Мини-графики'
      aside='общая шкала ±25%'
    >
      <div className='flex flex-wrap gap-6'>
        {SPARKS.map(s => (
          <div
            key={s.name}
            className='flex items-center gap-2'
          >
            <Sparkline
              values={s.values}
              relative
              className='text-primary'
            />
            <Text size='sm'>{s.name}</Text>
          </div>
        ))}
      </div>
    </ScreenSection>
    <ScreenSection
      title='Карта нагрузки'
      aside='три ступени'
    >
      <div className='mx-auto grid w-full max-w-[320px] grid-cols-2 gap-4'>
        <BodyMap
          side='front'
          heat={HEAT}
        />
        <BodyMap
          side='back'
          heat={HEAT}
        />
      </div>
    </ScreenSection>
  </>
)
