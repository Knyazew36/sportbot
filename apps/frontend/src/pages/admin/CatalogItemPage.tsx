import { CheckIcon, EyeIcon, EyeOffIcon, Trash2Icon } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'

import {
  type AdminCatalogKind,
  useAdminExercise,
  useAdminStretch,
  useDeleteCatalogItem,
  usePublishCatalogItem,
  useSaveExercise,
  useSaveStretch,
  useUnpublishCatalogItem,
} from '@sportbot/api/entities/admin'
import { ROUTES } from '@/shared/config/paths'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { Text } from '@/shared/ui/kit/Typography'

import { ExerciseForm } from './components/ExerciseForm'
import { StretchForm } from './components/StretchForm'

const BACK = `${ROUTES.ADMIN}?tab=catalog`
const FORM_ID = 'catalog-item'

// Создание и правка записи справочника (frontend-tz, 14.1). itemId «new» — новая запись
const CatalogItemPage = () => {
  const params = useParams()
  const kind: AdminCatalogKind = params.kind === 'stretch' ? 'stretch' : 'exercise'
  const id = params.itemId === 'new' ? null : Number(params.itemId)
  const navigate = useNavigate()
  const exercise = useAdminExercise(kind === 'exercise' ? id : null)
  const stretch = useAdminStretch(kind === 'stretch' ? id : null)
  const saveExercise = useSaveExercise()
  const saveStretch = useSaveStretch()
  const remove = useDeleteCatalogItem()
  const unpublish = useUnpublishCatalogItem()
  const publish = usePublishCatalogItem()
  const item = kind === 'exercise' ? exercise.data : stretch.data
  const noun = kind === 'exercise' ? 'упражнение' : 'растяжка'
  const saving = saveExercise.isPending || saveStretch.isPending
  const done = () => navigate(BACK, { replace: true })

  const form =
    kind === 'exercise' ? (
      <QueryScreen
        query={id == null ? { ...exercise, data: null, isPending: false } : exercise}
      >
        {data => (
          <ExerciseForm
            exercise={data}
            formId={FORM_ID}
            onSave={values => saveExercise.mutateAsync({ id, ...values }).then(done)}
          />
        )}
      </QueryScreen>
    ) : (
      <QueryScreen query={id == null ? { ...stretch, data: null, isPending: false } : stretch}>
        {data => (
          <StretchForm
            stretch={data}
            formId={FORM_ID}
            onSave={values => saveStretch.mutateAsync({ id, ...values }).then(done)}
          />
        )}
      </QueryScreen>
    )

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={BACK}
          title={id == null ? 'Новая запись' : (exercise.data?.name ?? stretch.data?.name ?? 'Запись')}
          subtitle={noun}
        />
      }
      footer={
        <StickyFooter className='block'>
          <KeyButton
            type='submit'
            form={FORM_ID}
            icon={CheckIcon}
            disabled={saving}
          >
            Сохранить
          </KeyButton>
        </StickyFooter>
      }
      className='gap-8 pt-4'
    >
      {form}
      {id != null && item && (
        <Rise className='px-gutter flex flex-col gap-2'>
          <Text
            size='sm'
            className='text-sb-ink/55 px-2'
          >
            {item.status === 'CATALOG' ? 'В общем справочнике' : 'Не в справочнике — видна только автору'}
            {item.author ? `, автор: ${item.author}` : ''}
          </Text>
          {item.status === 'CATALOG' ? (
            <ConfirmAction
              trigger={
                <SoftButton
                  variant='tonal'
                  className='w-full'
                />
              }
              title='Снять с публикации?'
              description='Запись пропадёт из справочника. У автора она останется личной, а там, где её уже поставили, останется по ссылке.'
              confirmLabel='Снять'
              onConfirm={() => unpublish.mutateAsync({ kind, id })}
            >
              <EyeOffIcon aria-hidden />
              Снять с публикации
            </ConfirmAction>
          ) : (
            <SoftButton
              variant='tonal'
              className='w-full'
              disabled={publish.isPending}
              onClick={() => publish.mutate({ kind, id })}
            >
              <EyeIcon aria-hidden />
              Вернуть в справочник
            </SoftButton>
          )}
          <ConfirmAction
            trigger={
              <SoftButton
                variant='danger'
                className='w-full'
              />
            }
            title='Удалить запись?'
            description='Если запись стоит в чьих-то программах или тренировках, удалить не выйдет — тогда сними её с публикации.'
            confirmLabel='Удалить'
            onConfirm={() => remove.mutateAsync({ kind, id }).then(done)}
          >
            <Trash2Icon aria-hidden />
            Удалить запись
          </ConfirmAction>
        </Rise>
      )}
    </Screen>
  )
}

export default CatalogItemPage
