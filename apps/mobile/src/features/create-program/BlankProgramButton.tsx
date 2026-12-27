import { ArrowRight } from 'lucide-react-native';

import { useCreateBlankProgram } from '@/features/create-program/useCreateBlankProgram';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

// Ничего не подошло — собрать программу с нуля
export const BlankProgramButton = () => {
  const blank = useCreateBlankProgram();
  return (
    <SoftButton
      variant="primary"
      iconRight={ArrowRight}
      loading={blank.isPending}
      onPress={() => void blank.create().catch(() => undefined)}
    >
      Собрать свою
    </SoftButton>
  );
};
