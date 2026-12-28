package expo.modules.fastingwidget

import android.content.Context
import org.json.JSONObject

/**
 * Расписание голодания, как его передало приложение. Строк здесь нет намеренно: виджет меняет состояние
 * без приложения (окно еды открылось, закрылось) и считает их сам по текущему времени
 */
internal data class FastingWidgetSnapshot(
  val enabled: Boolean,
  /** Когда закрывается окно еды, минуты суток */
  val fastStartMinutes: Int,
  /** Длина голода, мин */
  val fastMinutes: Int,
  /** «16:8» у готового режима, у своего — длина голода */
  val protocol: String
) {
  companion object {
    /** Приложение ещё не открывали или из аккаунта вышли */
    val NOT_SET = FastingWidgetSnapshot(
      enabled = false,
      fastStartMinutes = 20 * 60,
      fastMinutes = 16 * 60,
      protocol = "16:8"
    )

    // Записи прежней версии несут ещё и идущее голодание — лишние поля просто не читаем
    fun fromJson(raw: String): FastingWidgetSnapshot {
      val json = JSONObject(raw)
      return FastingWidgetSnapshot(
        enabled = json.getBoolean("enabled"),
        fastStartMinutes = json.getInt("fastStartMinutes"),
        fastMinutes = json.getInt("fastMinutes"),
        protocol = json.getString("protocol")
      )
    }
  }
}

internal object FastingWidgetStore {
  private const val PREFS = "expo.modules.fastingwidget"
  private const val KEY = "snapshot"

  fun write(context: Context, snapshot: String?) {
    val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    // commit, а не apply: сразу после записи виджет перерисовывается и должен прочитать новое
    if (snapshot == null) prefs.edit().remove(KEY).commit() else prefs.edit().putString(KEY, snapshot).commit()
  }

  fun read(context: Context): FastingWidgetSnapshot {
    val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null)
      ?: return FastingWidgetSnapshot.NOT_SET
    // Битая запись (формат сменился в новой версии) — не повод ронять виджет
    return runCatching { FastingWidgetSnapshot.fromJson(raw) }.getOrDefault(FastingWidgetSnapshot.NOT_SET)
  }
}
