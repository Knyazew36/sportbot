import { PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'

import { useState } from 'react'

import {
  type AdminProgramTag,
  type AdminProgramTagGroup,
  useDeleteProgramTag,
  useDeleteProgramTagGroup,
  useProgramTagGroups,
  useReorderProgramTagGroups,
  useReorderProgramTags,
} from '@sportbot/api/entities/admin'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Text, Title } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { moved } from '../lib/moved'
import { OrderButtons } from './OrderButtons'
import { TagForm } from './TagForm'
import { TagGroupForm } from './TagGroupForm'

type Editing = { kind: 'tag'; tag?: AdminProgramTag } | { kind: 'group'; group?: AdminProgramTagGroup } | null

// Теги шаблонов по группам: каждая группа — ряд чипов в каталоге и на шаге программы онбординга.
// Порядок групп здесь — порядок рядов, порядок тегов в группе — порядок чипов
export const ProgramTagsBlock = () => {
  const groups = useProgramTagGroups()
  const reorderGroups = useReorderProgramTagGroups()
  const reorderTags = useReorderProgramTags()
  const removeGroup = useDeleteProgramTagGroup()
  const removeTag = useDeleteProgramTag()
  const [editing, setEditing] = useState<Editing>(null)

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex items-center justify-between gap-3'>
        <Text
          size='xs'
          className='text-sb-ink/55 px-2'
        >
          Групп тегов: {groups.data?.length ?? '—'}
        </Text>
        <div className='flex gap-2'>
          <SoftButton
            variant='tonal'
            onClick={() => setEditing({ kind: 'group' })}
          >
            <PlusIcon aria-hidden />
            Группа
          </SoftButton>
          <SoftButton
            variant='tonal'
            disabled={!groups.data?.length}
            onClick={() => setEditing({ kind: 'tag' })}
          >
            <PlusIcon aria-hidden />
            Тег
          </SoftButton>
        </div>
      </div>
      <QueryScreen
        query={groups}
        className=''
        isEmpty={list => list.length === 0}
        empty={{
          title: 'Групп нет',
          description: 'Добавь «Где занимаешься» с тегами «Дом» и «Зал» — пользователи смогут подбирать шаблоны.',
        }}
      >
        {list =>
          list.map((g, gi) => (
            <RowGroup key={g.id}>
              {/* Первая строка плитки — сама группа, под ней её теги */}
              <Row
                title={
                  <Title
                    as='h3'
                    size='md'
                  >
                    {g.name}
                  </Title>
                }
                meta={`${g.code}, ${pluralize(g.tags.length, ['тег', 'тега', 'тегов'])}`}
              >
                <div className='flex flex-wrap gap-2'>
                  <OrderButtons
                    label={g.name}
                    index={gi}
                    count={list.length}
                    pending={reorderGroups.isPending}
                    onMove={shift =>
                      reorderGroups.mutate(
                        moved(
                          list.map(x => x.id),
                          gi,
                          shift,
                        ),
                      )
                    }
                  />
                  <SoftButton
                    variant='tonal'
                    size='icon'
                    aria-label={`Изменить группу: ${g.name}`}
                    onClick={() => setEditing({ kind: 'group', group: g })}
                  >
                    <PencilIcon aria-hidden />
                  </SoftButton>
                  <ConfirmAction
                    trigger={
                      <SoftButton
                        variant='danger'
                        size='icon'
                        aria-label={`Удалить группу: ${g.name}`}
                      />
                    }
                    title={`Удалить группу «${g.name}»?`}
                    description='Удалить можно только пустую группу: сначала перенеси или удали её теги.'
                    confirmLabel='Удалить'
                    onConfirm={() => removeGroup.mutateAsync(g.id)}
                  >
                    <Trash2Icon aria-hidden />
                  </ConfirmAction>
                </div>
              </Row>
              {g.tags.map((t, i) => (
                <Row
                  key={t.id}
                  title={t.name}
                  meta={`${t.code}, ${pluralize(t.templateCount, ['шаблон', 'шаблона', 'шаблонов'])}`}
                >
                  <div className='flex flex-wrap gap-2'>
                    <OrderButtons
                      label={t.name}
                      index={i}
                      count={g.tags.length}
                      pending={reorderTags.isPending}
                      onMove={shift =>
                        reorderTags.mutate(
                          moved(
                            g.tags.map(x => x.id),
                            i,
                            shift,
                          ),
                        )
                      }
                    />
                    <SoftButton
                      variant='tonal'
                      size='icon'
                      aria-label={`Изменить: ${t.name}`}
                      onClick={() => setEditing({ kind: 'tag', tag: t })}
                    >
                      <PencilIcon aria-hidden />
                    </SoftButton>
                    <ConfirmAction
                      trigger={
                        <SoftButton
                          variant='danger'
                          size='icon'
                          aria-label={`Удалить: ${t.name}`}
                        />
                      }
                      title={`Удалить тег «${t.name}»?`}
                      description='Он пропадёт с шаблонов и из чипов. Сами шаблоны останутся.'
                      confirmLabel='Удалить'
                      onConfirm={() => removeTag.mutateAsync(t.id)}
                    >
                      <Trash2Icon aria-hidden />
                    </ConfirmAction>
                  </div>
                </Row>
              ))}
            </RowGroup>
          ))
        }
      </QueryScreen>

      <Sheet
        open={editing !== null}
        onOpenChange={open => !open && setEditing(null)}
      >
        <SheetContent>
          {editing?.kind === 'tag' && (
            <>
              <SheetHeader>
                <SheetTitle>{editing.tag ? 'Тег' : 'Новый тег'}</SheetTitle>
                <SheetDescription>Название видят пользователи на чипе, код нужен для импорта файлом.</SheetDescription>
              </SheetHeader>
              <TagForm
                key={editing.tag?.id ?? 'new'}
                tag={editing.tag}
                groups={groups.data ?? []}
                onDone={() => setEditing(null)}
              />
            </>
          )}
          {editing?.kind === 'group' && (
            <>
              <SheetHeader>
                <SheetTitle>{editing.group ? 'Группа тегов' : 'Новая группа'}</SheetTitle>
                <SheetDescription>
                  Группа — ряд чипов в каталоге: «Где», «Уровень», «Цель». Код попадает в ссылку фильтра.
                </SheetDescription>
              </SheetHeader>
              <TagGroupForm
                key={editing.group?.id ?? 'new'}
                group={editing.group}
                onDone={() => setEditing(null)}
              />
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
