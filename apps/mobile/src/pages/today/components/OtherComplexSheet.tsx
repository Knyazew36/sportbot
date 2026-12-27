import { View } from 'react-native';
import { Check } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';
import { complexLetter } from '@sportbot/api/entities/program';

import { ROUTES } from '@/shared/config/routes';
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms';
import { Icon } from '@/shared/ui/kit/Icon';
import { LetterMark } from '@/shared/ui/kit/LetterMark';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { Text } from '@/shared/ui/kit/Typography';

type OtherComplexSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  programName: string | null;
  complexes: DayToday['complexes'];
  currentId: number;
  onPick: (id: number) => void;
};

// «Другой комплекс» — порт OtherComplexSheet.tsx: до начала тренировки любой комплекс активной программы
// вместо предложенного (frontend-tz, 8.5)
export const OtherComplexSheet = ({
  open,
  onOpenChange,
  programName,
  complexes,
  currentId,
  onPick,
}: OtherComplexSheetProps) => (
  <Sheet
    open={open}
    onOpenChange={onOpenChange}
    title="Другая тренировка"
    description={complexes.length ? `${programName}. Очередь продолжится с выбранного.` : 'Сначала нужна тренировка'}
  >
    <View className="gap-3">
      {/* Кнопку не блокируем: без объяснения непонятно, почему она не жмётся */}
      {complexes.length === 0 && (
        <>
          <Text className="text-sb-ink/70">
            {programName
              ? 'В программе пока нет тренировок — добавь хотя бы одну, чтобы было что выбрать.'
              : 'Нет активной программы — выбери или собери её, чтобы было из чего выбрать тренировку.'}
          </Text>
          <SoftLink to={ROUTES.PROGRAMS} onPress={() => onOpenChange(false)} variant="primary" size="lg">
            К программам
          </SoftLink>
        </>
      )}
      {complexes.length > 0 && (
        <RowGroup>
          {complexes.map((c, i) => (
            <Row
              key={c.id}
              lead={<LetterMark>{complexLetter(i)}</LetterMark>}
              title={c.name}
              meta={`${pluralize(c.exerciseCount, EXERCISE_FORMS)}${c.isNext ? ', на очереди' : ''}`}
              current={c.id === currentId}
              trail={
                c.id === currentId ? (
                  <View accessible accessibilityLabel="выбрана">
                    <Icon as={Check} className="text-sb-blue size-5" />
                  </View>
                ) : undefined
              }
              chevron={false}
              onPress={() => {
                onPick(c.id);
                onOpenChange(false);
              }}
            />
          ))}
        </RowGroup>
      )}
    </View>
  </Sheet>
);
