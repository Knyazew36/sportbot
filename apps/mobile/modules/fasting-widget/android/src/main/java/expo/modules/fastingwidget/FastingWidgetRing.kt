package expo.modules.fastingwidget

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF

/**
 * Кольцо хода со значком фазы. Рисуется белым с прозрачностью, цвет даёт tint раскладки:
 * так картинка не зависит от тона карточки и темы и не перерисовывается при их смене
 */
internal object FastingWidgetRing {
  /** Непрозрачность дорожки под дугой — как в макете (45% цвета текста) */
  private const val TRACK_ALPHA = 115

  /** Значок занимает 36% кольца — как в макете */
  private const val ICON_SHARE = 0.36f

  fun draw(sizePx: Int, strokePx: Float, progress: Float, icon: FastingWidgetIcon): Bitmap {
    val bitmap = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      color = Color.WHITE
      style = Paint.Style.STROKE
      strokeWidth = strokePx
      strokeCap = Paint.Cap.ROUND
    }

    val inset = strokePx / 2
    val oval = RectF(inset, inset, sizePx - inset, sizePx - inset)
    paint.alpha = TRACK_ALPHA
    canvas.drawOval(oval, paint)
    paint.alpha = 255
    val sweep = 360f * progress.coerceIn(0f, 1f)
    if (sweep > 0f) canvas.drawArc(oval, -90f, sweep, false, paint)

    val iconSize = sizePx * ICON_SHARE
    val origin = (sizePx - iconSize) / 2
    paint.strokeJoin = Paint.Join.ROUND
    canvas.translate(origin, origin)
    canvas.scale(iconSize, iconSize)
    // После scale толщина линии тоже в долях значка
    paint.strokeWidth = 0.1f
    canvas.drawPath(iconPath(icon), paint)
    return bitmap
  }

  /** Значки в квадрате 1×1 — упрощённые plus, timer и utensils из набора приложения */
  private fun iconPath(icon: FastingWidgetIcon): Path = Path().apply {
    when (icon) {
      FastingWidgetIcon.PLUS -> {
        moveTo(0.5f, 0.15f); lineTo(0.5f, 0.85f)
        moveTo(0.15f, 0.5f); lineTo(0.85f, 0.5f)
      }
      FastingWidgetIcon.TIMER -> {
        // Головка, корпус и стрелка
        moveTo(0.4f, 0.08f); lineTo(0.6f, 0.08f)
        addCircle(0.5f, 0.58f, 0.34f, Path.Direction.CW)
        moveTo(0.5f, 0.58f); lineTo(0.64f, 0.44f)
      }
      FastingWidgetIcon.UTENSILS -> {
        // Вилка: зубцы дугой и ручка
        moveTo(0.14f, 0.08f); lineTo(0.14f, 0.3f)
        quadTo(0.14f, 0.44f, 0.28f, 0.44f)
        quadTo(0.42f, 0.44f, 0.42f, 0.3f)
        lineTo(0.42f, 0.08f)
        moveTo(0.28f, 0.08f); lineTo(0.28f, 0.92f)
        // Нож: лезвие и ручка
        moveTo(0.82f, 0.92f); lineTo(0.82f, 0.08f)
        quadTo(0.62f, 0.2f, 0.62f, 0.56f)
        lineTo(0.82f, 0.56f)
      }
    }
  }
}
