import type { LucideIcon } from 'lucide-react-native';
import { withUniwind } from 'uniwind';

const FilledImpl = ({ as: IconComponent, ...props }: { as: LucideIcon; size?: number; color?: string; fill?: string }) => (
  <IconComponent {...props} strokeWidth={0} />
);

// Залитый значок («старт» из логотипа): и размер, и заливка берутся из классов — currentColor у lucide в RN не работает
export const FilledIcon = withUniwind(FilledImpl, {
  size: { fromClassName: 'className', styleProperty: 'width' },
  color: { fromClassName: 'className', styleProperty: 'color' },
  fill: { fromClassName: 'className', styleProperty: 'color' },
});
