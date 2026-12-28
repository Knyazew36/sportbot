package expo.modules.fastingwidget

import java.util.Calendar
import java.util.Locale
import kotlin.math.roundToLong

internal enum class FastingWidgetTone { FILL, DONE, CALM }

internal enum class FastingWidgetIcon { PLUS, TIMER, UTENSILS }

internal data class FastingWidgetView(
  /** FILL — фиолетовая заливка (есть нельзя), CALM — спокойная карточка (окно еды); DONE пока не используется */
  val tone: FastingWidgetTone,
  val icon: FastingWidgetIcon,
  /** 0..1 */
  val ring: Float,
  val label: String,
  /** Крупное значение: абсолютное время, оно не устаревает между обновлениями виджета */
  val value: String,
  val note: String,
  /** Вторая подпись, только там, где есть место */
  val detail: String,
  /** Кнопка в виджете — только «Настроить»; null — её нет */
  val action: String?,
  /** Экран, который открывает тап */
  val url: String,
  /** Когда виджет покажет другое (смена состояния или счётчика часов), мс; null — само не изменится */
  val nextAt: Long?
)

private const val MINUTE_MS = 60_000L
private const val HOUR_MS = 3_600_000L
private const val MINUTES_IN_DAY = 1440.0

// Схема из app.config.ts; экраны — ROUTES.FASTING и ROUTES.FASTING_SETUP приложения
private const val URL_FASTING = "sportbot://fasting"
private const val URL_SETUP = "sportbot://fasting/setup"

private fun clockOf(at: Long): String {
  val calendar = Calendar.getInstance().apply { timeInMillis = at }
  return String.format(Locale.US, "%02d:%02d", calendar.get(Calendar.HOUR_OF_DAY), calendar.get(Calendar.MINUTE))
}

private fun wrapDay(minutes: Double): Double = ((minutes % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY

/**
 * Что показать сейчас. Перенос fastingNow (packages/api, entities/fasting) и widgetView макета
 * (apps/frontend, pages/fasting-widget): те же три состояния и те же тексты, время — по часам телефона.
 * Состояние — только по расписанию: кнопок старта и конца в приложении нет
 */
internal fun fastingWidgetView(snapshot: FastingWidgetSnapshot, now: Long): FastingWidgetView {
  val protocol = snapshot.protocol

  if (!snapshot.enabled) {
    return FastingWidgetView(
      tone = FastingWidgetTone.FILL,
      icon = FastingWidgetIcon.PLUS,
      ring = 16f / 24f,
      label = "Голодание",
      value = protocol,
      note = "Настроить окно еды",
      detail = "Расписание, напоминания, серия",
      action = "Настроить",
      url = URL_SETUP,
      nextAt = null
    )
  }

  val calendar = Calendar.getInstance().apply { timeInMillis = now }
  val nowMinutes = calendar.get(Calendar.HOUR_OF_DAY) * 60 + calendar.get(Calendar.MINUTE) +
    calendar.get(Calendar.SECOND) / 60.0
  val sinceStart = wrapDay(nowMinutes - snapshot.fastStartMinutes)
  val fasting = sinceStart < snapshot.fastMinutes
  // До смены состояния: конца отрезка или конца окна еды
  val leftMs = (((if (fasting) snapshot.fastMinutes.toDouble() else MINUTES_IN_DAY) - sinceStart) * MINUTE_MS).roundToLong()
  // Целые часы: виджет обновляется редко, и минуты на нём расходились бы с отсчётом в приложении
  val hours = leftMs / HOUR_MS
  val note = if (hours > 0) "Ещё больше $hours ч" else "Меньше часа"
  // Счётчик часов уменьшится либо состояние сменится — что раньше
  val nextAt = now + if (hours > 0) leftMs - hours * HOUR_MS else leftMs

  if (fasting) {
    return FastingWidgetView(
      tone = FastingWidgetTone.FILL,
      icon = FastingWidgetIcon.TIMER,
      ring = (sinceStart / snapshot.fastMinutes).toFloat(),
      label = "Не ешь до",
      value = clockOf(now + leftMs),
      note = note,
      detail = "Начало в ${clockOf(now - (sinceStart * MINUTE_MS).roundToLong())} · $protocol",
      action = null,
      url = URL_FASTING,
      nextAt = nextAt
    )
  }

  val eatMinutes = MINUTES_IN_DAY - snapshot.fastMinutes
  return FastingWidgetView(
    tone = FastingWidgetTone.CALM,
    icon = FastingWidgetIcon.UTENSILS,
    ring = ((MINUTES_IN_DAY - sinceStart) / eatMinutes).toFloat(),
    label = "Можно есть до",
    value = clockOf(now + leftMs),
    note = note,
    detail = "Дальше ${protocol.substringBefore(':')} ч без еды",
    action = null,
    url = URL_FASTING,
    nextAt = nextAt
  )
}
