import { Ban, Check, PencilLine, Play, RotateCcw, SkipForward } from 'lucide-react-native';

import type { CatalogStretch } from '@sportbot/api/entities/catalog';
import { useCreateStretchExclusion, useIsStretchExcluded } from '@/shared/local/entities/profile';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { HoldControls } from '@/widgets/catalog/HoldControls';

type StretchFooterProps = {
  stretch: CatalogStretch;
  /** 0 — таймер не запущен, 1 и 2 — сторона */
  side: 0 | 1 | 2;
  onSide: (side: 0 | 1 | 2) => void;
  onEdit: () => void;
};

// «Попробовать» запускает таймер удержания, как в заминке; до запуска — правка и «не предлагать»
export const StretchFooter = ({ stretch: s, side, onSide, onEdit }: StretchFooterProps) => {
  const excluded = useIsStretchExcluded(s.id);
  const exclude = useCreateStretchExclusion();

  if (side !== 0)
    return (
      <HoldControls
        key={side}
        holdSeconds={s.holdSeconds}
        side={s.perSide ? side : undefined}
        autoStart
        back={{ label: 'Сбросить', icon: RotateCcw, onPress: () => onSide(0) }}
        next={
          s.perSide && side === 1
            ? { label: 'Левая', icon: SkipForward, onPress: () => onSide(2) }
            : { label: 'Готово', icon: Check, onPress: () => onSide(0) }
        }
      />
    );

  return (
    <SoftStickyFooter className="flex-row items-start">
      {/* Своя растяжка гостя есть только на телефоне — править на сервере нечего */}
      {s.id > 0 && (
        <SoftButton size="icon" className="size-16" icon={PencilLine} accessibilityLabel="Предложить правку" onPress={onEdit} />
      )}
      {/* Исключённую возвращают из плашки под названием — тут кнопка только «убрать» */}
      {!excluded && (
        <SoftButton
          size="icon"
          className="size-16"
          icon={Ban}
          loading={exclude.isPending}
          onPress={() => exclude.mutate(s.id)}
          accessibilityLabel="Не предлагать в заминке"
        />
      )}
      <KeyButton className="min-w-0 flex-1" onPress={() => onSide(1)}>
        Попробовать
      </KeyButton>
    </SoftStickyFooter>
  );
};
