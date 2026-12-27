import { Mail } from 'lucide-react-native';

import type { LinkState } from '@sportbot/api/entities/link';

import { Row } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { openEmail } from '../lib/open-email';
import { OnlyMethodNote } from './OnlyMethodNote';

// Почта как способ входа: привязка и отвязка — на своём экране
export const EmailRow = ({ state }: { state: LinkState }) => {
  const email = state.email?.verified ? state.email : null;

  return (
    <Row
      icon={Mail}
      title="Почта"
      meta={email ? email.address : 'не привязана'}
      trail={
        !email ? (
          <SoftButton variant="tonal" size="sm" onPress={openEmail}>
            Привязать
          </SoftButton>
        ) : state.canUnlink.email ? (
          <SoftButton variant="ghost" size="sm" onPress={openEmail}>
            Отвязать
          </SoftButton>
        ) : (
          <OnlyMethodNote />
        )
      }
    />
  );
};
