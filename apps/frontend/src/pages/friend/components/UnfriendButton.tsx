import { UserMinusIcon } from 'lucide-react'

import { type FriendProfile, useUnfriend } from '@sportbot/api/entities/social'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

type UnfriendButtonProps = {
  friend: FriendProfile
  onDone: () => void
}

// Удаление из друзей: уведомления нет, статистика пропадает у обоих, копии программ остаются
export const UnfriendButton = ({ friend: f, onDone }: UnfriendButtonProps) => {
  const unfriend = useUnfriend()
  return (
    <div className='px-gutter flex flex-col'>
      <ConfirmAction
        trigger={<SoftButton variant='danger' />}
        title={`Удалить ${f.displayName} из друзей?`}
        description='Уведомление не придёт. Статистика пропадёт у вас обоих, копии программ останутся.'
        confirmLabel='Удалить'
        onConfirm={() => unfriend.mutateAsync(f.id).then(onDone)}
      >
        <UserMinusIcon aria-hidden />
        Удалить из друзей
      </ConfirmAction>
    </div>
  )
}
