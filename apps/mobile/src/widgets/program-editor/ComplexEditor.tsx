import { useState } from 'react';
import { View } from 'react-native';
import type { Href } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link2, Plus, Trash2 } from 'lucide-react-native';

import { type ComplexExerciseValues, complexNameSchema, type ComplexNameValues, type ProgramComplex, toBlocks, withSupersetTarget } from '@sportbot/api/entities/program';

import { applyFieldErrors } from '@/shared/lib/form';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { Icon } from '@/shared/ui/kit/Icon';
import { SectionHead } from '@/shared/ui/kit/SectionHead';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftInput, SoftLabel } from '@/shared/ui/kit/SoftField';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Sortable } from '@/shared/ui/kit/Sortable';
import { Text } from '@/shared/ui/kit/Typography';

import { ComplexExerciseRow } from './ComplexExerciseRow';
import { ExercisePlanSheet } from './ExercisePlanSheet';
import { SupersetBlock } from './SupersetBlock';
import { WARMUP } from './warmup-options';

/** Что экран комплекса умеет с ним делать: программы пользователя и шаблоны админа */
export type ComplexActions = {
  renameComplex: (id: number, name: string) => Promise<unknown>;
  /** null — как в профиле, 0 — без разминки */
  setWarmup: (id: number, warmupMinutes: number | null) => Promise<unknown>;
  /** После удаления экран уводит обратно в программу */
  deleteComplex: (id: number) => Promise<unknown>;
  updateExercise: (id: number, plan: ComplexExerciseValues) => Promise<unknown>;
  deleteExercise: (id: number) => void;
  reorderExercises: (complexId: number, ids: number[]) => void;
  ungroupExercise: (id: number) => void;
  ungroupSuperset: (complexId: number, superset: number) => void;
};

type ComplexEditorProps = {
  complex: ProgramComplex;
  actions: ComplexActions;
  /** Экран подбора упражнений в этот комплекс */
  addExerciseTo: string;
};

type ComplexNameFormProps = { complex: ProgramComplex; onRename: ComplexActions['renameComplex'] };

const ComplexNameForm = ({ complex, onRename }: ComplexNameFormProps) => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ComplexNameValues>({
    resolver: zodResolver(complexNameSchema),
    values: { name: complex.name },
  });

  const save = handleSubmit(({ name }) => {
    if (name === complex.name) return;
    return onRename(complex.id, name).catch((error) => applyFieldErrors(error, setError));
  });

  return (
    <SoftFieldBox label="Название тренировки" error={errors.name?.message}>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <SoftInput
            placeholder="Например, «Ноги» или «Верх»"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={() => {
              field.onBlur();
              void save();
            }}
            onSubmitEditing={() => void save()}
            returnKeyType="done"
          />
        )}
      />
    </SoftFieldBox>
  );
};

type ComplexWarmupProps = { complex: ProgramComplex; onChange: ComplexActions['setWarmup'] };

const ComplexWarmup = ({ complex, onChange }: ComplexWarmupProps) => (
  <View className="gap-2">
    <SoftLabel>Разминка, мин</SoftLabel>
    <SoftTabs
      ariaLabel="Разминка, мин"
      options={WARMUP}
      // null (как в профиле) выбором больше не задаётся: с «Профилем» сегменты не влезали в ширину
      value={complex.warmupMinutes === null ? '' : String(complex.warmupMinutes)}
      onValueChange={(v) => void onChange(complex.id, Number(v))}
      stretch
    />
  </View>
);

// Комплекс целиком — порт widgets/program-editor/ComplexEditor.tsx: название, упражнения с планом,
// добавление и удаление. Каждая правка сразу уходит на сервер
export const ComplexEditor = ({ complex, actions, addExerciseTo }: ComplexEditorProps) => {
  // Упражнение, открытое в шторке: план, техника и действия, не уходя из редактора
  const [openedId, setOpenedId] = useState<number | null>(null);
  const opened = complex.exercises.find((e) => e.id === openedId) ?? null;
  const blocks = toBlocks(complex.exercises);
  const ids = complex.exercises.map((e) => e.id);

  const save = (next: number[]) => {
    if (next.some((id, i) => id !== ids[i])) actions.reorderExercises(complex.id, next);
  };

  // Суперсет тянется целиком, поэтому двигаем блоки, а серверу отдаём плоский список
  const dropBlocks = (keys: React.Key[]) => {
    const at = new Map(keys.map((key, i) => [key, i]));
    const sorted = [...blocks].sort((a, b) => (at.get(a.key) ?? 0) - (at.get(b.key) ?? 0));
    save(sorted.flatMap((b) => b.items.map((e) => e.id)));
  };

  // Новый порядок внутри суперсета встаёт на место его участников
  const reorderInside = (blockKey: string, inside: number[]) =>
    save(blocks.flatMap((b) => (b.key === blockKey ? inside : b.items.map((e) => e.id))));

  return (
    <>
      <View className="px-gutter gap-4">
        <ComplexNameForm complex={complex} onRename={actions.renameComplex} />
        <ComplexWarmup complex={complex} onChange={actions.setWarmup} />
      </View>

      <View className="gap-3">
        <View className="gap-0.5">
          <SectionHead title="Упражнения" />
          {ids.length > 1 && (
            <Text size="xs" className="px-5 text-sb-ink/55">
              порядок меняется за ручку
            </Text>
          )}
        </View>
        <View className="px-gutter gap-2.5">
          {ids.length ? (
            <Sortable
              gap={10}
              items={blocks}
              keyOf={(b) => b.key}
              onReorder={dropBlocks}
              renderItem={(block, handle) => {
                const { superset } = block;
                if (superset !== null)
                  return (
                    <SupersetBlock
                      block={{ ...block, superset }}
                      handle={handle}
                      onReorder={(inside) => reorderInside(block.key, inside)}
                      onOpen={setOpenedId}
                      onUngroup={() => actions.ungroupSuperset(complex.id, superset)}
                      addTo={withSupersetTarget(addExerciseTo, { joinItemId: block.items[0]!.id })}
                    />
                  );
                const e = block.items[0]!;
                return <ComplexExerciseRow exercise={e} handle={handle} onOpen={() => setOpenedId(e.id)} />;
              }}
            />
          ) : (
            <Text size="sm" className="px-2 text-sb-ink/55">
              Пока пусто. Добавь упражнения — у каждого задашь подходы и повторы, например 3 × 8–12.
            </Text>
          )}
          <View className="flex-row gap-2">
            <SoftButton
              to={addExerciseTo as Href}
              variant={ids.length ? 'tonal' : 'primary'}
              icon={Plus}
              className="min-w-0 flex-1"
            >
              Упражнения
            </SoftButton>
            <SoftButton
              to={withSupersetTarget(addExerciseTo, { newSuperset: true }) as Href}
              icon={Link2}
              className="shrink-0"
            >
              Суперсет
            </SoftButton>
          </View>
        </View>
      </View>

      <View className="px-gutter">
        <ConfirmAction
          trigger={<SoftButton variant="danger" />}
          title={`Удалить «${complex.name}»?`}
          description="Тренировка пропадёт из очереди. История по ней сохранится."
          confirmLabel="Удалить"
          onConfirm={() => actions.deleteComplex(complex.id)}
        >
          <Icon as={Trash2} className="size-[18px] text-sb-danger" />
          Удалить тренировку
        </ConfirmAction>
      </View>

      <ExercisePlanSheet
        exercise={opened}
        onClose={() => setOpenedId(null)}
        onPlanChange={actions.updateExercise}
        onRemove={actions.deleteExercise}
        onUngroup={actions.ungroupExercise}
        addExerciseTo={addExerciseTo}
      />
    </>
  );
};
