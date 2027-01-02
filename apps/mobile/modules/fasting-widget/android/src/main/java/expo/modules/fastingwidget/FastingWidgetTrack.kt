package expo.modules.fastingwidget

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RectF
import kotlin.math.roundToInt

/**
 * Шкала хода фазы с точкой. Рисуется белым с прозрачностью, цвет даёт tint раскладки:
 * так картинка не зависит от тона карточки и темы
 */
internal object FastingWidgetTrack {
  private const val TRACK_ALPHA = 64
  private const val HEIGHT_DP = 14f
  private const val BAR_DP = 8f
  private const val DOT_RADIUS_DP = 5f
  private const val GAP_RADIUS_DP = 7f

  fun draw(widthDp: Int, density: Float, progress: Float?): Bitmap {
    val width = (widthDp * density).roundToInt()
    val height = (HEIGHT_DP * density).roundToInt()
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE }

    val radius = BAR_DP * density / 2
    val middle = height / 2f
    paint.alpha = TRACK_ALPHA
    canvas.drawRoundRect(RectF(0f, middle - radius, width.toFloat(), middle + radius), radius, radius, paint)
    if (progress == null) return bitmap

    val passed = width * progress.coerceIn(0f, 1f)
    paint.alpha = 255
    canvas.drawRoundRect(RectF(0f, middle - radius, passed, middle + radius), radius, radius, paint)

    // Точка не выезжает за края; просвет вокруг неё вырезан, чтобы сквозь него был виден цвет карточки
    val gap = GAP_RADIUS_DP * density
    val center = passed.coerceIn(gap, width - gap)
    paint.xfermode = PorterDuffXfermode(PorterDuff.Mode.CLEAR)
    canvas.drawCircle(center, middle, gap, paint)
    paint.xfermode = null
    canvas.drawCircle(center, middle, DOT_RADIUS_DP * density, paint)
    return bitmap
  }
}
