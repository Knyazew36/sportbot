package expo.modules.fastingwidget

import android.content.Context
import org.json.JSONObject

/**
 * Режим и идущее голодание, как их передало приложение. Строк здесь нет намеренно:
 * виджет меняет состояние без приложения (цель взята, окно еды закрылось) и считает их сам по текущему времени
 */
internal data class FastingWidgetSnapshot(
  val enabled: Boolean,
  /** Когда закрывается окно еды, минуты суток */
  val fastStartMinutes: Int,
  /** Длина голода, мин */
  val fastMinutes: Int,
  /** «16:8» у готового режима, у своего — длина голода */
  val protocol: String,
  /** Начало идущего голодания, мс; null — голодание не идёт */
  val startedAt: Long?,
  /** Цель идущего голодания, мин */
  val targetMinutes: Int,
  /** Когда поел в последний раз, мс; null — записей нет */
  val lastEndedAt: Long?
) {
  companion object {
    /** Приложение ещё не открывали или из аккаунта вышли */
    val NOT_SET = FastingWidgetSnapshot(
      enabled = false,
      fastStartMinutes = 20 * 60,
      fastMinutes = 16 * 60,
      protocol = "16:8",
      startedAt = null,
      targetMinutes = 16 * 60,
      lastEndedAt = null
    )

    fun fromJson(raw: String): FastingWidgetSnapshot {
      val json = JSONObject(raw)
      val running = json.optJSONObject("running")
      return FastingWidgetSnapshot(
        enabled = json.getBoolean("enabled"),
        fastStartMinutes = json.getInt("fastStartMinutes"),
        fastMinutes = json.getInt("fastMinutes"),
        protocol = json.getString("protocol"),
        startedAt = running?.getLong("startedAt"),
        targetMinutes = running?.getInt("targetMinutes") ?: json.getInt("fastMinutes"),
        // Записи старой версии приложения поля не содержат
        lastEndedAt = if (json.isNull("lastEndedAt")) null else json.getLong("lastEndedAt")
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
