import { ArrowRightIcon, UploadIcon } from 'lucide-react'

import { addedText, catalogSourceOf, type CatalogData, type Program } from '@sportbot/api/entities/program'
import { catalogItemPath } from '@/widgets/program-templates/catalog-item-path'
import { ROUTES } from '@/shared/config/paths'
import { Rail, RailItem } from '@/shared/ui/kit/Rail'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { Tile } from '@/shared/ui/kit/Tile'
import { Poster, Text, Title } from '@/shared/ui/kit/Typography'

import { TemplateCard } from '@/widgets/program-templates/TemplateCard'
import { TemplateTile } from '@/widgets/program-templates/TemplateTile'

import { byPopularity } from '../model/by-popularity'
import { CatalogHeading } from './CatalogHeading'

/** Мест в рейтинге */
const CHART = 5
/** Меньше — это не рейтинг, а пара случайных добавлений: плашку не показываем */
const CHART_MIN = 3
/** Программ в ленте «От сообщества»: дальше — весь список пользователей фильтром */
const COMMUNITY = 10

type CatalogShowcaseProps = {
  data: CatalogData
  /** «Все» у ленты сообщества: включить фильтр «от пользователей» */
  onShowCommunity: () => void
  /** «Весь рейтинг» под плашкой популярного: включить сортировку по популярности */
  onShowPopular: () => void
}

// Витрина без фильтров: рейтинг того, что берут чаще, лента программ пользователей (их видно сразу, а не за
// табом) и весь каталог карточками. Лента сообщества кончается приглашением опубликовать свою: так каталог растёт
export const CatalogShowcase = ({ data, onShowCommunity, onShowPopular }: CatalogShowcaseProps) => {
  const all = [...data.templates, ...data.users]
  const chart = byPopularity(all.filter(t => t.addedCount > 0)).slice(0, CHART)

  return (
    <>
      {chart.length >= CHART_MIN && (
        <PopularChart
          list={chart}
          onShowAll={onShowPopular}
        />
      )}

      <section className='flex min-w-0 flex-col gap-3'>
        <CatalogHeading
          title='От сообщества'
          aside='собрали другие, бери и правь под себя'
          action={data.users.length > COMMUNITY ? { label: 'Все', onClick: onShowCommunity } : undefined}
        />
        <Rail>
          {data.users.slice(0, COMMUNITY).map(t => (
            <TemplateTile
              key={t.id}
              template={t}
            />
          ))}
          <RailItem className='w-60'>
            <Tile
              to={ROUTES.PROGRAMS}
              tone='accent'
              className='flex min-h-40 flex-col justify-between gap-3'
            >
              <UploadIcon
                className='text-sb-blue size-5.5'
                aria-hidden
              />
              <Title
                as='span'
                size='md'
              >
                Собрал свою? Покажи другим
              </Title>
              <Text
                as='span'
                size='sm'
                className='text-sb-ink/55'
              >
                В редакторе программы — блок «Каталог».
              </Text>
              <Text
                as='span'
                size='sm'
                className='text-sb-blue flex items-center gap-1 font-medium'
              >
                к моим программам
                <ArrowRightIcon
                  className='size-4'
                  aria-hidden
                />
              </Text>
            </Tile>
          </RailItem>
        </Rail>
      </section>

      <section className='flex min-w-0 flex-col gap-3'>
        <CatalogHeading
          title='Все программы'
          aside={`${all.length} в каталоге`}
        />
        <div className='px-gutter flex flex-col gap-2.5'>
          {all.map(t => (
            <TemplateCard
              key={t.id}
              template={t}
            />
          ))}
        </div>
      </section>
    </>
  )
}

// Рейтинг — первым: социальное доказательство раньше фильтров, новичку проще начать с того, что уже взяли другие
const PopularChart = ({ list, onShowAll }: { list: Program[]; onShowAll: () => void }) => (
  <RowGroup
    title='Берут чаще всего'
    className='px-gutter'
  >
    {list.map((t, i) => (
      <Row
        key={t.id}
        to={catalogItemPath(t.id, catalogSourceOf(t))}
        lead={
          <Poster
            as='span'
            size='lg'
            numeric
            tone={i === 0 ? 'primary' : 'faint'}
          >
            {i + 1}
          </Poster>
        }
        title={t.name}
        meta={[addedText(t.addedCount), t.author?.name].filter(Boolean).join(', ')}
      />
    ))}
    <Row
      title='Весь рейтинг'
      onClick={onShowAll}
    />
  </RowGroup>
)
