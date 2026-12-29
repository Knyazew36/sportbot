import { zodResolver } from '@hookform/resolvers/zod'
import { newsSchema, type NewsValues, useSendNews, useTestNews } from '@sportbot/api/entities/news'
import { SendIcon } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

import { applyFieldErrors } from '@/shared/lib/form'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput, SoftTextarea } from '@/shared/ui/kit/SoftField'
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch'

const EMPTY: NewsValues = { text: '', openApp: true, linkText: '', linkUrl: '' }

// Сообщение бота всем подписанным; сначала проба себе, рассылка — после подтверждения
export const NewsForm = ({ audience }: { audience?: number }) => {
  const test = useTestNews()
  const send = useSendNews()
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<NewsValues>({ resolver: zodResolver(newsSchema), defaultValues: EMPTY })
  const busy = test.isPending || send.isPending

  // Ошибки сервера показываем под полями: тост для них выключен
  const onTest = handleSubmit(values => test.mutateAsync(values).catch(error => applyFieldErrors(error, setError)))

  const sendAll = () =>
    handleSubmit(async values => {
      try {
        await send.mutateAsync(values)
        reset(EMPTY)
      } catch (error) {
        applyFieldErrors(error, setError)
      }
    })()

  return (
    <form
      className='flex flex-col gap-4'
      onSubmit={onTest}
    >
      <div className='px-gutter flex flex-col gap-4'>
        <SoftFieldBox
          label='Текст'
          error={errors.text?.message}
        >
          <SoftTextarea {...register('text')} />
        </SoftFieldBox>
      </div>
      <RowGroup>
        <Row
          title='Кнопка «Открыть приложение»'
          htmlFor='news-open-app'
          trail={
            <Controller
              control={control}
              name='openApp'
              render={({ field }) => (
                <SoftSwitch
                  id='news-open-app'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          }
        />
      </RowGroup>
      <div className='px-gutter flex flex-col gap-4'>
        <SoftFieldBox
          label='Своя кнопка'
          hint='Необязательно: например, «Подписаться на канал»'
          error={errors.linkText?.message}
        >
          <SoftInput {...register('linkText')} />
        </SoftFieldBox>
        <SoftFieldBox
          label='Ссылка кнопки'
          error={errors.linkUrl?.message}
        >
          <SoftInput
            placeholder='https://t.me/…'
            inputMode='url'
            {...register('linkUrl')}
          />
        </SoftFieldBox>
        <SoftButton
          type='submit'
          disabled={busy}
        >
          Прислать мне на пробу
        </SoftButton>
        <ConfirmAction
          trigger={
            <KeyButton
              type='button'
              icon={SendIcon}
              disabled={busy || !audience}
            >
              Разослать всем
            </KeyButton>
          }
          title='Разослать всем?'
          description={`Получателей: ${audience ?? 0}. Отменить отправку будет нельзя.`}
          confirmLabel='Разослать'
          confirmVariant='default'
          onConfirm={sendAll}
        >
          Разослать всем
        </ConfirmAction>
      </div>
    </form>
  )
}
