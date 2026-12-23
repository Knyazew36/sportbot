// Сборка для RuStore: вход через иностранный сервис (Telegram) в ней выключен — 149-ФЗ, ст. 8.
// Значение вшивается при сборке (build-apk.sh, eas.json)
export const IS_RUSTORE = process.env.EXPO_PUBLIC_STORE === 'rustore';
