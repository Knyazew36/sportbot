import { DicesIcon } from 'lucide-react'

import { useMuscles } from '@sportbot/api/entities/catalog'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Text } from '@/shared/ui/kit/Typography'

import type { CooldownFlow } from '../model/use-cooldown-flow'

// Заминка показалась короткой или хочется лучше растянуть мышцу: случайная растяжка или на выбранную мышцу
export const CooldownAdd = ({ flow }: { flow: CooldownFlow }) => {
  const muscles = useMuscles()
  return (
    <div className='flex flex-col gap-3'>
      <SoftButton
        variant='tonal'
        size='lg'
        className='w-full'
        disabled={flow.addPending}
        onClick={() => flow.addStretch()}
      >
        <DicesIcon aria-hidden />
        Случайная растяжка
      </SoftButton>
      <Text
        size='xs'
        tone='muted'
        className='px-1'
      >
        Или на мышцу
      </Text>
      <div className='flex flex-wrap gap-2'>
        {muscles.data?.map(muscle => (
          <SoftButton
            key={muscle.id}
            className='px-4'
            disabled={flow.addPending}
            onClick={() => flow.addStretch(muscle.id)}
          >
            {muscle.name}
          </SoftButton>
        ))}
      </div>
    </div>
  )
}
