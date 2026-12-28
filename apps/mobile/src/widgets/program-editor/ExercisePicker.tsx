import { useState } from 'react';
import { router } from 'expo-router';
import { Check, Plus } from 'lucide-react-native';

import { EQUIPMENT_LABEL } from '@sportbot/api/entities/catalog';
import type { SupersetTarget } from '@sportbot/api/entities/program';
import { toAssetUrl } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/kit/Icon';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { CatalogBrowser } from '@/widgets/catalog/CatalogBrowser';
import { type CatalogFilterState, EMPTY_CATALOG_FILTER } from '@/widgets/catalog/catalog-filter';
import { CatalogRow } from '@/widgets/catalog/CatalogRow';
import { type CreatedExercise, ExerciseCreateSheet } from '@/widgets/catalog/ExerciseCreateSheet';
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet';

type ExercisePickerProps = {
  /** Упражнения, которые уже стоят там, куда добавляем: помечены, но их можно добавить ещё раз */
  presentIds: number[];
  /** Куда добавляем — подпись под заголовком */
  subtitle?: string;
  /** Назад — туда, куда добавляем. По умолчанию системный назад */
  back?: () => void;
  /** Добавить в суперсет: к упражнению комплекса или новым суперсетом (тогда выбрать хотя бы два) */
  target?: SupersetTarget;
  adding: boolean;
  /** Добавлять по нажатию «+», без набора и кнопки внизу: при открытой клавиатуре её не видно */
  instant?: boolean;
  onAdd: (exerciseIds: number[]) => void;
  /** Шаблон админа: новое упражнение сразу в справочник — в опубликованном шаблоне личных быть не должно */
  directCreate?: boolean;
};

// Подбор упражнений в комплекс программы или в тренировку (frontend-tz, 10.3) — порт
// widgets/program-editor/ExercisePicker.tsx. Тот же блок справочника, что в «Библиотеке».
// Отдельный экран, а не шторка: список длинный, клавиатура съедает половину экрана.
// Во фронте поиск и выбор живут в адресе, чтобы «назад» из создания их не сбрасывал;
// здесь создание — шторка поверх, экран не уходит, поэтому хватает состояния
export const ExercisePicker = ({ presentIds, subtitle, back, target, adding, instant, onAdd, directCreate }: ExercisePickerProps) => {
  const [filter, setFilter] = useState<CatalogFilterState>(EMPTY_CATALOG_FILTER);
  const [picked, setPicked] = useState<number[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [preview, setPreview] = useState<{ id: number; name: string } | null>(null);

  const present = new Set(presentIds);
  const minPicked = target?.newSuperset ? 2 : 1;
  const toggle = (id: number) => {
    if (!instant) setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    else if (!adding) onAdd([id]);
  };

  // Нужного нет в справочнике — создаём своё и сразу добавляем вместе с уже выбранными
  const addCreated = (created: CreatedExercise) => onAdd([...new Set([...picked, created.id])]);

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          backTo={ROUTES.PROGRAMS}
          onBack={back ?? (() => (router.canGoBack() ? router.back() : router.replace(ROUTES.PROGRAMS)))}
          title="Добавить упражнение"
          subtitle={subtitle}
          action={
            // Без подписи: со словом «Новое» заголовок экрана обрезался на 375px
            <SoftButton
              variant="tonal"
              size="icon"
              icon={Plus}
              accessibilityLabel="Новое упражнение"
              onPress={() => setCreateOpen(true)}
            />
          }
        />
      }
      footer={
        // Пока печатаем в поиске, футер прячем: клавиатура и так съедает пол-экрана
        !instant &&
        !typing && (
          <SoftStickyFooter>
            <KeyButton
              tone="blue"
              icon={picked.length < minPicked ? Plus : Check}
              loading={adding}
              disabled={picked.length < minPicked}
              onPress={() => onAdd(picked)}
            >
              {picked.length === 0
                ? 'Выбери упражнения'
                : picked.length < minPicked
                  ? 'Для суперсета нужно хотя бы два'
                  : `Добавить: ${picked.length}`}
            </KeyButton>
          </SoftStickyFooter>
        )
      }
      className="gap-5 pt-4"
    >
      <CatalogBrowser
        kind="exercise"
        filter={filter}
        onFilterChange={(patch) => setFilter((prev) => ({ ...prev, ...patch }))}
        onSearchFocusChange={setTyping}
        emptyAction={
          <SoftButton variant="tonal" icon={Plus} onPress={() => setCreateOpen(true)}>
            Добавить своё
          </SoftButton>
        }
        renderItem={(e) => {
          const on = picked.includes(e.id);
          return (
            <CatalogRow
              key={e.id}
              name={e.name}
              imageUrl={toAssetUrl(e.imageUrl) ?? null}
              meta={[e.muscles, e.equipment && EQUIPMENT_LABEL[e.equipment], present.has(e.id) && 'уже в тренировке']
                .filter(Boolean)
                .join(', ')}
              draft={e.draft}
              onPress={() => setPreview(e)}
              selected={on}
              trail={
                <SoftButton
                  variant={on ? 'primary' : 'tonal'}
                  size="icon"
                  pressed={on}
                  accessibilityLabel={on ? `Убрать «${e.name}»` : `${instant ? 'Добавить' : 'Выбрать'} «${e.name}»`}
                  onPress={() => toggle(e.id)}
                >
                  <Icon as={on ? Check : Plus} className={on ? 'size-5 text-sb-paper' : 'size-5 text-sb-ink'} />
                </SoftButton>
              }
            />
          );
        }}
      />

      <ExerciseSheet
        exercise={preview}
        onOpenChange={(open) => !open && setPreview(null)}
        action={
          preview && (
            <SoftButton
              size="lg"
              variant={picked.includes(preview.id) ? 'outline' : 'primary'}
              onPress={() => {
                toggle(preview.id);
                setPreview(null);
              }}
            >
              {picked.includes(preview.id)
                ? 'Убрать из выбора'
                : `${instant ? 'Добавить' : 'Выбрать'}${present.has(preview.id) ? ' ещё раз' : ''}`}
            </SoftButton>
          )
        }
      />

      <ExerciseCreateSheet open={createOpen} onOpenChange={setCreateOpen} onCreated={addCreated} direct={directCreate} />
    </Screen>
  );
};
