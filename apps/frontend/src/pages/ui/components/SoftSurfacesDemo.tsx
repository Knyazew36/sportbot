import { CalendarIcon, DumbbellIcon, HeartPulseIcon } from 'lucide-react'

import { useState } from 'react'

import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { MultiChoice } from '@/shared/ui/kit/MultiChoice'
import { ScreenState } from '@/shared/ui/kit/ScreenState'
import { SearchField } from '@/shared/ui/kit/SearchField'
import { SelectField } from '@/shared/ui/kit/SelectField'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SkeletonRows, SkeletonTile } from '@/shared/ui/kit/Skeleton'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Stepper } from '@/shared/ui/kit/Stepper'
import { undoBar } from '@/shared/ui/kit/undo-bar'
import { UndoBar } from '@/shared/ui/kit/UndoBar'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/shared/ui/shadcn/sheet'
import { toast } from '@/shared/ui/shadcn/toast'

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((label, value) => ({ value, label }))

const PLACES = [
  { value: 'gym', label: 'Тренажёрный зал', icon: DumbbellIcon },
  { value: 'home', label: 'Дома', icon: CalendarIcon },
  { value: 'cardio', label: 'Кардио', icon: HeartPulseIcon },
]

const PERIODS = [
  { value: 'week', label: 'За неделю' },
  { value: 'month', label: 'За месяц' },
  { value: 'all', label: 'За всё время' },
]

const noop = () => {}

// Поверхности мягкой системы: шторка, диалог, тосты, поля и состояния загрузки
export const SoftSurfacesDemo = () => {
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState('month')
  const [sets, setSets] = useState(4)
  const [weight, setWeight] = useState(62.5)
  const [days, setDays] = useState<number[]>([0, 2, 4])
  const [places, setPlaces] = useState(['gym'])

  return (
    <div className='flex min-w-0 flex-col gap-4 [contain:inline-size]'>
      <Sheet>
        <SheetTrigger render={<SoftButton variant='tonal' />}>Открыть шторку</SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Другая тренировка</SheetTitle>
            <SheetDescription>Очередь не сдвинется, если выбрать вне очереди.</SheetDescription>
          </SheetHeader>
          <SheetSection title='Подходы'>
            <Stepper
              aria-label='Подходы'
              value={sets}
              onChange={setSets}
              min={1}
              max={10}
              size='lg'
            />
          </SheetSection>
          <SheetFooter>
            <SoftButton
              variant='primary'
              size='lg'
            >
              Сохранить
            </SoftButton>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <ConfirmAction
        trigger={<SoftButton variant='danger' />}
        title='Отменить тренировку?'
        description='Окно только для просмотра: ничего не удалится.'
        confirmLabel='Отменить тренировку'
        onConfirm={noop}
      >
        Открыть диалог
      </ConfirmAction>

      <div className='flex flex-wrap gap-2'>
        <SoftButton
          size='sm'
          onClick={() => toast.add({ title: 'Обычное сообщение', description: 'Пояснение под ним' })}
        >
          Тост
        </SoftButton>
        <SoftButton
          size='sm'
          onClick={() => toast.add({ title: 'Сохранено', type: 'success' })}
        >
          Успех
        </SoftButton>
        <SoftButton
          size='sm'
          onClick={() => toast.add({ title: 'Не получилось сохранить', type: 'error' })}
        >
          Ошибка
        </SoftButton>
        <SoftButton
          size='sm'
          onClick={() => undoBar.show({ title: 'Упражнение убрано', onUndo: noop, onClose: noop })}
        >
          Отмена действия
        </SoftButton>
      </div>

      <SearchField
        value={query}
        onValueChange={setQuery}
      />
      <SelectField
        ariaLabel='Период'
        options={PERIODS}
        value={period}
        onValueChange={setPeriod}
      />
      <Stepper
        aria-label='Вес'
        value={weight}
        onChange={setWeight}
        step={2.5}
        unit='кг'
      />
      <MultiChoice
        aria-label='Дни тренировок'
        options={DAYS}
        value={days}
        onChange={setDays}
        columns={7}
      />
      <MultiChoice
        aria-label='Где тренируюсь'
        options={PLACES}
        value={places}
        onChange={setPlaces}
      />

      <SkeletonTile />
      <SkeletonRows rows={3} />
      <ScreenState
        state='empty'
        action={<SoftButton variant='primary'>Добавить</SoftButton>}
      />
      <ScreenState
        state='error'
        action={<SoftButton variant='tonal'>Повторить</SoftButton>}
      />
      <LoadMore query={{ hasNextPage: true, isFetchingNextPage: false, fetchNextPage: async () => {} }} />
      {/* У витрины нет оболочки приложения, поэтому плашка отмены подключается здесь */}
      <UndoBar />
    </div>
  )
}
