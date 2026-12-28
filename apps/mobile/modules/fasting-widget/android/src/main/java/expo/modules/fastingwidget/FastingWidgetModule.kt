package expo.modules.fastingwidget

import android.content.Context
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FastingWidgetModule : Module() {
  private val context: Context
    get() = requireNotNull(appContext.reactContext) { "React context недоступен" }.applicationContext

  override fun definition() = ModuleDefinition {
    Name("FastingWidget")

    /** Передать виджету режим и идущее голодание. snapshot — JSON FastingWidgetSnapshot; null — «не настроено» */
    AsyncFunction("update") { snapshot: String? ->
      FastingWidgetStore.write(context, snapshot)
      FastingWidgetUpdater.updateAll(context)
    }
  }
}
