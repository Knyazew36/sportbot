import { type Fasting, protocolLabel, toDayMinutes } from '@sportbot/api/entities/fasting';

/**
 * Что виджет знает о голодании — только расписание. Готовых строк нет: состояние меняется и без приложения
 * (окно еды открылось, закрылось), поэтому тексты виджет считает сам по текущему времени — FastingWidgetView.kt модуля
 */
export type FastingWidgetSnapshot = {
  enabled: boolean;
  /** Когда закрывается окно еды, минуты суток */
  fastStartMinutes: number;
  fastMinutes: number;
  /** «16:8» или длина своего режима */
  protocol: string;
};

export const fastingWidgetSnapshot = ({ settings }: Fasting): FastingWidgetSnapshot => ({
  enabled: settings.enabled,
  fastStartMinutes: toDayMinutes(settings.fastStart),
  fastMinutes: settings.fastMinutes,
  protocol: protocolLabel(settings.fastMinutes),
});
