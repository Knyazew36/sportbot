import { CopyPlusIcon, PlusIcon } from 'lucide-react'

import { useState } from 'react'

import { useAdminTemplates, useReorderTemplates } from '@sportbot/api/entities/admin'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Tag } from '@/shared/ui/kit/Tag'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { COMPLEX_FORMS } from '../lib/complex-forms'
import { moved } from '../lib/moved'
import { FromProgramList } from './FromProgramList'
import { NewTemplateForm } from './NewTemplateForm'
import { OrderButtons } from './OrderButtons'
import { ProgramTagsBlock } from './ProgramTagsBlock'

// Шаблоны программ: тот же редактор, что у программ пользователя, плюс описание (frontend-tz, 14.2).
// Порядок здесь — порядок каталога; скрытые пользователи не видят
export const TemplatesTab = () => {
  const templates = useAdminTemplates()
  const reorder = useReorderTemplates()
  // Какая шторка открыта: новый шаблон с нуля или из своей программы
  const [sheet, setSheet] = useState<'new' | 'from-program' | null>(null)

  return (
    <Rise className='px-gutter flex flex-col gap-3'>
      <ProgramTagsBlock />
      <div className='mt-4 flex flex-wrap items-center justify-between gap-3'>
        <Text
          size='xs'
          className='text-sb-ink/55 px-2'
        >
          Шаблонов: {templates.data?.length ?? '—'}
        </Text>
        <div className='flex gap-2'>
          <SoftButton
            variant='tonal'
            onClick={() => setSheet('from-program')}
          >
            <CopyPlusIcon aria-hidden />
            Из моей
          </SoftButton>
          <SoftButton
            variant='primary'
            onClick={() => setSheet('new')}
          >
            <PlusIcon aria-hidden />
            Новый
          </SoftButton>
        </div>
      </div>
      <QueryScreen
        query={templates}
        className=''
        isEmpty={list => list.length === 0}
        empty={{ title: 'Шаблонов нет', description: 'Создай первый и покажи его в каталоге.' }}
      >
        {list => (
          <RowGroup>
            {list.map((t, i) => (
              <Row
                key={t.id}
                to={buildPath(ROUTES.ADMIN_TEMPLATE, { templateId: t.id })}
                title={t.name}
                meta={[
                  t.tags.map(tag => tag.name).join(', '),
                  t.complexes.map(c => c.name).join(', ') || pluralize(t.complexes.length, COMPLEX_FORMS),
                ]
                  .filter(Boolean)
                  .join(' — ')}
                chevron
              >
                <div className='pointer-events-auto flex flex-wrap items-center gap-2'>
                  <OrderButtons
                    label={t.name}
                    index={i}
                    count={list.length}
                    pending={reorder.isPending}
                    onMove={shift =>
                      reorder.mutate(
                        moved(
                          list.map(x => x.id),
                          i,
                          shift,
                        ),
                      )
                    }
                  />
                  {!t.isPublished && <Tag>скрыт</Tag>}
                </div>
              </Row>
            ))}
          </RowGroup>
        )}
      </QueryScreen>

      <Sheet
        open={sheet !== null}
        onOpenChange={open => !open && setSheet(null)}
      >
        <SheetContent fullHeight={sheet === 'from-program'}>
          {sheet === 'new' && (
            <>
              <SheetHeader>
                <SheetTitle>Новый шаблон</SheetTitle>
                <SheetDescription>Появится скрытым — покажешь в каталоге, когда соберёшь.</SheetDescription>
              </SheetHeader>
              <NewTemplateForm />
            </>
          )}
          {sheet === 'from-program' && (
            <>
              <SheetHeader>
                <SheetTitle>Шаблон из моей программы</SheetTitle>
                <SheetDescription>
                  Состав скопируется в скрытый шаблон, твоя программа останется как есть. Черновики упражнений в шаблон
                  не попадут — сначала их должна одобрить модерация.
                </SheetDescription>
              </SheetHeader>
              <FromProgramList />
            </>
          )}
        </SheetContent>
      </Sheet>
    </Rise>
  )
}
