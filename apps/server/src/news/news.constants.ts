import { APP_SCREEN } from '@/bot';

/** Кнопка отписки под каждой новостью. */
export const NEWS_OFF_PAYLOAD = 'nw:off';
/** Сколько получателей берём за один тик: темп внутри тика задаёт очередь BotSender. */
export const NEWS_BATCH = 25;

/** Экраны для кнопки новости: ключ — выбор в админке, значение — startapp (undefined — главный). */
export const NEWS_SCREENS: Record<string, string | undefined> = {
  home: undefined,
  today: APP_SCREEN.today,
  stats: APP_SCREEN.stats,
  fasting: APP_SCREEN.fasting,
  programs: APP_SCREEN.programs,
  templates: APP_SCREEN.templates,
  library: APP_SCREEN.library,
  routines: APP_SCREEN.routines,
  settings: APP_SCREEN.settings,
  support: APP_SCREEN.support,
};
