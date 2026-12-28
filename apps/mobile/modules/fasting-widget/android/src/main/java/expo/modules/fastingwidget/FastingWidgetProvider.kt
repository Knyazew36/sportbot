package expo.modules.fastingwidget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context

/**
 * Общая часть трёх размеров. Перерисовываются все сразу: состояние у них одно,
 * а будильник на следующую смену — общий
 */
abstract class FastingWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    FastingWidgetUpdater.updateAll(context.applicationContext)
  }

  // Убрали последний виджет этого размера: если других нет, updateAll снимет будильник
  override fun onDisabled(context: Context) {
    FastingWidgetUpdater.updateAll(context.applicationContext)
  }
}

class FastingWidgetSmallProvider : FastingWidgetProvider()

class FastingWidgetMediumProvider : FastingWidgetProvider()

class FastingWidgetStripProvider : FastingWidgetProvider()
