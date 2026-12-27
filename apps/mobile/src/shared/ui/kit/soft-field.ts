import { createContext } from 'react';

/** Связь поля с подписью и ошибкой из SoftFieldBox */
export const SoftFieldContext = createContext<{ label?: string; invalid?: boolean }>({});

export const softFieldClass = 'rounded-field bg-sb-ink/6 border-2';

export const softControlClass = 'font-sans text-sb-ink text-[16px] tracking-[-0.32px] px-4';
