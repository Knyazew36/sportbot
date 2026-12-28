package expo.modules.vkid

import androidx.lifecycle.LifecycleOwner
import com.vk.id.AccessToken
import com.vk.id.VKID
import com.vk.id.VKIDAuthFail
import com.vk.id.auth.AuthCodeData
import com.vk.id.auth.VKIDAuthCallback
import com.vk.id.auth.VKIDAuthParams
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// Только получение кода авторизации: challenge приходит с нашего сервера, поэтому SDK
// не меняет код на токен сам, а отдаёт его в onAuthCode
class VkIdModule : Module() {
  private var initialized = false

  override fun definition() = ModuleDefinition {
    Name("VkId")

    AsyncFunction("authorize") { state: String, codeChallenge: String, promise: Promise ->
      val activity = appContext.currentActivity
      val owner = activity as? LifecycleOwner
      if (activity == null || owner == null) {
        promise.reject(CodedException("ERR_VK_ID", "Нет активного экрана", null))
        return@AsyncFunction
      }
      // Ленивая инициализация: тем, кто не входит через VK, SDK на старте не нужен
      if (!initialized) {
        VKID.init(activity.applicationContext)
        initialized = true
      }

      val callback = object : VKIDAuthCallback {
        override fun onAuth(accessToken: AccessToken) = Unit

        override fun onAuthCode(data: AuthCodeData, isCompletion: Boolean) {
          promise.resolve(mapOf("code" to data.code, "deviceId" to data.deviceId))
        }

        override fun onFail(fail: VKIDAuthFail) {
          // Пользователь закрыл окно сам — это не ошибка
          if (fail is VKIDAuthFail.Canceled) promise.resolve(null)
          else promise.reject(CodedException("ERR_VK_ID", fail.description, null))
        }
      }

      VKID.instance.authorize(
        owner,
        callback,
        VKIDAuthParams {
          this.state = state
          this.codeChallenge = codeChallenge
        },
      )
    }.runOnQueue(Queues.MAIN)
  }
}
