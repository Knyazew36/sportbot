import { ArrowRightIcon, PlusIcon } from 'lucide-react'
import { useNavigate } from 'react-router'

import { addedText, type Program, catalogSourceOf, useTakeTemplate } from '@sportbot/api/entities/program'
import { catalogItemPath } from './catalog-item-path'
import { toAssetUrl } from '@/shared/api'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { Tag } from '@/shared/ui/kit/Tag'
import { Text } from '@/shared/ui/kit/Typography'
import { EXERCISE_FORMS, WORKOUT_FORMS } from '@/shared/lib/plural-forms'

/** Тегов на карточке: остальные видно на странице программы */
const CARD_TAGS = 3

// Программа каталога: название, автор, теги и «Взять». Тап по карточке открывает программу. Уже взятую —
// открывает свою копию: второй раз берут со страницы программы, а не случайным нажатием здесь.
// Свою программу не берут — её открывают
export const TemplateCard = ({ template: t }: { template: Program }) => {
  const take = useTakeTemplate()
  const navigate = useNavigate()
  const exercises = t.complexes.reduce((sum, c) => sum + c.exercises.length, 0)
  const openId = t.mine ? t.id : t.takenProgramId
  const counts = [
    pluralize(t.complexes.length, WORKOUT_FORMS),
    pluralize(exercises, EXERCISE_FORMS),
    t.addedCount > 0 ? addedText(t.addedCount) : null,
    // Взятую не подписываем: и так видно по кнопке «Открыть»
    t.mine ? 'твоя' : null,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <RowGroup>
      <Row
        title={t.name}
        to={catalogItemPath(t.id, catalogSourceOf(t))}
        chevron={false}
        meta={
          <span className='flex min-w-0 flex-col gap-2 pt-1'>
            {t.author && (
              <span className='flex min-w-0 items-center gap-2'>
                <PersonAvatar
                  name={t.author.name}
                  src={toAssetUrl(t.author.avatarUrl)}
                  size='xs'
                />
                <Text
                  as='span'
                  size='sm'
                  className='truncate'
                >
                  {t.author.name}
                </Text>
              </span>
            )}
            {t.description && (
              <Text
                as='span'
                size='sm'
                className='text-sb-ink/70 line-clamp-5 wrap-break-word'
              >
                {t.description}
              </Text>
            )}
            {t.tags.length > 0 && (
              <span className='flex flex-wrap gap-1.5'>
                {t.tags.slice(0, CARD_TAGS).map(tg => (
                  <Tag key={tg.id}>{tg.name}</Tag>
                ))}
              </span>
            )}
          </span>
        }
      >
        <div className='flex items-end justify-between gap-3'>
          <Text
            as='span'
            size='xs'
            className='text-sb-ink/55 min-w-0'
          >
            {counts}
          </Text>
          {openId != null ? (
            <SoftLink
              to={buildPath(ROUTES.PROGRAM, { programId: openId })}
              size='sm'
              className='shrink-0'
            >
              Открыть
              <ArrowRightIcon aria-hidden />
            </SoftLink>
          ) : (
            <SoftButton
              variant='primary'
              size='sm'
              className='shrink-0'
              disabled={take.isPending}
              onClick={() =>
                take.mutate(t.id, {
                  onSuccess: copy => navigate(buildPath(ROUTES.PROGRAM, { programId: copy.id })),
                })
              }
            >
              <PlusIcon aria-hidden />
              Взять
            </SoftButton>
          )}
        </div>
      </Row>
    </RowGroup>
  )
}
