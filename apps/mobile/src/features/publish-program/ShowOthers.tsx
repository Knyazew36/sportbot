import { View } from 'react-native';
import { Globe, Pencil } from 'lucide-react-native';

import { isPublishable, type Program } from '@sportbot/api/entities/program';

import { ShareProgramButton } from '@/features/share-program/ShareProgramButton';
import { cn } from '@/shared/lib/utils';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

type ShowOthersProps = {
  program: Program;
  onPublish: () => void;
  size?: 'md' | 'lg';
  className?: string;
};

// Оба пути наружу рядом: всем — в каталог, другу — ссылкой. Залитая кнопка всегда одна:
// черновик зовёт в каталог, а уже отправленную остаётся только раздавать друзьям
export const ShowOthers = ({ program: p, onPublish, size, className }: ShowOthersProps) => {
  const publishable = isPublishable(p);
  const toCatalog = publishable && (p.publication === 'DRAFT' || p.publication === 'REJECTED');

  return (
    <View className={cn('flex-row gap-2', className)}>
      {publishable && (
        <SoftButton
          variant={toCatalog ? 'primary' : 'outline'}
          size={size}
          icon={toCatalog ? Globe : Pencil}
          className="min-w-0 flex-1 px-3"
          onPress={onPublish}
        >
          {p.publication === 'DRAFT' ? 'В каталог' : p.publication === 'REJECTED' ? 'Исправить' : 'Описание'}
        </SoftButton>
      )}
      <ShareProgramButton
        programId={p.id}
        size={size}
        variant={toCatalog ? 'outline' : 'primary'}
        label={publishable ? 'Другу' : 'Поделиться с другом'}
        className="min-w-0 flex-1 px-3"
      />
    </View>
  );
};
