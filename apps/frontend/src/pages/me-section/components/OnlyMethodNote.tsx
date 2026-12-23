import { Text } from '@/shared/ui/kit/Typography'

// Вместо «Отвязать» у последнего способа входа: без него в аккаунт не попасть
export const OnlyMethodNote = () => (
  <Text
    size='xs'
    tone='muted'
    className='max-w-28 text-right'
  >
    единственный способ входа
  </Text>
)
