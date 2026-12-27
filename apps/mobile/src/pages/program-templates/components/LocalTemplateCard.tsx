import { View } from 'react-native'
import { Plus } from 'lucide-react-native'
import { pluralize } from '@front-cmdt/utils/pluralize'

import type { SyncTemplateDto } from '@sportbot/api/generated/model'

import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

type LocalTemplateCardProps = {
  template: Pick<SyncTemplateDto, 'name' | 'complexes'>
  pending: boolean
  disabled: boolean
  onTake: () => void
}

export const LocalTemplateCard = ({ template, pending, disabled, onTake }: LocalTemplateCardProps) => (
  <View className='px-gutter'>
    <Tile className='gap-3'>
      <Title size='lg'>{template.name}</Title>
      <View className='gap-1'>
        {template.complexes.map((complex) => (
          <Text
            key={complex.id}
            size='sm'
            className='text-sb-ink/70'
          >
            {`${complex.name}: ${pluralize(complex.exercises.length, EXERCISE_FORMS)}`}
          </Text>
        ))}
      </View>
      <SoftButton
        variant='primary'
        icon={Plus}
        loading={pending}
        disabled={disabled}
        onPress={onTake}
      >
        Взять программу
      </SoftButton>
    </Tile>
  </View>
)
