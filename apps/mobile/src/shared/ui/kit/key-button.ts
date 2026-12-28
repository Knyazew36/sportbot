export type KeyTone = 'mint' | 'blue' | 'fast' | 'contrast' | 'ink' | 'rest' | 'warmup';
export type KeySize = 'lg' | 'xl' | 'xxl';

// Цвета намеренно фиксированные у клавиш состояний: клавиша — знак бренда и одинакова в светлой и тёмной теме.
// Грани снизу нет: тени под кнопками выглядели как баг, клавиша плоская
export const KEY_TONE: Record<KeyTone, { key: string; text: string; cap: string; capIcon: string; spinner?: string }> = {
  mint: { key: 'bg-mint', text: 'text-black', cap: 'bg-[#0a0a0a]', capIcon: 'text-mint' },
  /** Действие «по плану»: начать подход, записать */
  blue: { key: 'bg-sb-blue', text: 'text-sb-paper', cap: 'bg-[#0a0a0a]', capIcon: 'text-sb-blue' },
  /** Главное действие голодания: blue в его цвете — sb-fast-scope фронта в RN нет */
  fast: { key: 'bg-sb-fast', text: 'text-sb-paper', cap: 'bg-[#0a0a0a]', capIcon: 'text-sb-fast' },
  /** Переход дальше на бумаге экрана: чернильная клавиша в тёмной теме сливалась бы с фоном */
  contrast: { key: 'bg-sb-ink', text: 'text-sb-paper', cap: 'bg-sb-paper', capIcon: 'text-sb-ink', spinner: 'accent-sb-ink' },
  ink: { key: 'bg-[#0a0a0a]', text: 'text-[#fff8f1]', cap: 'bg-mint', capIcon: 'text-[#0a0a0a]', spinner: 'accent-black' },
  rest: { key: 'bg-rest', text: 'text-black', cap: 'bg-[#0a0a0a]', capIcon: 'text-rest' },
  warmup: { key: 'bg-warmup', text: 'text-black', cap: 'bg-[#0a0a0a]', capIcon: 'text-warmup' },
};

export const KEY_SIZE: Record<KeySize, { key: string; cap: string; icon: string; title: 'md' | 'lg' | 'xl' }> = {
  lg: { key: 'min-h-16', cap: 'size-12', icon: 'size-5', title: 'md' },
  xl: { key: 'min-h-[72px]', cap: 'size-14', icon: 'size-5', title: 'lg' },
  xxl: { key: 'min-h-20', cap: 'size-16', icon: 'size-7', title: 'xl' },
};
