import { router } from 'expo-router';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { cn } from '@/shared/lib/utils';
import { Text } from '@/shared/ui/kit/Typography';

const DocLink = ({ doc, children }: { doc: 'privacy' | 'consent' | 'rules'; children: string }) => (
  <Text
    size="xs"
    tone="primary"
    accessibilityRole="link"
    onPress={() => router.push(routeHref(ROUTES.LEGAL, { doc }))}
    className="underline"
  >
    {children}
  </Text>
);

// Документы одной фразой со ссылками внутри: в анкете и под входом через мессенджер
export const LegalNotice = ({ lead, className }: { lead: string; className?: string }) => (
  <Text size="xs" tone="muted" className={cn(className)}>
    {lead} <DocLink doc="consent">обработку данных</DocLink> по <DocLink doc="privacy">политике</DocLink> и принимаю{' '}
    <DocLink doc="rules">правила</DocLink>
  </Text>
);
