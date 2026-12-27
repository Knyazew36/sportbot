import type { ReactNode } from 'react'

import type { Guide } from '@sportbot/api/entities/catalog/lib'
import { MistakeList } from '@/shared/ui/kit/MistakeList'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { StepList } from '@/shared/ui/kit/StepList'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

type CatalogGuideProps = {
  guide: Guide
  /** Заголовок блока шагов: «Техника» у упражнения, «Как делать» у растяжки */
  title: string
  /** Пояснение под шагами */
  note?: ReactNode
}

// Инструкция из справочника: описание, шаги и типичные ошибки. Пустые блоки не показываются
export const CatalogGuide = ({ guide, title, note }: CatalogGuideProps) => (
  <>
    {(guide.description || guide.steps.length > 0) && (
      <section className='flex flex-col gap-3'>
        <SectionHead title={title} />
        <div className='px-gutter'>
          <Tile className='flex flex-col gap-3'>
            {guide.description && <Text className='leading-relaxed'>{guide.description}</Text>}
            {guide.steps.length > 0 && <StepList items={guide.steps} />}
            {note}
          </Tile>
        </div>
      </section>
    )}
    {guide.mistakes.length > 0 && (
      <section className='flex flex-col gap-3'>
        <SectionHead title='Типичные ошибки' />
        <div className='px-gutter'>
          <Tile>
            <MistakeList items={guide.mistakes} />
          </Tile>
        </div>
      </section>
    )}
  </>
)
