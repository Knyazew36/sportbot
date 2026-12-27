import { resolveOpenLink } from '@/shared/lib/open-link';

// Ссылки снаружи: развилка `/api/open` (App Links и sportbot://open) превращается в экран приложения
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  return resolveOpenLink(path, initial);
}
