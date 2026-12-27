import { createContext, useContext } from 'react';

export type HeroTone = 'plan' | 'work' | 'done' | 'calm';

/**
 * Цвета карточки дня. currentColor в RN нет, поэтому производные от чернил карточки расписаны классами:
 * fill — подложка чипа и круглой кнопки (15%), soft — плитка цифры (10%), solid — сплошной (сегменты)
 */
export type HeroColors = { card: string; text: string; fill: string; soft: string; solid: string };

export const HERO_TONE: Record<HeroTone, HeroColors> = {
  plan: { card: 'bg-sb-blue', text: 'text-sb-paper', fill: 'bg-sb-paper/15', soft: 'bg-sb-paper/10', solid: 'bg-sb-paper' },
  work: { card: 'bg-mint', text: 'text-black', fill: 'bg-black/15', soft: 'bg-black/10', solid: 'bg-black' },
  done: { card: 'bg-sb-ink', text: 'text-sb-paper', fill: 'bg-sb-paper/15', soft: 'bg-sb-paper/10', solid: 'bg-sb-paper' },
  calm: { card: 'bg-sb-sheet', text: 'text-sb-ink', fill: 'bg-sb-ink/15', soft: 'bg-sb-ink/10', solid: 'bg-sb-ink' },
};

/** Вне карточки дня — чернила на бумаге: SegmentBar и IconBadge работают и там */
export const HeroToneContext = createContext<HeroColors>(HERO_TONE.calm);

export const useHeroColors = () => useContext(HeroToneContext);
