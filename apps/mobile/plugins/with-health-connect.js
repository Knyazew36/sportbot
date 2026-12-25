const { withMainActivity } = require('expo/config-plugins')

const IMPORT = 'import dev.matinzd.healthconnect.permissions.HealthConnectPermissionDelegate'
const REGISTER = 'HealthConnectPermissionDelegate.setPermissionDelegate(this)'

// Диалог разрешений Health Connect регистрируется в MainActivity до старта экрана —
// плагин самой react-native-health-connect этого не делает, без строки запрос роняет приложение
module.exports = (config) =>
  withMainActivity(config, (mod) => {
    let source = mod.modResults.contents
    if (!source.includes(REGISTER)) {
      const onCreate = /super\.onCreate\([^)]*\)\n/
      if (!onCreate.test(source)) throw new Error('with-health-connect: в MainActivity нет super.onCreate')
      source = source.replace(onCreate, (line) => `${line}    ${REGISTER}\n`)
      source = source.replace(/^package .*\n/m, (line) => `${line}\n${IMPORT}\n`)
    }
    mod.modResults.contents = source
    return mod
  })
