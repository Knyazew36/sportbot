import { useState } from 'react';
import { Dumbbell, Plus, StretchHorizontal } from 'lucide-react-native';

import type { CatalogKind } from '@sportbot/api/entities/catalog';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

type NewEntryButtonProps = {
  onCreate: (kind: CatalogKind) => void;
};

// «Мои записи»: одна кнопка «Добавить», что создать — выбираем в шторке
export const NewEntryButton = ({ onCreate }: NewEntryButtonProps) => {
  const [choosing, setChoosing] = useState(false);

  const pick = (kind: CatalogKind) => {
    setChoosing(false);
    onCreate(kind);
  };

  return (
    <>
      <SoftButton variant="tonal" size="lg" icon={Plus} onPress={() => setChoosing(true)}>
        Добавить
      </SoftButton>
      <Sheet open={choosing} onOpenChange={setChoosing} title="Что добавить?">
        <RowGroup>
          <Row icon={Dumbbell} title="Упражнение" onPress={() => pick('exercise')} />
          <Row icon={StretchHorizontal} title="Растяжку" onPress={() => pick('stretch')} />
        </RowGroup>
      </Sheet>
    </>
  );
};
