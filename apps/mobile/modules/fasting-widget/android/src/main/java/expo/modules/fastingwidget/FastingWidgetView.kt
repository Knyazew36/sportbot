package expo.modules.fastingwidget

import java.util.Calendar
import java.util.Locale
import kotlin.math.floor
import kotlin.math.roundToInt
import kotlin.math.roundToLong

internal enum class FastingWidgetTone { FILL, DONE, CALM }

internal enum class FastingWidgetIcon { PLUS, TIMER, UTENSILS }

internal data class FastingWidgetView(
  /** FILL — фиолетовая заливка, DONE — мятная, CALM — спокойная карточка */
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
  /** Кнопка в виджете; null — её нет */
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
 * (apps/frontend, pages/fasting-widget): те же пять состояний и те же тексты, время — по часам телефона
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
      detail = "Таймер, напоминания, серия",
      action = "Настроить",
      url = URL_SETUP,
      nextAt = null
    )
  }

  // Целые часы: виджет обновляется редко, и минуты на нём расходились бы с таймером в приложении
  if (snapshot.startedAt != null) {
    val targetMs = snapshot.targetMinutes * MINUTE_MS
    val elapsedMs = (now - snapshot.startedAt).coerceAtLeast(0)
    val goalAt = snapshot.startedAt + targetMs
    val target = (targetMs.toDouble() / HOUR_MS).roundToInt()
    val hours = elapsedMs / HOUR_MS
    val goal = clockOf(goalAt)
    val detail = "Начал в ${clockOf(snapshot.startedAt)} · $protocol"

    if (elapsedMs >= targetMs) {
      return FastingWidgetView(
        tone = FastingWidgetTone.DONE,
        icon = FastingWidgetIcon.UTENSILS,
        ring = 1f,
        label = "Можно есть с",
        value = goal,
        note = "Цель $target ч взята",
        detail = detail,
        action = "Закончить",
        url = URL_FASTING,
        nextAt = null
      )
    }
    return FastingWidgetView(
      tone = FastingWidgetTone.FILL,
      icon = FastingWidgetIcon.TIMER,
      ring = elapsedMs.toFloat() / targetMs,
      label = "Можно есть в",
      value = goal,
      note = if (hours > 0) "Прошло $hours из $target ч" else "Только начал · $target ч",
      detail = detail,
      action = null,
      url = URL_FASTING,
      // Начало могли вписать чуть в будущем (часы спешат): следующий час считаем от начала, а не от «сейчас»
      nextAt = minOf(goalAt, snapshot.startedAt + (hours + 1) * HOUR_MS)
    )
  }

  val calendar = Calendar.getInstance().apply { timeInMillis = now }
  val nowMinutes = calendar.get(Calendar.HOUR_OF_DAY) * 60 + calendar.get(Calendar.MINUTE) +
    calendar.get(Calendar.SECOND) / 60.0
  val eatMinutes = MINUTES_IN_DAY - snapshot.fastMinutes
  val sinceOpen = wrapDay(nowMinutes - (snapshot.fastStartMinutes + snapshot.fastMinutes))

  val sinceStart = wrapDay(nowMinutes - snapshot.fastStartMinutes)
  val lastStart = now - (sinceStart * MINUTE_MS).roundToLong()
  val ate = snapshot.lastEndedAt != null && snapshot.lastEndedAt > lastStart

  if (ate || sinceOpen < eatMinutes) {
    val leftMs = ((MINUTES_IN_DAY - sinceStart) * MINUTE_MS).roundToLong()
    val hours = leftMs / HOUR_MS
    return FastingWidgetView(
      tone = FastingWidgetTone.CALM,
      icon = FastingWidgetIcon.UTENSILS,
      ring = ((MINUTES_IN_DAY - sinceStart) / eatMinutes).coerceAtMost(1.0).toFloat(),
      label = "Есть можно до",
      value = clockOf(now + leftMs),
      note = if (hours > 0) "Ещё больше $hours ч" else "Меньше часа",
      detail = "Дальше ${protocol.substringBefore(':')} ч без еды",
      action = "Начать раньше",
      url = URL_FASTING,
      // Счётчик часов уменьшится либо окно закроется — что раньше
      nextAt = now + if (hours > 0) leftMs - hours * HOUR_MS else leftMs
    )
  }

  val sinceMs = ((sinceOpen - eatMinutes) * MINUTE_MS).roundToLong()
  return FastingWidgetView(
    tone = FastingWidgetTone.CALM,
    icon = FastingWidgetIcon.TIMER,
    ring = 0f,
    label = "Окно закрылось в",
    value = clockOf(now - sinceMs),
    note = "Пора начинать",
    detail = "Режим $protocol",
    action = "Начать",
    url = URL_FASTING,
    // Голодание так и не начали — по расписанию снова откроется окно еды
    nextAt = now + (floor((MINUTES_IN_DAY - sinceOpen) * MINUTE_MS)).toLong()
  )
}
