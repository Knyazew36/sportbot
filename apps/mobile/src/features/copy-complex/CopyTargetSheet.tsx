import { useState } from 'react';
import { View } from 'react-native';
import { Check, SearchX } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { ProgramListItem } from '@sportbot/api/entities/program';

import { WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { Icon } from '@/shared/ui/kit/Icon';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty';
import { SoftSearchField } from '@/shared/ui/kit/SoftSearchField';
import { Text } from '@/shared/ui/kit/Typography';

import { SEARCH_FROM, sortTargets } from './sort-targets';

type CopyTargetSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  programs: ProgramListItem[];
  pending: boolean;
  onPick: (programId: number) => void;
};

// Выбор своей программы, куда скопировать тренировку — порт features/copy-complex/CopyTargetSheet.tsx.
// Программ много — появляется поиск
export const CopyTargetSheet = ({ open, onOpenChange, programs, pending, onPick }: CopyTargetSheetProps) => {
  const [search, setSearch] = useState('');
  const shown = sortTargets(programs, search);

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setSearch('');
      }}
      title="Куда скопировать"
      description="Тренировка встанет в конец очереди программы"
    >
      {programs.length >= SEARCH_FROM && (
        <SoftSearchField value={search} onValueChange={setSearch} placeholder="Название программы" className="mb-3" />
      )}
      {shown.length === 0 ? (
        <SoftEmpty icon={SearchX} title="Ничего не нашлось" description="Попробуй другое название." />
      ) : (
        <RowGroup>
          {shown.map((p) => (
            // Вся строка — кнопка выбора
            <Row
              key={p.id}
              title={p.name}
              meta={pluralize(p.complexCount, WORKOUT_FORMS)}
              disabled={pending}
              chevron={false}
              onPress={() => {
                // Шторку после выбора закрывает родитель — onOpenChange не придёт, поиск чистим здесь
                setSearch('');
                onPick(p.id);
              }}
              trail={
                p.active ? (
                  <View className="flex-row items-center gap-1">
                    <Icon as={Check} className="size-3.5 text-sb-blue" />
                    <Text size="xs" className="text-sb-blue">
                      активная
                    </Text>
                  </View>
                ) : undefined
              }
            />
          ))}
        </RowGroup>
      )}
    </Sheet>
  );
};
