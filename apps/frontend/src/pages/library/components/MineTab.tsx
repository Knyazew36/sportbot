import {
  type CatalogKind,
  ENTRY_STATE_LABEL,
  type EntryState,
  entryState,
  type MyEntry,
  useMyEntries,
  usePublishEntry,
} from '@sportbot/api/entities/catalog'
import { SendIcon } from 'lucide-react'

import { useState } from 'react'

import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Text } from '@/shared/ui/kit/Typography'

const KIND_OPTIONS = [
  { value: 'exercise', label: 'Упражнения' },
  { value: 'stretch', label: 'Растяжки' },
] as const

const STATE_HINT: Partial<Record<EntryState, string>> = {
  PRIVATE: 'видна только тебе',
  PENDING: 'ждёт администратора',
  UNPUBLISHED: 'у тебя остаётся',
}

// Опубликовать можно личную, отклонённую и снятую — заявка уходит заново
const CAN_PUBLISH: EntryState[] = ['PRIVATE', 'REJECTED', 'UNPUBLISHED']

const entryPath = (e: MyEntry) =>
  e.kind === 'exercise'
    ? buildPath(ROUTES.EXERCISE, { exerciseId: e.id })
    : buildPath(ROUTES.STRETCH, { stretchId: e.id })

// Вкладка «Мои»: свои записи и их публикация в общий справочник (frontend-tz, 11.5)
export const MineTab = () => {
  const [kind, setKind] = useState<CatalogKind>('exercise')
  const entries = useMyEntries(kind)
  const publish = usePublishEntry()

  return (
    <div className='px-gutter flex flex-col gap-4'>
      <SoftTabs<CatalogKind>
        ariaLabel='Мои записи'
        options={KIND_OPTIONS}
        value={kind}
        onValueChange={setKind}
        size='sm'
      />
      <QueryScreen
        query={entries}
        className=''
      >
        {data =>
          data.pages[0]?.items?.length ? (
            <>
              <RowGroup>
                {data.pages
                  .flatMap(page => page.items ?? [])
                  .map(e => {
                    const state = entryState(e)
                    const hint = STATE_HINT[state]
                    const canPublish = CAN_PUBLISH.includes(state)
                    const reason = state !== 'PUBLISHED' ? e.reason : null
                    return (
                      <Row
                        key={e.id}
                        title={e.name}
                        meta={[ENTRY_STATE_LABEL[state], hint, formatDate(e.createdAt, 'd MMMM')].filter(Boolean).join(', ')}
                        to={entryPath(e)}
                      >
                        {(reason || canPublish) && (
                          <div className='flex flex-col items-start gap-2'>
                            {reason && <Text size='sm'>«{reason}»</Text>}
                            {canPublish && (
                              <SoftButton
                                variant='tonal'
                                size='sm'
                                disabled={publish.isPending}
                                onClick={() => publish.mutate({ kind: e.kind, id: e.id })}
                              >
                                <SendIcon aria-hidden />
                                Опубликовать
                              </SoftButton>
                            )}
                          </div>
                        )}
                      </Row>
                    )
                  })}
              </RowGroup>
              <LoadMore query={entries} />
            </>
          ) : (
            <SoftEmpty
              title={kind === 'exercise' ? 'Своих упражнений нет' : 'Своих растяжек нет'}
              // Кнопка добавления — в подвале вкладки, здесь её не дублируем
              description='Не нашёл нужное в справочнике — добавь своё кнопкой ниже. Оно сразу доступно тебе.'
            />
          )
        }
      </QueryScreen>
    </div>
  )
}
