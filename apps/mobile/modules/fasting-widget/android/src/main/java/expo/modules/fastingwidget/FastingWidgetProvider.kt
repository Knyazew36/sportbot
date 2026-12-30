package expo.modules.fastingwidget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context

/** Виджет 2×2. Все поставленные перерисовываются сразу: состояние и будильник у них общие */
class FastingWidgetSmallProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    FastingWidgetUpdater.updateAll(context.applicationContext)
  }

  // Убрали последний виджет: updateAll снимет будильник
  override fun onDisabled(context: Context) {
    FastingWidgetUpdater.updateAll(context.applicationContext)
  }
}
