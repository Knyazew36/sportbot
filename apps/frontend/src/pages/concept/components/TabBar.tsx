import { BookOpenIcon, ChartColumnIcon, HouseIcon, ListChecksIcon, UserRoundIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

const TABS = [
  { icon: HouseIcon, label: 'Сегодня', active: true },
  { icon: ListChecksIcon, label: 'Программы' },
  { icon: BookOpenIcon, label: 'Справочник' },
  { icon: ChartColumnIcon, label: 'Статистика' },
  { icon: UserRoundIcon, label: 'Профиль' },
]

// Меню-остров: парит над контентом, подпись только у активного раздела — остальным хватает иконки
export const TabBar = () => (
  <nav
    className='pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]'
    aria-label='Разделы'
  >
    <ul className='bg-sb-sheet/85 border-sb-ink/10 pointer-events-auto flex items-center gap-1 rounded-full border p-1.5 backdrop-blur-(--blur-glass)'>
      {TABS.map(t => (
        <li key={t.label}>
          <button
            type='button'
            aria-label={t.label}
            aria-current={t.active ? 'page' : undefined}
            className={cn(
              'flex h-12 items-center justify-center gap-2 rounded-full',
              t.active ? 'bg-sb-ink text-sb-paper px-4' : 'text-sb-ink/55 w-12',
            )}
          >
            <t.icon
              className='size-5.5'
              strokeWidth={t.active ? 2.2 : 1.8}
              aria-hidden
            />
            {t.active && <span className='text-[14px] font-semibold tracking-[-0.02em]'>{t.label}</span>}
          </button>
        </li>
      ))}
    </ul>
  </nav>
)
