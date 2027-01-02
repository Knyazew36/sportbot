package expo.modules.fastingwidget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.widget.RemoteViews

internal object FastingWidgetUpdater {
  /** Запас к моменту смены состояния: будильник чуть раньше срока показал бы прежнее */
  private const val TICK_SLACK_MS = 1_000L

  /** Точность будильника: минуты хватает, а системе есть с чем его объединить */
  private const val TICK_WINDOW_MS = 60_000L

  /** Размер карточки, пока лаунчер не сообщил свой */
  private const val DEFAULT_SIZE_DP = 170

  /** Заливка ровная: плотнее 2x не нужно, а картинка в RemoteViews ограничена по памяти */
  private const val MAX_LEVEL_DENSITY = 2f

  /** Перерисовать все поставленные виджеты по текущему времени и завести будильник на следующую смену */
  fun updateAll(context: Context) {
    val manager = AppWidgetManager.getInstance(context)
    val view = fastingWidgetView(FastingWidgetStore.read(context), System.currentTimeMillis())
    val ids = manager.getAppWidgetIds(ComponentName(context, FastingWidgetSmallProvider::class.java))
    // По одному: размеры у поставленных виджетов разные, а заливка рисуется под размер
    ids.forEach { id -> manager.updateAppWidget(id, render(context, view, manager.getAppWidgetOptions(id))) }

    schedule(context, if (ids.isNotEmpty()) view.nextAt else null)
  }

  private fun render(context: Context, view: FastingWidgetView, options: Bundle): RemoteViews {
    val layout = when (view.tone) {
      FastingWidgetTone.FILL -> R.layout.fasting_widget_small_fill
      FastingWidgetTone.DONE -> R.layout.fasting_widget_small_done
    }
    val views = RemoteViews(context.packageName, layout)

    // Портретные размеры: ширина — минимальная из сообщённых, высота — максимальная
    val width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH).takeIf { it > 0 } ?: DEFAULT_SIZE_DP
    val height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT).takeIf { it > 0 } ?: DEFAULT_SIZE_DP
    val icon = when (view.icon) {
      FastingWidgetIcon.PLUS -> R.drawable.fasting_widget_icon_plus
      FastingWidgetIcon.MOON -> R.drawable.fasting_widget_icon_moon
      FastingWidgetIcon.BOWL -> R.drawable.fasting_widget_icon_bowl
    }
    val density = minOf(context.resources.displayMetrics.density, MAX_LEVEL_DENSITY)
    views.setImageViewBitmap(R.id.fasting_widget_level, FastingWidgetLevel.draw(width, height, density, view.progress))
    views.setViewVisibility(R.id.fasting_widget_prefix, if (view.progress == null) View.INVISIBLE else View.VISIBLE)
    views.setImageViewResource(R.id.fasting_widget_icon, icon)
    views.setTextViewText(R.id.fasting_widget_label, view.label)
    views.setTextViewText(R.id.fasting_widget_value, view.value)
    views.setTextViewText(R.id.fasting_widget_note, view.note)

    // Сам виджет ничего не записывает: любой тап открывает приложение
    views.setOnClickPendingIntent(android.R.id.background, openApp(context, view.url))
    return views
  }

  private fun openApp(context: Context, url: String): PendingIntent {
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
      // Схема одна на все варианты сборки — без пакета ссылку мог бы забрать соседний (dev рядом с боевым)
      .setPackage(context.packageName)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    // Адрес входит в идентичность PendingIntent: у настройки и экрана голодания они разные
    return PendingIntent.getActivity(
      context,
      0,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
  }

  private fun schedule(context: Context, at: Long?) {
    val alarms = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val tick = PendingIntent.getBroadcast(
      context,
      0,
      Intent(context, FastingWidgetTickReceiver::class.java).setAction(FastingWidgetTickReceiver.ACTION_TICK),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
    if (at == null) {
      alarms.cancel(tick)
      return
    }
    // RTC без WAKEUP: телефон ради виджета не будим, спящий перерисует его при пробуждении.
    // Неточный будильник разрешения не требует
    alarms.setWindow(AlarmManager.RTC, at + TICK_SLACK_MS, TICK_WINDOW_MS, tick)
  }
}
