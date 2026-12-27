import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { pluralize } from '@front-cmdt/utils/pluralize';
import { Trash2 } from 'lucide-react-native';

import { useActivateProgram, useDeleteProgram, useProgram } from '@/shared/local/entities/program';

import { routePath, ROUTES } from '@/shared/config/routes';
import { WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { Icon } from '@/shared/ui/kit/Icon';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { AccountOnly } from '@/widgets/account-required/AccountRequired';
import { ProgramComplexList } from '@/widgets/program-editor/ProgramComplexList';

import { ProgramNameForm } from './components/ProgramNameForm';
import { PublishBlock } from './components/PublishBlock';
import { useListActions } from './model/use-list-actions';

// В редактор попадают и из каталога после «Взять себе» — «Назад» ведёт к программам, а не в каталог
const toPrograms = () => router.dismissTo(ROUTES.PROGRAMS);

// Редактор программы (frontend-tz, 10.3): название и активность, тренировки и каталог;
// удаление в самом низу, чтобы не спорило с основными действиями. Упражнения правятся на экране тренировки
const ProgramEditorPage = () => {
  const params = useLocalSearchParams<{ programId: string }>();
  const programId = Number(params.programId);
  const program = useProgram(programId);
  const activate = useActivateProgram();
  const remove = useDeleteProgram();
  const { actions, arrange, adding } = useListActions(programId);

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          onBack={toPrograms}
          title={program.data?.name ?? 'Программа'}
          subtitle={
            program.data
              ? `${pluralize(program.data.complexes.length, WORKOUT_FORMS)}${program.data.active ? ', активная' : ''}`
              : undefined
          }
          action={
            <SoftButton variant="success" size="sm" onPress={toPrograms}>
              Готово
            </SoftButton>
          }
        />
      }
      className="gap-6 pt-4"
    >
      <SoftQueryState query={program}>
        {(p) => (
          <>
            <View className="px-gutter gap-3">
              <ProgramNameForm program={p} />
              {/* Активную видно по подзаголовку шапки — отдельная строка дублировала бы его */}
              {!p.active && (
                <SoftButton
                  variant="success"
                  size="sm"
                  className="self-end"
                  loading={activate.isPending}
                  onPress={() => activate.mutate(p.id)}
                >
                  Сделать активной
                </SoftButton>
              )}
            </View>

            <ProgramComplexList
              complexes={arrange(p)}
              actions={actions}
              adding={adding}
              complexTo={(complexId) => routePath(ROUTES.PROGRAM_COMPLEX, { programId: p.id, complexId })}
            />

            <AccountOnly reason="Каталог и ссылку другу даёт сервер.">
              <PublishBlock program={p} />
            </AccountOnly>

            <View className="px-gutter">
              <ConfirmAction
                trigger={<SoftButton variant="danger" />}
                title="Удалить программу?"
                description={
                  p.publication === 'DRAFT'
                    ? 'Программа и её тренировки пропадут. История тренировок сохранится.'
                    : 'Программа пропадёт и из каталога. У тех, кто её взял, копии останутся. История тренировок сохранится.'
                }
                confirmLabel="Удалить"
                onConfirm={() => remove.mutateAsync(p.id).then(toPrograms)}
              >
                <Icon as={Trash2} className="size-[18px] text-sb-danger" />
                Удалить программу
              </ConfirmAction>
            </View>
          </>
        )}
      </SoftQueryState>
    </Screen>
  );
};

export default ProgramEditorPage;
