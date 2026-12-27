import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { Label } from './label';
import { TextClassContext } from './Typography';

const TONE = {
  neutral: { box: 'bg-sb-ink/6', text: 'text-sb-ink' },
  accent: { box: 'bg-sb-tint', text: 'text-sb-blue' },
  success: { box: 'bg-mint', text: 'text-black' },
  gold: { box: 'bg-sb-gold-tint', text: 'text-sb-gold' },
  danger: { box: 'bg-sb-danger/10', text: 'text-sb-danger' },
} as const;

type TagProps = {
  tone?: keyof typeof TONE;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
};

// Мягкий бейдж-тег
export const Tag = ({ tone = 'neutral', icon, children, className }: TagProps) => (
  <TextClassContext.Provider value={TONE[tone].text}>
    <View className={cn('min-h-6 max-w-full shrink-0 flex-row items-center gap-1 self-start rounded-full px-2.5', TONE[tone].box, className)}>
      {icon ? <Icon as={icon} className="size-3 shrink-0" /> : null}
      <Label size="2xs" numberOfLines={1} className="font-sans-medium shrink">
        {children}
      </Label>
    </View>
  </TextClassContext.Provider>
);
