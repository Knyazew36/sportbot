import type { WorkoutRecordResponseDto } from '@sportbot/api/generated/model';
import { durationText } from '@sportbot/api/lib/measure';

// У веса рядом повторы: рекорд бывает и на том же весе — больше повторов
export const amount = (value: number, unit: WorkoutRecordResponseDto['unit'], reps: number) =>
  unit === 'sec'
    ? durationText(value)
    : unit === 'kg'
      ? `${value.toLocaleString('ru-RU')} кг × ${reps}`
      : `${value.toLocaleString('ru-RU')} ${unit === 'min' ? 'мин' : 'повт.'}`;
