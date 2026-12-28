const { withAppBuildGradle } = require('expo/config-plugins')

const MARKER = '// vk-id'

// VK ID SDK читает параметры приложения из manifest placeholders: без них сборка не проходит,
// поэтому без настроек подставляем заглушки — кнопки VK в таком приложении всё равно нет
module.exports = (config) =>
  withAppBuildGradle(config, (mod) => {
    const clientId = process.env.EXPO_PUBLIC_VKID_CLIENT_ID || '0'
    const clientSecret = process.env.VKID_CLIENT_SECRET || 'not-configured'
    // Значения уходят в gradle-строку: чужие символы сломали бы скрипт сборки
    if (!/^\d+$/.test(clientId) || !/^[\w-]+$/.test(clientSecret)) {
      throw new Error('with-vk-id: неверный формат EXPO_PUBLIC_VKID_CLIENT_ID или VKID_CLIENT_SECRET')
    }

    let source = mod.modResults.contents
    if (!source.includes(MARKER)) {
      const anchor = /defaultConfig\s*\{\n/
      if (!anchor.test(source)) throw new Error('with-vk-id: в app/build.gradle нет defaultConfig')
      source = source.replace(
        anchor,
        (line) => `${line}        ${MARKER}
        manifestPlaceholders += [
            VKIDClientID: "${clientId}",
            VKIDClientSecret: "${clientSecret}",
            VKIDRedirectHost: "vk.ru",
            VKIDRedirectScheme: "vk${clientId}",
        ]
`,
      )
    }
    mod.modResults.contents = source
    return mod
  })
