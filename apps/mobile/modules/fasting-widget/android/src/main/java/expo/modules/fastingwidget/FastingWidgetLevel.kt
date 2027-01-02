package expo.modules.fastingwidget

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import kotlin.math.roundToInt

/**
 * Шкала хода фазы — заливка карточки снизу вверх: в начале её нет, чем меньше осталось, тем она выше.
 * Рисуется белым с прозрачностью, цвет даёт tint раскладки: так картинка не зависит от тона карточки и темы
 */
internal object FastingWidgetLevel {
  private const val LEVEL_ALPHA = 43
  private const val CORNER_DP = 24f

  fun draw(widthDp: Int, heightDp: Int, density: Float, progress: Float?): Bitmap {
    val width = (widthDp * density).roundToInt()
    val height = (heightDp * density).roundToInt()
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    if (progress == null) return bitmap

    val canvas = Canvas(bitmap)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      color = Color.WHITE
      alpha = LEVEL_ALPHA
    }
    // Рисуем всю карточку, а видна только нижняя часть: низ скруглён, верхний край ровный
    canvas.clipRect(0f, height * (1f - progress.coerceIn(0f, 1f)), width.toFloat(), height.toFloat())
    // До Android 12 лаунчер сам углы не обрезает
    val corner = CORNER_DP * density
    canvas.drawRoundRect(RectF(0f, 0f, width.toFloat(), height.toFloat()), corner, corner, paint)
    return bitmap
  }
}
