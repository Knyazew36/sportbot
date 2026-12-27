import { zodResolver } from '@hookform/resolvers/zod'
import { PauseIcon } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'

import { useEndPause, useStartPause } from '@sportbot/api/entities/pause'
import { type PauseInput, pauseSchema, type Profile } from '@sportbot/api/entities/profile'
import { applyFieldErrors } from '@/shared/lib/form'
import { formatDate } from '@/shared/lib/format'
import { Banner } from '@/shared/ui/kit/Banner'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

import { TermFields } from './TermFields'

const PauseForm = () => {
  const start = useStartPause()
  const {
    control,
    handleSubmit,
    register,
    setValue,
    setError,
    formState: { errors },
  } = useForm<PauseInput, unknown, string | null>({
    resolver: zodResolver(pauseSchema),
    defaultValues: { term: 'date', endDate: '' },
  })
  const term = useWatch({ control, name: 'term' })

  return (
    <Tile>
      <form
        className='flex flex-col gap-3'
        onSubmit={handleSubmit(endDate => start.mutateAsync(endDate).catch(error => applyFieldErrors(error, setError)))}
      >
        <Text
          size='sm'
          className='text-sb-ink/70'
        >
          Бот замолчит, а серия не сгорит — например, на время отпуска или болезни.
        </Text>
        <TermFields
          term={term}
          onTermChange={v => setValue('term', v)}
          dateProps={register('endDate')}
          error={errors.endDate}
          dateLabel='Дата окончания паузы'
        />
        <SoftButton
          type='submit'
          variant='tonal'
          size='lg'
          disabled={start.isPending}
        >
          <PauseIcon aria-hidden />
          Поставить паузу
        </SoftButton>
      </form>
    </Tile>
  )
}

// Пауза «до даты» или «до отмены», снять досрочно (frontend-tz, 13.3)
export const PauseSection = ({ profile, title }: { profile: Profile; title?: string }) => {
  const end = useEndPause()
  const { pause } = profile

  return (
    <SoftSection
      title={title}
      aside='серия сохраняется'
    >
      {pause ? (
        <Banner
          tone='warn'
          icon={PauseIcon}
          action={{
            label: pause.expired ? 'Вернуться' : 'Снять',
            disabled: end.isPending,
            onClick: () => end.mutate(),
          }}
        >
          {pause.expired ? 'Пауза закончилась' : 'На паузе'}{' '}
          {pause.endDate ? `до ${formatDate(pause.endDate, 'd MMMM')}` : 'до отмены'}
        </Banner>
      ) : (
        <PauseForm />
      )}
    </SoftSection>
  )
}
