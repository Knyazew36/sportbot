import { requireOptionalNativeModule } from 'expo';

type FastingWidgetModule = {
  /** snapshot — JSON FastingWidgetSnapshot; null — «не настроено» */
  update: (snapshot: string | null) => Promise<void>;
};

// Нативный модуль modules/fasting-widget, есть только на Android.
// Optional: в старой сборке dev client и на iOS его нет — приложение работает без виджета
export const FastingWidget = requireOptionalNativeModule<FastingWidgetModule>('FastingWidget');
