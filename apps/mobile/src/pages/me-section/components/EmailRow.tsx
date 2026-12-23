import { Mail } from 'lucide-react-native';

import type { LinkState } from '@sportbot/api/entities/link';

import { Button } from '@/shared/ui/kit/Button';
import { ListRow } from '@/shared/ui/kit/ListRow';

import { openEmail } from '../lib/open-email';
import { OnlyMethodNote } from './OnlyMethodNote';

// Почта как способ входа: привязка и отвязка — на своём экране
export const EmailRow = ({ state }: { state: LinkState }) => {
  const email = state.email?.verified ? state.email : null;

  return (
    <ListRow
      title="Почта"
      meta={email ? email.address : 'не привязана'}
      trail={
        !email ? (
          <Button variant="outline" size="xs" icon={Mail} onPress={openEmail}>
            Привязать
          </Button>
        ) : state.canUnlink.email ? (
          <Button variant="outline" size="xs" onPress={openEmail}>
            Отвязать
          </Button>
        ) : (
          <OnlyMethodNote />
        )
      }
    />
  );
};
