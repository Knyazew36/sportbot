import { PencilIcon, Trash2Icon } from 'lucide-react'

import { useState } from 'react'

import {
  isPublishable,
  type Program,
  type ProgramListItem,
  useActivateProgram,
  useDeleteProgram,
  useProgram,
} from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { WORKOUT_FORMS } from '@/shared/lib/plural-forms'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { StatusFromMeta } from '@/shared/ui/kit/StatusBadge'
import { Text } from '@/shared/ui/kit/Typography'
import { ProgramPreviewSheet } from '@/widgets/program-preview/ProgramPreviewSheet'

import { PUBLICATION_STATUS } from '@/features/publish-program/publication-status'
import { PublishSheet } from '@/features/publish-program/PublishSheet'
import { ShowOthers } from '@/features/publish-program/ShowOthers'

type MyProgramsProps = {
  programs: ProgramListItem[]
  /** Кнопка удаления у каждой строки */
  deletable?: boolean
}

// Свои программы списком: строка открывает состав в шторке, оттуда — в редактор; неактивную включают одним нажатием,
// активная отмечена подписью
export const MyPrograms = ({ programs, deletable }: MyProgramsProps) => {
  const activate = useActivateProgram()
  // Строка пропадает из списка на глазах — тост лишний
  const remove = useDeleteProgram({ silent: true })
  const [openedId, setOpenedId] = useState<number | null>(null)
  const opened = useProgram(openedId ?? undefined)
  // Форма публикации открывается вместо шторки состава, а не поверх неё
  const [publishing, setPublishing] = useState<Program | null>(null)
  // Копии шаблона или чужой программы публиковать нельзя — у них в шторке только «Редактировать»
  const publishable = opened.data && isPublishable(opened.data) ? opened.data : null
  const openedItem = programs.find(p => p.id === openedId)
  if (!programs.length) return null

  return (
    <div className='px-gutter'>
      <RowGroup>
        {programs.map(p => {
          const source = p.fromFriend ? `от ${p.fromFriend}` : p.fromTemplate ? 'из каталога' : null
          return (
            <Row
              key={p.id}
              title={p.name}
              meta={[pluralize(p.complexCount, WORKOUT_FORMS), source].filter(Boolean).join(', ')}
              onClick={() => setOpenedId(p.id)}
            >
              <div className='flex flex-wrap items-center gap-2'>
                {p.active ? (
                  <Text
                    as='span'
                    size='xs'
                    className='text-sb-blue font-semibold'
                  >
                    активная
                  </Text>
                ) : (
                  <SoftButton
                    size='sm'
                    disabled={activate.isPending}
                    onClick={() => activate.mutate(p.id)}
                  >
                    Сделать активной
                  </SoftButton>
                )}
                {deletable && (
                  <ConfirmAction
                    trigger={
                      <SoftButton
                        variant='danger'
                        size='icon-sm'
                        className='ml-auto'
                        aria-label={`Удалить «${p.name}»`}
                      />
                    }
                    title='Удалить программу?'
                    description={`«${p.name}» и её тренировки пропадут. История тренировок сохранится.`}
                    confirmLabel='Удалить'
                    onConfirm={() => remove.mutateAsync(p.id)}
                  >
                    <Trash2Icon aria-hidden />
                  </ConfirmAction>
                )}
              </div>
            </Row>
          )
        })}
      </RowGroup>
      <ProgramPreviewSheet
        // Пока состав грузится, шапку берём из строки списка — шторка открывается сразу
        program={openedItem ? (opened.data ?? { name: openedItem.name, complexes: [] }) : null}
        loading={opened.isPending}
        onOpenChange={open => !open && setOpenedId(null)}
        note={
          publishable && (
            <span className='flex flex-col gap-2'>
              <StatusFromMeta meta={PUBLICATION_STATUS[publishable.publication]} />
              {publishable.rejectReason && (
                <Text
                  as='span'
                  className='text-sb-danger wrap-break-word'
                >
                  Причина: {publishable.rejectReason}
                </Text>
              )}
            </span>
          )
        }
        action={
          openedId != null && (
            <div className='flex flex-col gap-2'>
              <SoftLink
                to={buildPath(ROUTES.PROGRAM, { programId: openedId })}
                size='lg'
                className='w-full'
              >
                Редактировать
                <PencilIcon aria-hidden />
              </SoftLink>
              {opened.data && (
                <ShowOthers
                  program={opened.data}
                  size='lg'
                  onPublish={() => {
                    setPublishing(opened.data)
                    setOpenedId(null)
                  }}
                />
              )}
            </div>
          )
        }
      />
      {publishing && (
        <PublishSheet
          program={publishing}
          open
          onOpenChange={open => !open && setPublishing(null)}
        />
      )}
    </div>
  )
}
