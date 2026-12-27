import { TrophyIcon } from 'lucide-react'

import type { WorkoutRecordResponseDto } from '@sportbot/api/generated/model'
import { durationText } from '@sportbot/api/lib/measure'
import { IconBadge } from '@/shared/ui/kit/IconBadge'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { Poster, Text } from '@/shared/ui/kit/Typography'

// У веса рядом повторы: рекорд бывает и на том же весе — больше повторов
const amount = (value: number, unit: WorkoutRecordResponseDto['unit'], reps: number) =>
  unit === 'sec'
    ? durationText(value)
    : unit === 'kg'
      ? `${value.toLocaleString('ru-RU')} кг × ${reps}`
      : `${value.toLocaleString('ru-RU')} ${unit === 'min' ? 'мин' : 'повт.'}`

type WorkoutRecordsProps = {
  records: WorkoutRecordResponseDto[]
  /** Рекорд тоннажа тренировки — первой строкой; tonnage — сколько поднято сегодня */
  tonnageRecord?: { tonnage: number; previous: number } | null
  /** Сколько показать; остальное — подписью «ещё N» */
  limit?: number
}

// Личные рекорды тренировки: лучший подход сегодня против прежнего лучшего
export const WorkoutRecords = ({ records, tonnageRecord, limit }: WorkoutRecordsProps) => {
  const shown = limit ? records.slice(0, limit) : records
  const rest = records.length - shown.length
  const trophy = (
    <IconBadge
      icon={TrophyIcon}
      className='bg-sb-gold-tint text-sb-gold size-10'
    />
  )

  return (
    <div className='flex flex-col gap-2'>
      <RowGroup>
        {tonnageRecord && (
          <Row
            lead={trophy}
            title='Поднято за тренировку'
            meta={`было ${tonnageRecord.previous.toLocaleString('ru-RU')} кг`}
            trail={
              <Poster
                as='span'
                size='xs'
                tone='primary'
                numeric
                className='whitespace-nowrap normal-case'
              >
                {tonnageRecord.tonnage.toLocaleString('ru-RU')} кг
              </Poster>
            }
          />
        )}
        {shown.map(r => (
          <Row
            key={r.exerciseId}
            lead={trophy}
            title={r.name}
            meta={`было ${amount(r.previous, r.unit, r.previousReps)}`}
            trail={
              <Poster
                as='span'
                size='xs'
                tone='primary'
                numeric
                className='whitespace-nowrap normal-case'
              >
                {amount(r.value, r.unit, r.reps)}
              </Poster>
            }
          />
        ))}
      </RowGroup>
      {rest > 0 && (
        <Text
          size='sm'
          className='text-sb-ink/55 px-2'
        >
          и ещё {rest} — в итоге тренировки
        </Text>
      )}
    </div>
  )
}
