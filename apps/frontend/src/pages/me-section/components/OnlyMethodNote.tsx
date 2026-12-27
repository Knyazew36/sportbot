import { Text } from '@/shared/ui/kit/Typography'

// Вместо «Отвязать» у последнего способа входа: без него в аккаунт не попасть
export const OnlyMethodNote = () => (
  <Text
    size='2xs'
    className='text-sb-ink/55 max-w-24 text-right'
  >
    единственный способ входа
  </Text>
)
