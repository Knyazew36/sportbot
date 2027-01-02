import { Trash2Icon } from 'lucide-react'

import { useDeleteVacuumSession, useVacuumHistory } from '@sportbot/api/entities/vacuum'
import { formatDate } from '@/shared/lib/format'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Text } from '@/shared/ui/kit/Typography'

import { sessionSummary } from './history-text'

// История занятий. Удаление нужно, чтобы ошибочная запись не шла в зачёт следующего уровня
export const VacuumHistory = () => {
  const history = useVacuumHistory()
  const remove = useDeleteVacuumSession()

  return (
    <QueryScreen query={history}>
      {({ pages }) => (
        <SoftSection
          title='История'
          aside={`записей: ${pages[0]?.meta?.total ?? 0}`}
        >
          <RowGroup>
            {pages.flatMap(page =>
              page.items.map(session => {
                const date = formatDate(session.date, 'EEEEEE, d MMM')
                return (
                  <Row
                    key={session.id}
                    className='pr-2 before:hidden'
                    title={<span className='inline-block first-letter:uppercase'>{date}</span>}
                    meta={sessionSummary(session)}
                    trail={
                      <ConfirmAction
                        title='Удалить занятие?'
                        description='Оно пропадёт из истории и графика и не будет учитываться при подборе уровня.'
                        confirmLabel='Удалить'
                        onConfirm={() => remove.mutateAsync(session.id)}
                        trigger={
                          <SoftButton
                            variant='tonal'
                            size='icon'
                            aria-label={`Удалить занятие: ${date}`}
                          />
                        }
                      >
                        <Trash2Icon aria-hidden />
                      </ConfirmAction>
                    }
                  >
                    <Text
                      size='xs'
                      className='text-sb-ink tabular-nums'
                    >
                      {session.holds.join(' · ')} с
                    </Text>
                  </Row>
                )
              }),
            )}
          </RowGroup>
          <LoadMore query={history} />
        </SoftSection>
      )}
    </QueryScreen>
  )
}
