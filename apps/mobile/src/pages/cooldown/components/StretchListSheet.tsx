import { View } from 'react-native';
import { Plus } from 'lucide-react-native';

import type { CooldownStretch } from '@sportbot/api/entities/workout';
import { toAssetUrl } from '@/shared/api';
import { RowGroup } from '@/shared/ui/kit/RowGroup';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { CatalogRow } from '@/widgets/catalog/CatalogRow';

type StretchListSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  main: CooldownStretch[];
  optional: CooldownStretch[];
  minutes: number;
  current: number | null;
  done: ReadonlySet<number>;
  onPick: (index: number) => void;
  /** Тап по строке — карточка растяжки поверх списка */
  onOpen: (stretch: CooldownStretch) => void;
  onAdd: () => void;
  onFinish: () => void;
};

// Вся заминка разом: из любого места можно перейти к любой растяжке
export const StretchListSheet = ({
  open,
  onOpenChange,
  main,
  optional,
  minutes,
  current,
  done,
  onPick,
  onOpen,
  onAdd,
  onFinish,
}: StretchListSheetProps) => {
  const blocks = [
    { title: 'Основной блок', list: main, offset: 0 },
    { title: 'Если есть время', list: optional, offset: main.length },
  ].filter((b) => b.list.length);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Вся заминка"
      kicker={`ещё ~${minutes} мин`}
      footer={
        <View className="flex-row gap-2">
          {/* Заминка не влияет на засчитывание — выйти можно в любой момент без подтверждения */}
          <SoftButton size="lg" className="flex-1" onPress={onFinish}>
            Завершить
          </SoftButton>
          <SoftButton variant="primary" size="lg" className="flex-1" icon={Plus} onPress={onAdd}>
            Добавить
          </SoftButton>
        </View>
      }
    >
      <View className="gap-4 pb-4">
        {blocks.map((block) => (
          <RowGroup key={block.title} title={block.title}>
            {block.list.map((s, i) => {
              const index = block.offset + i;
              return (
                <CatalogRow
                  key={s.id}
                  name={s.name}
                  imageUrl={toAssetUrl(s.imageUrl) ?? null}
                  meta={`${s.muscles}, ${s.holdSeconds} с${s.perSide ? ' × 2' : ''}`}
                  selected={index === current}
                  onPress={() => onOpen(s)}
                  trail={
                    <SoftButton
                      variant={index === current ? 'primary' : 'tonal'}
                      onPress={() => {
                        onPick(index);
                        onOpenChange(false);
                      }}
                    >
                      {index === current ? 'Сейчас' : done.has(s.id) ? 'Ещё раз' : 'Перейти'}
                    </SoftButton>
                  }
                />
              );
            })}
          </RowGroup>
        ))}
      </View>
    </Sheet>
  );
};
