import { zodResolver } from '@hookform/resolvers/zod'
import { NEWS_SCREEN_OPTIONS, newsSchema, type NewsValues, useSendNews, useTestNews } from '@sportbot/api/entities/news'
import { SendIcon } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

import { applyFieldErrors } from '@/shared/lib/form'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SelectField } from '@/shared/ui/kit/SelectField'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput, SoftTextarea } from '@/shared/ui/kit/SoftField'
import { SoftFileDrop } from '@/shared/ui/kit/SoftFileDrop'

const EMPTY: NewsValues = { text: '', screen: 'home', screenText: '', linkText: '', linkUrl: '', image: null }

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
      <div className='px-gutter flex flex-col gap-4'>
        <Controller
          control={control}
          name='image'
          render={({ field }) => (
            <div className='flex flex-col gap-2'>
              <SoftFileDrop
                accept='image/jpeg,image/png,image/webp'
                title={field.value?.name ?? 'Добавить картинку'}
                hint={errors.image?.message ?? 'Необязательно, до 5 МБ'}
                onFile={field.onChange}
              />
              {field.value && <SoftButton onClick={() => field.onChange(null)}>Убрать картинку</SoftButton>}
            </div>
          )}
        />
        <Controller
          control={control}
          name='screen'
          render={({ field }) => (
            <SoftFieldBox
              label='Кнопка открывает'
              error={errors.screen?.message}
            >
              <SelectField
                ariaLabel='Кнопка открывает'
                options={NEWS_SCREEN_OPTIONS}
                value={field.value}
                onValueChange={field.onChange}
              />
            </SoftFieldBox>
          )}
        />
        <SoftFieldBox
          label='Подпись этой кнопки'
          hint='Пусто — «🚀 Открыть приложение»'
          error={errors.screenText?.message}
        >
          <SoftInput {...register('screenText')} />
        </SoftFieldBox>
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
