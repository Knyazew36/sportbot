package expo.modules.fastingwidget

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Момент смены состояния (будильник FastingWidgetUpdater) и перевод часов или пояса */
class FastingWidgetTickReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    when (intent.action) {
      ACTION_TICK, Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED ->
        FastingWidgetUpdater.updateAll(context.applicationContext)
    }
  }

  companion object {
    const val ACTION_TICK = "expo.modules.fastingwidget.TICK"
  }
}
