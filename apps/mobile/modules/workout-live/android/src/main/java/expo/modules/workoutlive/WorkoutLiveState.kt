package expo.modules.workoutlive

import org.json.JSONObject

/**
 * Что показать в уведомлении. Тексты собирает приложение (src/widgets/workout-live/model/live-props.ts),
 * здесь только фаза и время: их сервис меняет сам, когда JS спит — конец отдыха и кнопки уведомления
 */
internal data class WorkoutLiveState(
  val workoutId: Int,
  val startedAt: Long,
  val url: String,
  val title: String,
  val exercise: String,
  val step: String,
  val target: String,
  val phase: String,
  val label: String,
  val from: Long,
  val to: Long?,
  val pausedAt: Long?,
  val clock: String,
  val startable: Boolean,
  val startRound: Boolean
) {
  val resting get() = phase == PHASE_REST || phase == PHASE_REST_OVER

  /** Отсчёт отдыха идёт (не на паузе и время не вышло) */
  val restRunning get() = phase == PHASE_REST && pausedAt == null && to != null

  /** Кнопки: прибавить можно только идущему отдыху. Где есть «Начать», «Пропустить» не нужна */
  val canAdd get() = restRunning || phase == PHASE_REST_OVER
  // Пропуск вышедшего отдыха дал бы зелёное «Тренировка идёт», хотя подход не начат
  val canSkip get() = resting && !canStart
  val canStart get() = phase == PHASE_REST_OVER && startable

  /** Время отдыха вышло: дальше счёт вверх от конца отдыха, как на экране тренировки */
  fun restOver() = copy(phase = PHASE_REST_OVER, label = "Пора к подходу", from = to ?: from, to = null, pausedAt = null)

  /** Как timer.add в приложении: от конца отдыха или от «сейчас», если время уже вышло */
  fun addRest(seconds: Int, now: Long): WorkoutLiveState {
    val endsAt = maxOf(to ?: now, now) + seconds * 1000L
    return copy(phase = PHASE_REST, label = "Отдых", to = endsAt, pausedAt = null)
  }

  /** Отдых закончен: тренировка идёт дальше, счёт от её начала */
  fun skipRest() = copy(phase = PHASE_WORKOUT, label = "Тренировка идёт", from = startedAt, to = null, pausedAt = null)

  /** Следующий подход пошёл: секундомер с нажатия */
  fun startSet(now: Long) = copy(phase = PHASE_SET, label = "Подход идёт", from = now, to = null, pausedAt = null)

  companion object {
    const val PHASE_WARMUP = "warmup"
    const val PHASE_REST = "rest"
    const val PHASE_REST_OVER = "restOver"
    const val PHASE_PAUSED = "paused"
    const val PHASE_SET = "set"
    const val PHASE_WORKOUT = "workout"

    fun fromJson(raw: String): WorkoutLiveState {
      val json = JSONObject(raw)
      return WorkoutLiveState(
        workoutId = json.getInt("workoutId"),
        startedAt = json.getLong("startedAt"),
        url = json.getString("url"),
        title = json.getString("title"),
        exercise = json.getString("exercise"),
        step = json.optString("step"),
        target = json.optString("target"),
        phase = json.getString("phase"),
        label = json.getString("label"),
        from = json.getLong("from"),
        to = json.optLongOrNull("to"),
        pausedAt = json.optLongOrNull("pausedAt"),
        clock = json.optString("clock"),
        startable = json.optBoolean("startable"),
        startRound = json.optBoolean("startRound")
      )
    }

    private fun JSONObject.optLongOrNull(key: String) = if (isNull(key)) null else getLong(key)
  }
}
