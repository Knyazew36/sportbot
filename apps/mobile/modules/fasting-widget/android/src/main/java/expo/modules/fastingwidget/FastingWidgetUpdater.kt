package expo.modules.fastingwidget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.View
import android.widget.RemoteViews

/** Размер виджета: своя раскладка на каждый тон и свой размер кольца */
internal enum class FastingWidgetKind(
  val provider: Class<out FastingWidgetProvider>,
  val fill: Int,
  val done: Int,
  val calm: Int,
  val ringDp: Float,
  val strokeDp: Float
) {
  SMALL(
    FastingWidgetSmallProvider::class.java,
    R.layout.fasting_widget_small_fill,
    R.layout.fasting_widget_small_done,
    R.layout.fasting_widget_small_calm,
    ringDp = 42f,
    strokeDp = 5f
  ),
  MEDIUM(
    FastingWidgetMediumProvider::class.java,
    R.layout.fasting_widget_medium_fill,
    R.layout.fasting_widget_medium_done,
    R.layout.fasting_widget_medium_calm,
    // Меньше, чем 112 в макете: картинка едет в лаунчер через binder, а кольцо на низкой ячейке всё равно сжимается
    ringDp = 96f,
    strokeDp = 9.5f
  ),
  STRIP(
    FastingWidgetStripProvider::class.java,
    R.layout.fasting_widget_strip_fill,
    R.layout.fasting_widget_strip_done,
    R.layout.fasting_widget_strip_calm,
    ringDp = 46f,
    strokeDp = 5f
  );

  fun layout(tone: FastingWidgetTone): Int = when (tone) {
    FastingWidgetTone.FILL -> fill
    FastingWidgetTone.DONE -> done
    FastingWidgetTone.CALM -> calm
  }
}

internal object FastingWidgetUpdater {
  /** Запас к моменту смены состояния: будильник чуть раньше срока показал бы прежнее */
  private const val TICK_SLACK_MS = 1_000L

  /** Точность будильника: минуты хватает, а системе есть с чем его объединить */
  private const val TICK_WINDOW_MS = 60_000L

  /** Перерисовать все поставленные виджеты по текущему времени и завести будильник на следующую смену */
  fun updateAll(context: Context) {
    val manager = AppWidgetManager.getInstance(context)
    val view = fastingWidgetView(FastingWidgetStore.read(context), System.currentTimeMillis())
    var placed = false

    for (kind in FastingWidgetKind.values()) {
      val ids = manager.getAppWidgetIds(ComponentName(context, kind.provider))
      if (ids.isEmpty()) continue
      placed = true
      manager.updateAppWidget(ids, render(context, kind, view))
    }

    schedule(context, if (placed) view.nextAt else null)
  }

  private fun render(context: Context, kind: FastingWidgetKind, view: FastingWidgetView): RemoteViews {
    val density = context.resources.displayMetrics.density
    val views = RemoteViews(context.packageName, kind.layout(view.tone))

    views.setImageViewBitmap(
      R.id.fasting_widget_ring,
      FastingWidgetRing.draw((kind.ringDp * density).toInt(), kind.strokeDp * density, view.ring, view.icon)
    )
    views.setTextViewText(R.id.fasting_widget_label, view.label)
    views.setTextViewText(R.id.fasting_widget_value, view.value)

    if (kind != FastingWidgetKind.STRIP) views.setTextViewText(R.id.fasting_widget_note, view.note)
    if (kind != FastingWidgetKind.SMALL) {
      views.setTextViewText(R.id.fasting_widget_action, view.action.orEmpty())
      views.setViewVisibility(R.id.fasting_widget_action, if (view.action != null) View.VISIBLE else View.GONE)
    }
    if (kind == FastingWidgetKind.MEDIUM) {
      views.setTextViewText(R.id.fasting_widget_detail, view.detail)
      views.setViewVisibility(R.id.fasting_widget_detail, if (view.action == null) View.VISIBLE else View.GONE)
    }

    // Сам виджет ничего не записывает: «Начать» и «Закончить» нажимают уже в приложении
    views.setOnClickPendingIntent(android.R.id.background, openApp(context, view.url))
    return views
  }

  private fun openApp(context: Context, url: String): PendingIntent {
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
      // Схема одна на все варианты сборки — без пакета ссылку мог бы забрать соседний (dev рядом с боевым)
      .setPackage(context.packageName)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    // Адрес входит в идентичность PendingIntent: у «настроить» и экрана голодания они разные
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
