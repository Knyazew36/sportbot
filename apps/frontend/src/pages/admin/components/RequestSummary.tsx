import type { AdminRequest } from '@sportbot/api/entities/admin'
import { MistakeList } from '@/shared/ui/kit/MistakeList'
import { Rise } from '@/shared/ui/kit/Reveal'
import { StepList } from '@/shared/ui/kit/StepList'
import { Tag } from '@/shared/ui/kit/Tag'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

const Fact = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className='flex flex-col gap-1'>
    <Text
      as='dt'
      size='xs'
      className='text-sb-ink/55'
    >
      {label}
    </Text>
    <dd className='min-w-0 wrap-break-word'>{children}</dd>
  </div>
)

const Empty = ({ children }: { children: string }) => <span className='text-sb-ink/55'>{children}</span>

// Что прислал автор: всё, что попадёт в справочник при одобрении
export const RequestSummary = ({ request }: { request: AdminRequest }) => {
  const entry = request.entry

  return (
    <Rise className='px-gutter flex flex-col gap-3'>
      <div className='px-2'>
        <Tag>{request.kind === 'exercise' ? 'упражнение' : 'растяжка'}</Tag>
        <Title
          as='h1'
          size='2xl'
          className='mt-3 hyphens-auto'
        >
          {entry?.name ?? 'Запись удалена'}
        </Title>
      </div>
      {entry && (
        <Tile>
          <dl className='flex flex-col gap-4'>
            <Fact label='Мышцы'>
              <Text>
                {entry.primaryMuscles.join(', ')}
                {entry.secondaryMuscles.length > 0 && (
                  <span className='text-sb-ink/55'>, помогают: {entry.secondaryMuscles.join(', ')}</span>
                )}
              </Text>
            </Fact>
            {entry.holdSeconds != null && (
              <Fact label='Удержание'>
                <Text>
                  {entry.holdSeconds} с{entry.perSide ? ', на каждую сторону' : ''}
                </Text>
              </Fact>
            )}
            <Fact label='Описание'>
              <Text>{entry.text ?? <Empty>не заполнено</Empty>}</Text>
            </Fact>
            {entry.steps.length > 0 && (
              <Fact label='Шаги'>
                <StepList items={entry.steps} />
              </Fact>
            )}
            {entry.mistakes.length > 0 && (
              <Fact label='Ошибки'>
                <MistakeList items={entry.mistakes} />
              </Fact>
            )}
            <Fact label='Видео'>
              <Text className='truncate'>{entry.videoUrl ?? <Empty>нет</Empty>}</Text>
            </Fact>
          </dl>
        </Tile>
      )}
    </Rise>
  )
}
