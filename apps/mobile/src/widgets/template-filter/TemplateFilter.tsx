import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { SlidersHorizontal } from 'lucide-react-native';

import type { ProgramTagGroup, TagSelection } from '@sportbot/api/entities/program';

import { cn } from '@/shared/lib/utils';
import { Icon } from '@/shared/ui/kit/Icon';
import { Chip, ChipRow } from '@/shared/ui/kit/Chip';
import { CountDot } from '@/shared/ui/kit/CountDot';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SheetSection } from '@/shared/ui/kit/SheetSection';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSearchField } from '@/shared/ui/kit/SoftSearchField';

type TemplateFilterProps = {
  groups: ProgramTagGroup[];
  selection: TagSelection;
  onSelectionChange: (selection: TagSelection) => void;
  search: string;
  onSearchChange: (search: string) => void;
  /** Дополнительные фильтры шторки (источник, сортировка) — над группами тегов */
  more?: ReactNode;
  /** Сколько из дополнительных фильтров включено — для счётчика на кнопке */
  moreActive?: number;
  /** Сброс всего: без него в шторке нет «Сбросить» */
  onReset?: () => void;
  /** Подпись главной кнопки шторки: «Показать 12 программ» */
  showLabel?: string;
};

// Подбор программы — порт widgets/template-filter/TemplateFilter.tsx: поиск и один ряд быстрых чипов первой группы —
// список сразу под ними, а не под стеной фильтров. Остальные группы и доп. фильтры — в шторке, счётчик на кнопке
// говорит, что там что-то включено. Внутри группы — один чип, между группами — все сразу. Поля по краям задаёт сам виджет
export const TemplateFilter = ({
  groups,
  selection,
  onSelectionChange,
  search,
  onSearchChange,
  more,
  moreActive = 0,
  onReset,
  showLabel = 'Показать',
}: TemplateFilterProps) => {
  const [open, setOpen] = useState(false);
  const [quick, ...rest] = groups;
  const hidden = rest.filter((g) => selection[g.code]).length + moreActive;
  const withSheet = rest.length > 0 || more != null;

  const pick = (groupCode: string, tagCode: string | null) => {
    const { [groupCode]: _, ...others } = selection;
    onSelectionChange(tagCode === null ? others : { ...others, [groupCode]: tagCode });
  };

  const chips = (g: ProgramTagGroup) => [
    <Chip key="all" selected={!selection[g.code]} onPress={() => pick(g.code, null)}>
      Все
    </Chip>,
    ...g.tags.map((t) => (
      <Chip key={t.code} selected={selection[g.code] === t.code} onPress={() => pick(g.code, t.code)}>
        {t.name}
      </Chip>
    )),
  ];

  return (
    <View className="gap-2.5">
      <View className="px-gutter flex-row gap-2">
        <SoftSearchField
          value={search}
          onValueChange={onSearchChange}
          placeholder="Название или для кого"
          className="min-w-0 flex-1"
        />
        {withSheet && (
          // Высота поля поиска — кнопка стоит с ним в одну строку
          <SoftButton
            variant={hidden ? 'primary' : 'tonal'}
            size="icon"
            className="size-12"
            accessibilityLabel={hidden ? `Фильтры, включено ${hidden}` : 'Фильтры'}
            onPress={() => setOpen(true)}
          >
            <Icon as={SlidersHorizontal} className={cn('size-5', hidden ? 'text-sb-paper' : 'text-sb-ink')} />
            <CountDot count={hidden} className="absolute -top-1 -right-1" />
          </SoftButton>
        )}
      </View>
      {quick && quick.tags.length > 0 && <ChipRow>{chips(quick)}</ChipRow>}

      {withSheet && (
        <Sheet
          open={open}
          onOpenChange={setOpen}
          title="Фильтры"
          footer={
            <View className="flex-row gap-2">
              {onReset && (
                <SoftButton
                  size="lg"
                  className="shrink-0"
                  onPress={() => {
                    onReset();
                    setOpen(false);
                  }}
                >
                  Сбросить
                </SoftButton>
              )}
              <SoftButton variant="primary" size="lg" className="min-w-0 flex-1" onPress={() => setOpen(false)}>
                {showLabel}
              </SoftButton>
            </View>
          }
        >
          {more}
          {groups.map((g) => (
            <SheetSection key={g.id} title={g.name}>
              <View className="flex-row flex-wrap gap-2">{chips(g)}</View>
            </SheetSection>
          ))}
        </Sheet>
      )}
    </View>
  );
};
