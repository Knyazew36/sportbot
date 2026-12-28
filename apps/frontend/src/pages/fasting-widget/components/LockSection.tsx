import { Poster } from '@/shared/ui/kit/Typography'

import { WALLPAPER } from '../model/wallpaper'
import type { WidgetView } from '../model/widget-view'
import { LockCircular, LockRectangular } from './LockWidgets'
import { SizeSection } from './SizeSection'

export const LockSection = ({ view, time }: { view: WidgetView; time: string }) => (
  <SizeSection
    title='iOS, отложено · экран блокировки, круглый и прямоугольный'
    shows='В первую версию не входит: iOS пропускаем, макет оставлен на потом. Показывает время «можно есть в» — идущего таймера нет. Цвет задаёт система, поэтому одна версия на обе темы.'
    tap='Тап открывает приложение. Кнопок нет: действие с заблокированного экрана легко задеть в кармане.'
  >
    <div
      className='flex w-full max-w-[370px] flex-col items-center gap-4 rounded-[40px] px-4 py-8 text-white'
      style={{ backgroundImage: WALLPAPER.dark }}
    >
      <Poster
        size='4xl'
        numeric
      >
        {time}
      </Poster>
      <div className='flex items-center gap-3'>
        <LockRectangular view={view} />
        <LockCircular view={view} />
      </div>
    </div>
  </SizeSection>
)
