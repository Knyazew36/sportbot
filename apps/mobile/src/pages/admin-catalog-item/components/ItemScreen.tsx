import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

const toCatalog = () => routeHref(ROUTES.ADMIN, { tab: 'catalog' });

export const leaveItem = () => {
  if (router.canGoBack()) router.back();
  else router.replace(toCatalog());
};

type ItemScreenProps = {
  title: string;
  subtitle: string;
  saving: boolean;
  /** null — запись ещё грузится, сохранять нечего */
  onSave: (() => void) | null;
  children: ReactNode;
};

/** Каркас записи справочника: общий для упражнения и растяжки */
export const ItemScreen = ({ title, subtitle, saving, onSave, children }: ItemScreenProps) => (
  <Screen
    fullscreen
    header={<SoftTopBar backTo={toCatalog()} title={title} subtitle={subtitle} />}
    footer={
      onSave ? (
        <SoftStickyFooter>
          <KeyButton icon={Check} loading={saving} onPress={onSave}>
            Сохранить
          </KeyButton>
        </SoftStickyFooter>
      ) : undefined
    }
    className="gap-8 pt-4"
  >
    {children}
  </Screen>
);
