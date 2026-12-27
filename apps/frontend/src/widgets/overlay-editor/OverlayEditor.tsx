import { zodResolver } from '@hookform/resolvers/zod'
import { COMPOSITIONS, LOWER_THIRD_SECONDS, type LowerThirdProps } from '@sportbot/render-contract'
import { useForm } from 'react-hook-form'

import { renderPropsSchema } from '@sportbot/api/entities/render'
import { FILL_OPTIONS, secondsOptions } from '@/features/render-video'
import { usePaletteChoice } from '@/shared/lib/hooks/use-palette'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { VideoFiles } from '@/widgets/video-files'
import { VideoPreview } from '@/widgets/video-preview/VideoPreview'

const COMPOSITION = 'lower-third'
const { example } = COMPOSITIONS[COMPOSITION]

const SECONDS = secondsOptions(LOWER_THIRD_SECONDS)

type OverlayEditorProps = {
  /** Текст, с которым форма открывается: например, название и план упражнения. Нет — пример из контракта */
  initial?: Partial<Pick<LowerThirdProps, 'title' | 'subtitle'>>
}

// Плашка упражнения для своего видео: текст правится тут же, превью — та же вёрстка, что в ролике.
// Начальные значения читаются при монтировании: для другого упражнения монтируем заново (key)
export const OverlayEditor = ({ initial }: OverlayEditorProps) => {
  const [palette] = usePaletteChoice()
  const form = useForm<LowerThirdProps>({
    resolver: zodResolver(renderPropsSchema(COMPOSITION)),
    defaultValues: { ...example, ...initial, fill: palette === 'rose' ? 'rose' : 'mint' },
  })
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form
  const values = watch()

  return (
    <div className='flex flex-col gap-4'>
      <VideoPreview
        compositionId={COMPOSITION}
        props={values}
      />
      <SoftFieldBox
        label='Название'
        error={errors.title?.message}
      >
        <SoftInput {...register('title')} />
      </SoftFieldBox>
      <SoftFieldBox
        label='Подпись'
        error={errors.subtitle?.message}
      >
        <SoftInput
          placeholder='4 подхода × 10 повторов'
          {...register('subtitle')}
        />
      </SoftFieldBox>
      <SoftTabs
        ariaLabel='Цвет'
        options={FILL_OPTIONS}
        value={values.fill}
        onValueChange={fill => setValue('fill', fill)}
        stretch
      />
      <SoftTabs
        ariaLabel='Длина ролика'
        options={SECONDS}
        value={String(values.seconds)}
        onValueChange={seconds => setValue('seconds', Number(seconds) as LowerThirdProps['seconds'])}
        stretch
      />
      <VideoFiles
        compositionId={COMPOSITION}
        form={form}
      />
    </div>
  )
}
