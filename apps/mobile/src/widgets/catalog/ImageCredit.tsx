import * as WebBrowser from 'expo-web-browser';

import type { ImageCreditResponseDto } from '@sportbot/api/generated/model';

import { safeHttpsUrl } from '@/shared/lib/safe-url';
import { cn } from '@/shared/lib/utils';
import { Text } from '@/shared/ui/kit/Typography';

// Подпись под фото: CC BY и CC BY-SA обязывают указать автора, лицензию и источник — порт ImageCredit.tsx
export const ImageCredit = ({ credit }: { credit: ImageCreditResponseDto | null }) => {
  if (!credit) return null;
  const label = [credit.author, credit.license].filter(Boolean).join(', ');
  const source = safeHttpsUrl(credit.source);
  return (
    <Text
      size="2xs"
      onPress={source ? () => void WebBrowser.openBrowserAsync(source) : undefined}
      className={cn('px-1 text-sb-ink/55', source && 'underline')}
    >
      Фото: {label}
    </Text>
  );
};
