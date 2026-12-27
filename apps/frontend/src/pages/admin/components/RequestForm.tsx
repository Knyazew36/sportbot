import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon } from 'lucide-react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { useState } from 'react'

import {
  type AdminRequest,
  moderationSchema,
  type ModerationValues,
  useApproveRequest,
  useDuplicateRequest,
  useRejectRequest,
} from '@sportbot/api/entities/admin'
import { ROUTES } from '@/shared/config/paths'
import { applyFieldErrors } from '@/shared/lib/form'
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { StickyFooter } from '@/shared/ui/kit/Screen'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Text } from '@/shared/ui/kit/Typography'
import { CatalogRow } from '@/widgets/catalog/CatalogRow'
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet'

import { OUTCOME_HINT, OUTCOMES } from '../lib/moderation'
import { RequestEditFields } from './RequestEditFields'
import { RequestSummary } from './RequestSummary'

const BACK = `${ROUTES.ADMIN}?tab=moderation`
const FORM_ID = 'moderation'

export const RequestForm = ({ request }: { request: AdminRequest }) => {
  const navigate = useNavigate()
  const approve = useApproveRequest()
  const duplicate = useDuplicateRequest()
  const reject = useRejectRequest()
  const entry = request.entry
  // Похожая запись в шторке: сравнить с заявкой, не уходя с экрана
  const [preview, setPreview] = useState<AdminRequest['similar'][number] | null>(null)
  const {
    control,
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ModerationValues>({
    resolver: zodResolver(moderationSchema),
    defaultValues: {
      outcome: 'approve',
      reason: '',
      targetId: null,
      name: entry?.name ?? '',
      text: entry?.text ?? '',
      imagePath: null,
      equipment: null,
      weightMode: null,
      jointIds: [],
    },
  })
  const [outcome, targetId] = useWatch({ control, name: ['outcome', 'targetId'] })
  const pending = approve.isPending || duplicate.isPending || reject.isPending

  const submitLabel =
    request.outcome !== 'PENDING' ? 'Заявка уже разобрана' : OUTCOMES.find(o => o.value === outcome)?.label

  const submit = handleSubmit(v => {
    const reason = v.reason || undefined
    const done = () => navigate(BACK, { replace: true })
    const request$ =
      v.outcome === 'reject'
        ? reject.mutateAsync({ id: request.id, reason: v.reason })
        : v.outcome === 'duplicate'
          ? duplicate.mutateAsync({ id: request.id, targetId: v.targetId!, reason })
          : approve.mutateAsync({
              id: request.id,
              reason,
              ...(v.outcome === 'edit' && {
                name: v.name !== entry?.name ? v.name : undefined,
                text: v.text || undefined,
                imagePath: v.imagePath ?? undefined,
                equipment: v.equipment ?? undefined,
                weightMode: v.weightMode ?? undefined,
                jointIds: v.jointIds,
              }),
            })
    return request$.then(done).catch(error => applyFieldErrors(error, setError))
  })

  return (
    <>
      <RequestSummary request={request} />

      <SoftSection
        title='Похожие в справочнике'
        aside={request.similar.length > 0 ? 'возможный дубль' : undefined}
      >
        {request.similar.length === 0 ? (
          <Text
            size='sm'
            className='text-sb-ink/55 px-2'
          >
            Похожих записей нет.
          </Text>
        ) : (
          <RowGroup>
            {request.similar.map(x => (
              <CatalogRow
                key={x.id}
                name={x.name}
                imageUrl={null}
                meta='запись справочника'
                onClick={() => setPreview(x)}
                selected={outcome === 'duplicate' && targetId === x.id}
                trail={
                  outcome === 'duplicate' && (
                    <SoftButton
                      variant={targetId === x.id ? 'primary' : 'tonal'}
                      size='sm'
                      className='h-11'
                      aria-pressed={targetId === x.id}
                      onClick={() => setValue('targetId', x.id, { shouldValidate: true })}
                    >
                      {targetId === x.id ? 'Выбрана' : 'Это она'}
                    </SoftButton>
                  )
                }
              />
            ))}
          </RowGroup>
        )}
      </SoftSection>

      <ExerciseSheet
        exercise={preview}
        kind={request.kind}
        onOpenChange={open => !open && setPreview(null)}
        action={
          preview && (
            <SoftButton
              variant='primary'
              size='lg'
              className='w-full'
              disabled={request.outcome !== 'PENDING'}
              onClick={() => {
                setValue('outcome', 'duplicate')
                setValue('targetId', preview.id, { shouldValidate: true })
                setPreview(null)
              }}
            >
              {outcome === 'duplicate' && targetId === preview.id ? 'Уже выбрана дублем' : 'Это она — дубль'}
            </SoftButton>
          )
        }
      />

      <form
        id={FORM_ID}
        className='contents'
        onSubmit={submit}
      >
        <SoftSection title='Исход'>
          <Controller
            control={control}
            name='outcome'
            render={({ field }) => (
              <ChoiceGroup
                aria-label='Исход'
                columns={2}
              >
                {OUTCOMES.map(o => (
                  <ChoiceTile
                    key={o.value}
                    title={o.label}
                    selected={field.value === o.value}
                    onSelect={() => field.onChange(o.value)}
                    className='min-h-20'
                  />
                ))}
              </ChoiceGroup>
            )}
          />
          <Text
            size='sm'
            className='text-sb-ink/70 px-2'
          >
            {OUTCOME_HINT[outcome]}
          </Text>
          <ErrorText errors={errors.targetId} />
          <SoftFieldBox
            label={outcome === 'reject' ? 'Причина для автора' : 'Причина для автора, необязательно'}
            error={errors.reason?.message}
          >
            <SoftInput
              placeholder={
                outcome === 'reject' ? 'Например: это самомассаж, а не растяжка' : 'Коротко, придёт сообщением от бота'
              }
              maxLength={200}
              {...register('reason')}
            />
          </SoftFieldBox>
        </SoftSection>

        {outcome === 'edit' && (
          <RequestEditFields
            request={request}
            control={control}
            register={register}
            setValue={setValue}
            errors={errors}
          />
        )}
      </form>

      <StickyFooter className='block'>
        {outcome === 'reject' ? (
          <SoftButton
            type='submit'
            form={FORM_ID}
            variant='danger'
            size='lg'
            className='w-full'
            disabled={pending || request.outcome !== 'PENDING'}
          >
            {submitLabel}
          </SoftButton>
        ) : (
          <KeyButton
            type='submit'
            form={FORM_ID}
            icon={CheckIcon}
            disabled={pending || request.outcome !== 'PENDING'}
          >
            {submitLabel}
          </KeyButton>
        )}
      </StickyFooter>
    </>
  )
}
