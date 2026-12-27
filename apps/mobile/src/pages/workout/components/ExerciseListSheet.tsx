import { View } from 'react-native';
import { router } from 'expo-router';
import { Check, Plus } from 'lucide-react-native';

import { ROUTES } from '@/shared/config/routes';
import { cn } from '@/shared/lib/utils';
import { Icon } from '@/shared/ui/kit/Icon';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Text } from '@/shared/ui/kit/Typography';
import { Num } from '@/widgets/workout/Num';

import type { Lane } from './lanes';

type ExerciseListSheetProps = {
  open: boolean;
  title: string;
  lanes: Lane[];
  onClose: () => void;
  onPick: (id: number) => void;
};

// Все упражнения тренировки: порядок свободный, выбрать можно любое
export const ExerciseListSheet = ({ open, title, lanes, onClose, onPick }: ExerciseListSheetProps) => (
  <Sheet open={open} onOpenChange={(next) => !next && onClose()} title="Упражнения" description={title}>
    <View className="gap-3 pb-6">
      <RowGroup>
        {lanes.map((lane) => {
          const done = lane.charge >= 1;
          const state = [lane.shown ? 'делаю сейчас' : null, lane.weightChange].filter(Boolean).join(', ');
          return (
            <Row
              key={lane.key}
              lead={
                <Num size="sm" tone="primary">
                  {lane.label}
                </Num>
              }
              title={lane.name}
              meta={lane.meta}
              current={lane.shown}
              className={cn(lane.shown && 'bg-sb-tint')}
              onPress={() => {
                onPick(lane.id);
                onClose();
              }}
              trail={
                <View
                  accessible
                  accessibilityLabel={`${lane.sets} из ${lane.planned}${done ? ', сделано' : ''}`}
                  className="flex-row items-center gap-1.5"
                >
                  {done && <Icon as={Check} className="text-sb-ink/40 size-4" strokeWidth={3} />}
                  <Num size="md" numeric tone={done ? 'faint' : 'default'}>
                    {`${lane.sets}/${lane.planned}`}
                  </Num>
                </View>
              }
            >
              {state ? (
                <Text size="xs" medium className="text-sb-blue">
                  {state}
                </Text>
              ) : null}
            </Row>
          );
        })}
      </RowGroup>
      <SoftButton
        variant="tonal"
        size="lg"
        icon={Plus}
        onPress={() => {
          onClose();
          router.push(ROUTES.WORKOUT_ADD);
        }}
      >
        Добавить упражнение
      </SoftButton>
    </View>
  </Sheet>
);
