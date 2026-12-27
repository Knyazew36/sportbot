import { Share } from 'react-native';
import { Share2, WifiOff } from 'lucide-react-native';

import { useShareProgram } from '@/shared/local/entities/program';

import { useOnlineAction } from '@/shared/lib/hooks/use-online-action';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

type ShareProgramButtonProps = {
  programId: number;
  size?: 'md' | 'lg';
  variant?: 'primary' | 'outline';
  /** Короткая подпись, где рядом уже сказано, что делимся программой */
  label?: string;
  className?: string;
};

const LABEL = 'Поделиться с другом';

// Ссылка ведёт только на программу — порт features/share-program: открывший видит состав и забирает копию себе,
// дружба не нужна. Ссылку отдаём системному «Поделиться» — он есть на любом телефоне, копировать не нужно
export const ShareProgramButton = ({
  programId,
  size,
  variant = 'primary',
  label = LABEL,
  className,
}: ShareProgramButtonProps) => {
  const share = useShareProgram();
  const net = useOnlineAction();
  return (
    <SoftButton
      variant={variant}
      size={size}
      className={className}
      // Приписка «нужна сеть» в половину ряда не помещается — без сети меняем иконку
      icon={net.online ? Share2 : WifiOff}
      accessibilityLabel={net.label(label)}
      loading={share.isPending}
      disabled={net.disabled}
      onPress={() =>
        share.mutate(programId, {
          onSuccess: (link) => void Share.share({ message: `${link.text}\n${link.url}`, url: link.url }),
        })
      }
    >
      {label}
    </SoftButton>
  );
};
