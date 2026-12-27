import { useCatalog } from '@sportbot/api/entities/program'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { LibraryIcon, ListIcon, PlusIcon } from 'lucide-react'

import { useCreateBlankProgram } from '@/features/create-program/useCreateBlankProgram'
import { ROUTES } from '@/shared/config/paths'
import { PROGRAM_FORMS } from '@/shared/lib/plural-forms'
import { NavTile } from '@/shared/ui/kit/NavTile'
import { SectionHead } from '@/shared/ui/kit/SectionHead'

type SwitchProgramProps = {
  /** Сколько программ, кроме активной; нет других — плитка «Мои программы» не нужна */
  otherCount: number
  hasActive: boolean
}

// Три пути к другой программе: свои, готовые, с нуля. Списков здесь нет, чтобы главным на экране оставалась
// активная программа
export const SwitchProgram = ({ otherCount, hasActive }: SwitchProgramProps) => {
  // Те же фильтры, что у каталога без выбора: запросы общие, и каталог откроется сразу
  const catalog = useCatalog({ scope: 'all', tagIds: [], search: '' })
  const blank = useCreateBlankProgram()
  const catalogCount = catalog.data ? catalog.data.templates.length + catalog.data.users.length : null

  return (
    <section className='flex min-w-0 flex-col gap-3'>
      <SectionHead title={hasActive ? 'Сменить программу' : 'Выбрать программу'} />
      <div className='px-gutter grid grid-cols-2 gap-2.5'>
        {otherCount > 0 && (
          <NavTile
            icon={ListIcon}
            to={ROUTES.PROGRAMS_MINE}
            title='Мои программы'
            summary={hasActive ? 'включить другую' : 'включить одну из них'}
            badge={otherCount}
          />
        )}
        <NavTile
          icon={LibraryIcon}
          to={ROUTES.PROGRAM_TEMPLATES}
          title='Готовые программы'
          summary={
            catalogCount ? `${pluralize(catalogCount, PROGRAM_FORMS)}, поиск и фильтры` : 'каталог с поиском и фильтрами'
          }
        />
        <NavTile
          icon={PlusIcon}
          onClick={() => !blank.isPending && void blank.create()}
          title='Собрать свою'
          summary='с чистого листа'
          // Третья плитка — на всю ширину, чтобы не висела в половине ряда
          layout={otherCount > 0 ? 'row' : 'tile'}
          className={otherCount > 0 ? 'col-span-2' : undefined}
        />
      </div>
    </section>
  )
}
