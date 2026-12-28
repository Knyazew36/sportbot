import type { WidgetView } from './widget-view'

export const WIDGET_TONE: Record<WidgetView['tone'], { card: string; accent: string; button: string }> = {
  fill: { card: 'bg-sb-blue text-sb-paper', accent: 'text-sb-paper', button: 'bg-sb-paper text-sb-ink' },
  calm: { card: 'bg-sb-sheet text-sb-ink', accent: 'text-sb-blue', button: 'bg-sb-blue text-sb-paper' },
}
