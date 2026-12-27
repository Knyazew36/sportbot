import { Trash2Icon } from 'lucide-react'

import { useDeleteAccount } from '@/features/delete-account/useDeleteAccount'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

const Fate = ({ title, items, danger }: { title: string; items: string[]; danger?: boolean }) => (
  <div className='flex flex-col gap-1.5'>
    <Title
      as='h3'
      size='sm'
      className={danger ? 'text-sb-danger' : undefined}
    >
      {title}
    </Title>
    <Text
      as='ul'
      size='sm'
      className='text-sb-ink/70 flex flex-col gap-1'
    >
      {items.map(item => (
        <li key={item}>{item}</li>
      ))}
    </Text>
  </div>
)

// Удаление данных (frontend-tz, 13.8): что сотрётся и что останется, подтверждение словом «удалить»
export const DeleteDataSection = ({ title }: { title?: string }) => {
  const remove = useDeleteAccount()

  return (
    <SoftSection title={title}>
      <Tile className='flex flex-col gap-4'>
        <Fate
          danger
          title='Сотрётся'
          items={['тренировки и веса', 'программы и черновики', 'вес тела, ограничения', 'друзья']}
        />
        <Fate
          title='Останется'
          items={['упражнения, которые ты отдал в общий справочник — без имени', 'копии твоих программ у друзей']}
        />
        <ConfirmAction
          trigger={<SoftButton variant='danger' />}
          title='Удалить все данные?'
          description='Это не отменить. После удаления приложение начнётся с первого запуска.'
          confirmLabel='Удалить навсегда'
          confirmWord='удалить'
          onConfirm={() => remove.mutateAsync()}
        >
          <Trash2Icon aria-hidden />
          Удалить мои данные
        </ConfirmAction>
      </Tile>
    </SoftSection>
  )
}
