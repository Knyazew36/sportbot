import { buildPath, ROUTES } from '@/shared/config/paths'
import { Banner } from '@/shared/ui/kit/Banner'
import { Rise } from '@/shared/ui/kit/Reveal'

// Заминку предлагали до итога; кто пропустил — возвращаем сюда. Сделанную не навязываем повторно
export const CooldownNudge = ({ workoutId }: { workoutId: number }) => (
  <Rise className='px-gutter'>
    <Banner action={{ label: 'Заминка', to: buildPath(ROUTES.COOLDOWN, { workoutId }) }}>
      Заминка пропущена. Ещё не поздно растянуть мышцы, которые работали.
    </Banner>
  </Rise>
)
