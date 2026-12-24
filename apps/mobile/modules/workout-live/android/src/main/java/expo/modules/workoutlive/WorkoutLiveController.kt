package expo.modules.workoutlive

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import android.view.View
import android.widget.RemoteViews

/**
 * Уведомление идущей тренировки: одно на тренировку, живёт вместе с WorkoutLiveService.
 * Таймер тикает сам (хронометр системы), конец отдыха и кнопки меняют уведомление без JS
 */
internal object WorkoutLiveController {
  const val NOTIFICATION_ID = 7301
  const val ACTION_ADD = "expo.modules.workoutlive.ADD"
  const val ACTION_SKIP = "expo.modules.workoutlive.SKIP"

  private const val TAG = "WorkoutLive"
  private const val CHANNEL_ID = "workout-live"
  private const val ADD_SECONDS = 30
  private const val MAX_SEGMENTS = 40

  // Цвета состояний закреплены в packages/brand (BRAND.md, color.state): работа, отдых и пауза, разминка
  private val LIVE = Color.parseColor("#d1ffca")
  private val REST = Color.parseColor("#ffdcae")
  private val WARMUP = Color.parseColor("#ffa98f")

  private val handler = Handler(Looper.getMainLooper())
  private val restEnd = Runnable { onRestEnd() }
  @Volatile
  private var context: Context? = null

  // Пишется из потока модуля и receiver'а, читается сервисом в главном потоке
  @Volatile
  var state: WorkoutLiveState? = null
    private set

  @Synchronized
  fun show(context: Context, next: WorkoutLiveState) {
    this.context = context.applicationContext
    state = next
    ensureChannel(context)
    scheduleRestEnd(next)
    if (WorkoutLiveService.running) notify(context) else WorkoutLiveService.start(context)
  }

  @Synchronized
  fun hide(context: Context) {
    state = null
    handler.removeCallbacks(restEnd)
    WorkoutLiveService.stop(context)
    // Если сервис не дали запустить, уведомление висело само по себе
    context.getSystemService(NotificationManager::class.java).cancel(NOTIFICATION_ID)
  }

  /** Кнопка уведомления: сразу перерисовываем и оставляем нажатие приложению — его таймер отдыха в MMKV */
  @Synchronized
  fun onAction(context: Context, action: String?) {
    val current = state ?: return
    val now = System.currentTimeMillis()
    val (next, type) = when (action) {
      ACTION_ADD -> if (current.canAdd) current.addRest(ADD_SECONDS, now) to "add" else return
      ACTION_SKIP -> if (current.canSkip) current.skipRest() to "skip" else return
      else -> return
    }
    Log.d(TAG, "Кнопка «$type», workoutId=${current.workoutId}")
    WorkoutLiveActions.push(context, type, current.workoutId, now)
    show(context, next)
    WorkoutLiveModule.emitAction()
  }

  fun build(context: Context): Notification? = state?.let { build(context, it) }

  fun notify(context: Context) {
    val notification = build(context) ?: return
    try {
      context.getSystemService(NotificationManager::class.java).notify(NOTIFICATION_ID, notification)
    } catch (error: RuntimeException) {
      // Нет разрешения на уведомления или система отвергла: тренировка идёт и без них
      Log.w(TAG, "Уведомление не показано: ${error.message}")
    }
  }

  // ── Конец отдыха ─────────────────────────────────────────────────────────

  private fun scheduleRestEnd(state: WorkoutLiveState) {
    handler.removeCallbacks(restEnd)
    val to = state.to ?: return
    if (!state.restRunning) return
    // При спящем процессоре Handler сработает при пробуждении экрана: до этого хронометр сам уйдёт в минус
    handler.postDelayed(restEnd, maxOf(0L, to - System.currentTimeMillis()))
  }

  @Synchronized
  private fun onRestEnd() {
    val current = state ?: return
    val context = context ?: return
    val to = current.to ?: return
    if (!current.restRunning) return
    if (to > System.currentTimeMillis()) return scheduleRestEnd(current)
    state = current.restOver()
    notify(context)
  }

  // ── Сборка ──────────────────────────────────────────────────────────────

  /** Свой макет мог не собраться (RemoteViews): тогда простое системное уведомление, а не падение сервиса */
  private fun build(context: Context, state: WorkoutLiveState): Notification =
    try {
      create(context, state, custom = true)
    } catch (error: RuntimeException) {
      Log.e(TAG, "Свой макет не собрался, показываем простое уведомление", error)
      create(context, state, custom = false)
    }

  private fun create(context: Context, state: WorkoutLiveState, custom: Boolean): Notification {
    val builder =
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(context, CHANNEL_ID)
      else @Suppress("DEPRECATION") Notification.Builder(context)

    val headline = listOf(state.exercise, state.step).filter { it.isNotEmpty() }.joinToString(" · ")
    // На отдыхе показываем, что будет после него
    val title = if (state.resting) "Дальше: $headline" else headline
    // У паузы подхода в своём макете время уже стоит крупно на месте таймера, повторять его не нужно
    val paused = state.pausedAt != null
    val detail = listOf(if (paused && (state.resting || !custom)) state.clock else "", state.target)
      .filter { it.isNotEmpty() }
      .joinToString(" · ")

    builder
      .setSmallIcon(R.drawable.workout_live_icon)
      .setContentTitle(title)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setVisibility(Notification.VISIBILITY_PUBLIC)
      .setCategory(Notification.CATEGORY_PROGRESS)
      .setContentIntent(openApp(context, state.url))
    if (detail.isNotEmpty()) builder.setContentText(detail)

    if (custom || paused) {
      // Таймер рисует свой макет (хронометр внутри него), системный хронометр заголовка не нужен
      builder.setShowWhen(false).setUsesChronometer(false)
    } else {
      builder.setShowWhen(true).setUsesChronometer(true)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) builder.setChronometerCountDown(state.to != null)
      builder.setWhen(state.to ?: state.from)
    }

    if (state.canAdd) builder.addAction(action(context, ACTION_ADD, "+$ADD_SECONDS с"))
    if (state.canSkip) builder.addAction(action(context, ACTION_SKIP, "Пропустить"))

    // Полоса подходов уже в макете, системная не нужна. Свой макет на всех версиях, включая 16:
    // у Live Update кастомный вид запрещён, поэтому чип в статус-баре не используем
    // Свой макет подписывает фазу сам, в шапке она была бы второй раз
    if (!custom) builder.setSubText(state.label)

    if (custom) {
      colorized(builder, state, progress = false)
      builder
        .setStyle(Notification.DecoratedCustomViewStyle())
        .setCustomContentView(compactView(context, state, title, detail))
        .setCustomBigContentView(bigView(context, state, title, detail))
    } else {
      colorized(builder, state)
    }

    return builder.build()
  }

  // ── Свой макет ───────────────────────────────────────────

  private fun compactView(context: Context, state: WorkoutLiveState, title: String, detail: String) =
    RemoteViews(context.packageName, R.layout.workout_live_small).also { fill(it, state, title, detail) }

  private fun bigView(context: Context, state: WorkoutLiveState, title: String, detail: String): RemoteViews {
    val views = RemoteViews(context.packageName, R.layout.workout_live_big)
    fill(views, state, state.exercise, state.target)
    views.setTextViewText(R.id.live_label, state.label)
    // Правый блок: где мы, что делаем, какая цель. На разминке и отдыхе — что будет после них
    val upcoming = state.resting || state.phase == WorkoutLiveState.PHASE_WARMUP
    val step = when {
      !upcoming -> state.step
      // «Дальше · Подходы сделаны» бессмыслица: приставляем только к номеру подхода или круга
      state.resting && (state.step.startsWith("Подход ") || state.step.startsWith("Круг ")) -> "Дальше · ${state.step}"
      else -> "Дальше"
    }
    views.setTextViewText(R.id.live_step, step)
    views.setViewVisibility(R.id.live_step, if (step.isEmpty()) View.GONE else View.VISIBLE)
    segments(context, views, state)
    return views
  }

  private fun fill(views: RemoteViews, state: WorkoutLiveState, title: String, detail: String) {
    // Фон задаём сами: colorized работает только у foreground service, а текст всегда чёрный
    views.setInt(R.id.live_root, "setBackgroundColor", paper(state))
    views.setTextViewText(R.id.live_title, title)
    views.setTextViewText(R.id.live_detail, detail)

    if (state.pausedAt != null) {
      views.setViewVisibility(R.id.live_timer, View.GONE)
      views.setViewVisibility(R.id.live_clock, View.VISIBLE)
      views.setTextViewText(R.id.live_clock, state.clock)
      return
    }
    views.setViewVisibility(R.id.live_timer, View.VISIBLE)
    views.setViewVisibility(R.id.live_clock, View.GONE)
    // Chronometer считает от elapsedRealtime, а в состоянии — настенное время
    val target = state.to ?: state.from
    val base = SystemClock.elapsedRealtime() + (target - System.currentTimeMillis())
    views.setChronometerCountDown(R.id.live_timer, state.to != null)
    views.setChronometer(R.id.live_timer, base, null, true)
  }

  /** Ряд плиток-подходов: закрашены сделанные, между упражнениями — просвет */
  private fun segments(context: Context, views: RemoteViews, state: WorkoutLiveState) {
    views.removeAllViews(R.id.live_segments)
    val groups = state.segments.filter { it > 0 }.ifEmpty { listOf(state.setsTotal) }
    if (groups.sum() !in 1..MAX_SEGMENTS) {
      views.setViewVisibility(R.id.live_segments, View.GONE)
      return
    }
    views.setViewVisibility(R.id.live_segments, View.VISIBLE)
    var index = 0
    groups.forEachIndexed { group, size ->
      if (group > 0) views.addView(R.id.live_segments, RemoteViews(context.packageName, R.layout.workout_live_gap))
      repeat(size) {
        val layout = if (index < state.setsDone) R.layout.workout_live_seg_on else R.layout.workout_live_seg_off
        views.addView(R.id.live_segments, RemoteViews(context.packageName, layout))
        index++
      }
    }
  }

  /** Цветное уведомление (работает только у foreground service) и обычная полоса */
  private fun colorized(builder: Notification.Builder, state: WorkoutLiveState, progress: Boolean = true) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      builder.setColor(paper(state)).setColorized(true)
    }
    if (progress && state.setsTotal > 0) builder.setProgress(state.setsTotal, state.setsDone.coerceIn(0, state.setsTotal), false)
  }

  private fun paper(state: WorkoutLiveState) = when {
    state.phase == WorkoutLiveState.PHASE_REST || state.phase == WorkoutLiveState.PHASE_PAUSED -> REST
    state.phase == WorkoutLiveState.PHASE_WARMUP -> WARMUP
    else -> LIVE
  }

  private fun openApp(context: Context, url: String): PendingIntent {
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
      .setPackage(context.packageName)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    return PendingIntent.getActivity(
      context,
      0,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
  }

  private fun action(context: Context, name: String, title: String): Notification.Action {
    val intent = Intent(context, WorkoutLiveActionReceiver::class.java).setAction(name)
    val pending = PendingIntent.getBroadcast(
      context,
      name.hashCode(),
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
    return Notification.Action.Builder(null as Icon?, title, pending).build()
  }

  private fun ensureChannel(context: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = context.getSystemService(NotificationManager::class.java)
    if (manager.getNotificationChannel(CHANNEL_ID) != null) return
    // Тихий канал: уведомление обновляется на каждом подходе и не должно звенеть
    val channel = NotificationChannel(CHANNEL_ID, "Идущая тренировка", NotificationManager.IMPORTANCE_LOW).apply {
      description = "Упражнение, подход и отдых на экране блокировки"
      lockscreenVisibility = Notification.VISIBILITY_PUBLIC
      setShowBadge(false)
      enableVibration(false)
      setSound(null, null)
    }
    manager.createNotificationChannel(channel)
  }
}
