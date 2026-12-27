import { router } from 'expo-router';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { cn } from '@/shared/lib/utils';
import { Text } from '@/shared/ui/kit/Typography';

const DocLink = ({ doc, children }: { doc: 'privacy' | 'consent' | 'rules'; children: string }) => (
  <Text
    size="xs"
    accessibilityRole="link"
    onPress={() => router.push(routeHref(ROUTES.LEGAL, { doc }))}
    className="text-sb-blue underline"
  >
    {children}
  </Text>
);

// Документы одной фразой со ссылками внутри: в анкете и под входом через мессенджер
export const LegalNotice = ({ lead, className }: { lead: string; className?: string }) => (
  <Text size="xs" className={cn('text-sb-ink/55', className)}>
    {lead} <DocLink doc="consent">обработку данных</DocLink> по <DocLink doc="privacy">политике</DocLink> и принимаю{' '}
    <DocLink doc="rules">соглашение</DocLink>
  </Text>
);
