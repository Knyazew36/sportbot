import { View } from 'react-native';
import { Trophy } from 'lucide-react-native';

import type { WorkoutRecordResponseDto } from '@sportbot/api/generated/model';

import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Poster, Text } from '@/shared/ui/kit/Typography';

import { amount } from './amount';

type WorkoutRecordsProps = {
  records: WorkoutRecordResponseDto[];
  /** Рекорд тоннажа тренировки — первой строкой; tonnage — сколько поднято сегодня */
  tonnageRecord?: { tonnage: number; previous: number } | null;
  /** Сколько показать; остальное — подписью «ещё N» */
  limit?: number;
};

// Личные рекорды тренировки — порт widgets/workout-records/WorkoutRecords.tsx:
// лучший подход сегодня против прежнего лучшего
export const WorkoutRecords = ({ records, tonnageRecord, limit }: WorkoutRecordsProps) => {
  const shown = limit ? records.slice(0, limit) : records;
  const rest = records.length - shown.length;

  return (
    <View className="gap-2">
      <RowGroup>
        {tonnageRecord && (
          <Row
            icon={Trophy}
            tone="gold"
            title="Поднято за тренировку"
            meta={`было ${tonnageRecord.previous.toLocaleString('ru-RU')} кг`}
            trail={
              <Poster size="sm" numeric numberOfLines={1} className="text-sb-blue normal-case">
                {tonnageRecord.tonnage.toLocaleString('ru-RU')} кг
              </Poster>
            }
          />
        )}
        {shown.map((r) => (
          <Row
            key={r.exerciseId}
            icon={Trophy}
            tone="gold"
            title={r.name}
            meta={`было ${amount(r.previous, r.unit, r.previousReps)}`}
            trail={
              <Poster size="sm" numeric numberOfLines={1} className="text-sb-blue normal-case">
                {amount(r.value, r.unit, r.reps)}
              </Poster>
            }
          />
        ))}
      </RowGroup>
      {rest > 0 && (
        <Text size="sm" className="px-2 text-sb-ink/55">
          и ещё {rest} — в итоге тренировки
        </Text>
      )}
    </View>
  );
};
