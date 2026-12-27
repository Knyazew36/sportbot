import { router } from 'expo-router';
import { Plus, Repeat } from 'lucide-react-native';

import { type Workout } from '@sportbot/api/entities/workout';
import { useAnalogs } from '@/shared/local/entities/workout';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Rise } from '@/shared/ui/kit/Reveal';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { Text } from '@/shared/ui/kit/Typography';
import { ExerciseCreateSheet } from '@/widgets/catalog/ExerciseCreateSheet';
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet';

import { useReplaceFlow } from '../model/use-replace-flow';
import { AnalogList } from './AnalogList';
import { OtherExercises } from './OtherExercises';
import { ReplaceChoiceSheet } from './ReplaceChoiceSheet';

type ReplaceViewProps = { itemId: number; workout: Workout | null };

// Замена упражнения (business-tz, 7.4): сначала аналоги с теми же основными мышцами, без зон с ограничением,
// потом любое другое упражнение через поиск, затем «только сегодня» или «в комплексе». История весов у аналога своя
export const ReplaceView = ({ itemId, workout }: ReplaceViewProps) => {
  const analogs = useAnalogs(itemId);
  const flow = useReplaceFlow(itemId);
  const item = workout?.exercises.find((e) => e.id === itemId);
  const openCreate = () => flow.setCreateOpen(true);

  return (
    <Screen
      fullscreen
      header={<SoftTopBar onBack={() => router.back()} title="Замена" subtitle={item?.name} />}
      className="gap-6 pt-4"
    >
      <Rise className="px-inset">
        <Text medium className="text-sb-ink">
          Те же мышцы{item?.limitedZones.length ? ', без зон с ограничением' : ''}
        </Text>
        <Text size="sm" tone="muted" className="mt-1">
          Подходы этого упражнения на сегодня удалятся: у аналога своя история весов.
        </Text>
      </Rise>

      <SoftSection title="Аналоги" aside={analogs.data ? `${analogs.data.length}` : undefined}>
        <SoftQueryState
          query={analogs}
          className=""
          isEmpty={(list) => list.length === 0}
          empty={{
            title: 'Подходящих аналогов нет',
            description: 'Все упражнения на эти мышцы уже в тренировке или нагружают сустав с ограничением.',
            action: (
              <SoftButton variant="tonal" icon={Plus} onPress={openCreate}>
                Создать своё упражнение
              </SoftButton>
            ),
          }}
        >
          {(list) => <AnalogList list={list} onPreview={flow.setPreview} onChoose={flow.setChoice} />}
        </SoftQueryState>
        {!!analogs.data?.length && (
          <SoftButton variant="tonal" size="lg" icon={Plus} onPress={openCreate}>
            Нет нужного — создать своё
          </SoftButton>
        )}
      </SoftSection>

      <SoftSection title="Другое упражнение">
        <OtherExercises
          presentIds={workout?.exercises.map((e) => e.exerciseId) ?? []}
          onPreview={flow.setPreview}
          onChoose={flow.setChoice}
        />
      </SoftSection>

      <ExerciseSheet
        exercise={flow.preview}
        onOpenChange={(open) => !open && flow.setPreview(null)}
        action={
          <KeyButton tone="blue" icon={Repeat} onPress={flow.chooseFromPreview}>
            Заменить на это
          </KeyButton>
        }
      />

      <ReplaceChoiceSheet
        choice={flow.choice}
        onClose={() => flow.setChoice(null)}
        itemName={item?.name}
        complexName={workout?.complexName ?? undefined}
        canReplaceInComplex={!!workout?.complexId}
        pending={flow.pending}
        onApply={flow.apply}
      />

      <ExerciseCreateSheet open={flow.createOpen} onOpenChange={flow.setCreateOpen} onCreated={flow.setChoice} />
    </Screen>
  );
};
