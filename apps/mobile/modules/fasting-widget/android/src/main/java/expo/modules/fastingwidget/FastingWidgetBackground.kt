package expo.modules.fastingwidget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import kotlin.math.roundToInt

/**
 * Фон карточки: уровень хода фазы и крупный значок в углу. Рисуется белым с прозрачностью, цвет даёт tint
 * раскладки: так картинка не зависит от тона карточки и темы
 */
internal object FastingWidgetBackground {
  private const val LEVEL_ALPHA = 43
  private const val MARK_ALPHA = 56

  // Как в макете: значок 92dp выходит за правый край на 16dp и за верхний на 10dp
  private const val MARK_DP = 92f
  private const val MARK_RIGHT_DP = -16f
  private const val MARK_TOP_DP = -10f
  private const val CORNER_DP = 24f

  fun draw(context: Context, widthDp: Int, heightDp: Int, density: Float, level: Float, icon: Int): Bitmap {
    val width = (widthDp * density).roundToInt()
    val height = (heightDp * density).roundToInt()
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)

    // До Android 12 лаунчер сам углы не обрезает
    val corner = CORNER_DP * density
    val card = RectF(0f, 0f, width.toFloat(), height.toFloat())
    canvas.clipPath(Path().apply { addRoundRect(card, corner, corner, Path.Direction.CW) })

    val paint = Paint().apply {
      color = Color.WHITE
      alpha = LEVEL_ALPHA
    }
    canvas.drawRect(0f, height * (1f - level.coerceIn(0f, 1f)), width.toFloat(), height.toFloat(), paint)

    val size = (MARK_DP * density).roundToInt()
    val left = width - size - (MARK_RIGHT_DP * density).roundToInt()
    val top = (MARK_TOP_DP * density).roundToInt()
    context.getDrawable(icon)?.mutate()?.apply {
      alpha = MARK_ALPHA
      setBounds(left, top, left + size, top + size)
      draw(canvas)
    }
    return bitmap
  }
}
