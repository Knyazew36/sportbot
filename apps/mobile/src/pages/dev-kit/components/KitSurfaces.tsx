import { useState } from 'react';
import { Trash2 } from 'lucide-react-native';

import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { FactList, FactRow } from '@/shared/ui/kit/FactRow';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SheetSection } from '@/shared/ui/kit/SheetSection';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { toast } from '@/shared/ui/kit/toast';
import { undoBar } from '@/shared/ui/kit/undo-bar';

export const KitSurfaces = () => {
  const [open, setOpen] = useState(false);

  return (
    <SoftSection title="Поверхности">
      <SoftButton variant="tonal" onPress={() => setOpen(true)}>
        Шторка
      </SoftButton>
      <ConfirmAction
        title="Удалить программу?"
        description="Записи тренировок останутся."
        confirmLabel="Удалить"
        onConfirm={() => undefined}
        trigger={
          <SoftButton variant="danger" icon={Trash2}>
            Диалог
          </SoftButton>
        }
      >
        Диалог
      </ConfirmAction>
      <SoftButton variant="tonal" onPress={() => toast.success('Записано')}>
        Тост успеха
      </SoftButton>
      <SoftButton variant="tonal" onPress={() => toast.error('Не получилось', { description: 'Проверь интернет' })}>
        Тост ошибки
      </SoftButton>
      <SoftButton
        variant="tonal"
        onPress={() => undoBar.show({ title: 'Подход удалён', onUndo: () => undefined, onClose: () => undefined, timeout: 8000 })}
      >
        Плашка отмены
      </SoftButton>

      <Sheet
        open={open}
        onOpenChange={setOpen}
        kicker="День А"
        title="Жим лёжа"
        description="Шторка мягкой системы"
        footer={
          <SoftButton variant="primary" size="lg" onPress={() => setOpen(false)}>
            Готово
          </SoftButton>
        }
      >
        <SheetSection title="Факты">
          <FactList>
            <FactRow label="Подходы" value="4" />
            <FactRow label="Вес" value="60 кг" />
          </FactList>
        </SheetSection>
      </Sheet>
    </SoftSection>
  );
};
