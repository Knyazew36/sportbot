import { CheckIcon, PencilIcon, XIcon } from 'lucide-react'

import { useState } from 'react'

import { useApplyComplaint, useCloseComplaint, useComplaints } from '@sportbot/api/entities/admin'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { Tag } from '@/shared/ui/kit/Tag'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { ProposalDiff } from './ProposalDiff'
import { RejectComplaintSheet } from './RejectComplaintSheet'

type Rejecting = { id: number; entryName: string; isProposal: boolean }

// Жалобы и правки описаний: текст или «было → стало», запись, «применить» / «исправлено» или «отклонить» с причиной
// (frontend-tz, 14.4)
export const ComplaintsTab = () => {
  const complaints = useComplaints()
  const close = useCloseComplaint()
  const apply = useApplyComplaint()
  const [rejecting, setRejecting] = useState<Rejecting | null>(null)
  const busy = close.isPending || apply.isPending

  return (
    <div className='flex flex-col gap-2'>
      <QueryScreen
        query={complaints}
        isEmpty={data => !data.pages[0]?.items?.length}
        empty={{ title: 'Жалоб нет', description: 'Все разобраны.' }}
      >
        {data =>
          data.pages
            .flatMap(page => page.items ?? [])
            .map(c => {
              const isProposal = c.changes.length > 0
              return (
                <Rise
                  key={c.id}
                  className='px-gutter'
                >
                  <Tile className='flex flex-col gap-3'>
                    <div className='flex flex-wrap items-center gap-1.5'>
                      <Tag>{c.kind === 'exercise' ? 'упражнение' : 'растяжка'}</Tag>
                      {isProposal && <Tag tone='accent'>правка</Tag>}
                      <Text
                        as='span'
                        size='xs'
                        className='text-sb-ink/55'
                      >
                        {c.author ?? 'удалённый пользователь'}, {formatDate(c.createdAt, 'd MMM')}
                      </Text>
                    </div>
                    <Title
                      as='h3'
                      size='md'
                    >
                      {c.entryName}
                    </Title>
                    {isProposal && (
                      <ProposalDiff
                        changes={c.changes}
                        alt={c.entryName}
                      />
                    )}
                    {c.text && <Text className='bg-sb-ink/6 rounded-inner px-3 py-2'>{c.text}</Text>}
                    <div className='flex gap-2'>
                      <SoftButton
                        variant='primary'
                        className='flex-1'
                        disabled={busy}
                        onClick={() =>
                          isProposal ? apply.mutate(c.id) : close.mutate({ id: c.id, status: 'RESOLVED' })
                        }
                      >
                        <CheckIcon aria-hidden />
                        {isProposal ? 'Применить' : 'Исправлено'}
                      </SoftButton>
                      {c.entryId != null && (
                        <SoftLink
                          to={buildPath(ROUTES.ADMIN_CATALOG_ITEM, { kind: c.kind, itemId: c.entryId })}
                          variant='tonal'
                          size='icon'
                          className='size-12'
                          aria-label='Править запись'
                        >
                          <PencilIcon aria-hidden />
                        </SoftLink>
                      )}
                      <SoftButton
                        variant='danger'
                        size='icon'
                        className='size-12'
                        aria-label={isProposal ? 'Отклонить правку' : 'Отклонить жалобу'}
                        disabled={busy}
                        onClick={() => setRejecting({ id: c.id, entryName: c.entryName, isProposal })}
                      >
                        <XIcon aria-hidden />
                      </SoftButton>
                    </div>
                  </Tile>
                </Rise>
              )
            })
        }
      </QueryScreen>
      <div className='px-gutter'>
        <LoadMore query={complaints} />
      </div>
      <RejectComplaintSheet
        complaint={rejecting}
        onClose={() => setRejecting(null)}
      />
    </div>
  )
}
