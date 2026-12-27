import { useTemplates } from '@sportbot/api/entities/program'
import { ROUTES } from '@/shared/config/paths'
import { Rail } from '@/shared/ui/kit/Rail'
import { SectionHead } from '@/shared/ui/kit/SectionHead'

import { TemplateTile } from '@/widgets/program-templates/TemplateTile'

/** Сколько шаблонов в ленте: остальное — в каталоге с фильтрами */
const PICKS = 6

// «Подобрать программу»: первые шаблоны каталога лентой, чтобы было видно — программ много и можно
// выбрать под себя. Фильтры живут в каталоге: ряды чипов здесь превратили бы страницу в простыню.
// Уже взятые шаблоны не показываем: они и так в «Моих программах» выше
export const CatalogPicks = ({ title }: { title: string }) => {
  const templates = useTemplates()
  const picks = templates.data?.filter(t => t.takenProgramId == null).slice(0, PICKS) ?? []
  if (!picks.length) return null

  return (
    <section className='flex min-w-0 flex-col gap-3'>
      <SectionHead
        title={title}
        action={{ label: 'Весь каталог', to: ROUTES.PROGRAM_TEMPLATES }}
      />
      <Rail>
        {picks.map(t => (
          <TemplateTile
            key={t.id}
            template={t}
          />
        ))}
      </Rail>
    </section>
  )
}
