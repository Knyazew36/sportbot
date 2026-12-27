import { ArrowRight, Plus } from 'lucide-react-native';

import type { Program } from '@sportbot/api/entities/program';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { KeyButton, KeyLink } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';

type TakeFooterProps = {
  program: Program;
  onTake: () => void;
  pending: boolean;
};

// «Взять программу» под чужой программой — порт widgets/program-details/TakeFooter.tsx: из каталога и по ссылке «Поделиться»
export const TakeFooter = ({ program, onTake, pending }: TakeFooterProps) => {
  if (program.mine)
    return (
      // Своя программа: брать копию у себя незачем — открываем её редактор
      <SoftStickyFooter>
        <KeyLink to={routeHref(ROUTES.PROGRAM, { programId: program.id })} icon={ArrowRight}>
          Открыть мою
        </KeyLink>
      </SoftStickyFooter>
    );

  if (program.takenProgramId == null)
    return (
      <SoftStickyFooter>
        <KeyButton icon={Plus} loading={pending} onPress={onTake}>
          Взять программу
        </KeyButton>
      </SoftStickyFooter>
    );

  return (
    // Уже взята — главное «Открыть»; второй экземпляр берут осознанно. Обе в одну строку от 375px
    <SoftStickyFooter className="flex-row items-stretch">
      <KeyLink
        to={routeHref(ROUTES.PROGRAM, { programId: program.takenProgramId })}
        icon={ArrowRight}
        className="min-w-0 flex-1 self-auto pr-3"
      >
        Открыть мою
      </KeyLink>
      <SoftButton size="lg" className="shrink-0 px-4" icon={Plus} loading={pending} onPress={onTake}>
        Ещё раз
      </SoftButton>
    </SoftStickyFooter>
  );
};
