#!/usr/bin/env bash
# Release APK мобилки, который можно скинуть и поставить без компьютера: JS и адрес API вшиты внутрь.
#
#   yarn mobile:apk                  # вариант preview → dist/apk/sportbot-preview-….apk
#   yarn mobile:apk production       # «Спортбот», пакет ru.sportbot.app
#   yarn mobile:apk rustore          # то же для RuStore: без входа через Telegram, только своим ключом
#   yarn mobile:apk preview --keep   # не возвращать android/ к dev-клиенту после сборки
#
# Preview и production — другие id пакета, поэтому ставятся рядом с dev-клиентом, а не поверх него.
# Каждая сборка поднимает patch в apps/mobile/package.json; в файл версия пишется только после успеха.
# minor и major меняются там же руками.
# android/ генерируется под вариант, после сборки скрипт перегенерирует его обратно под development.
set -euo pipefail

VARIANT="${1:-preview}"
KEEP="${2:-}"
ROOT="$(cd "$(dirname "$0")" && pwd)"
MOBILE="$ROOT/apps/mobile"
OUT="$ROOT/dist/apk"

STORE=""
if [[ "$VARIANT" == rustore ]]; then
  VARIANT=production
  STORE=rustore
  PROPS="${SPORTBOT_KEYSTORE_PROPERTIES:-$HOME/.sportbot/keystore.properties}"
  if [[ ! -f "$PROPS" ]]; then
    echo "Нет ключа подписи: $PROPS (см. apps/mobile/README.md, «RuStore»)" >&2
    exit 1
  fi
  if grep -q '"\[' "$MOBILE/src/shared/config/legal-docs.json"; then
    echo "⚠ В legal-docs.json не заполнены оператор, почта или дата — такую сборку в стор не отдавать" >&2
  fi
fi
export EXPO_PUBLIC_STORE="$STORE"

case "$VARIANT" in
  preview | production) ;;
  *)
    echo "Вариант: preview, production или rustore (development — это dev-клиент, см. apps/mobile/README.md)" >&2
    exit 1
    ;;
esac

# Адрес API вшивается при сборке. Release Android не пускает http:// — сразу останавливаемся, а не после 5 минут сборки.
# Сам адрес не печатаем: только проверяем схему
API_URL="$(grep -E '^EXPO_PUBLIC_API_URL=' "$MOBILE/.env" 2>/dev/null | tail -1 | cut -d= -f2- | tr -d '"'"'"' \r' || true)"
if [[ -z "$API_URL" ]]; then
  echo "Нет EXPO_PUBLIC_API_URL в apps/mobile/.env" >&2
  exit 1
fi
if [[ "$API_URL" != https://* ]]; then
  echo "EXPO_PUBLIC_API_URL должен быть https:// — release-сборка Android не ходит по http" >&2
  exit 1
fi

# prebuild --clean не спрашивает про незакоммиченные файлы и не ждёт ввода
export EXPO_NO_GIT_STATUS=1 CI=1

# Путь к package.json относительный: Git Bash не переводит /e/... внутри кода node
VERSION="$(cd "$MOBILE" && node -p "const v = require('./package.json').version.split('.').map(Number); v[2] += 1; v.join('.')")"
export APP_VERSION="$VERSION"
echo "→ Версия $VERSION"

prebuild() {
  (cd "$MOBILE" && APP_VARIANT="$1" node "$(node -p "require.resolve('expo/bin/cli')")" prebuild --platform android --clean --no-install)
}

restore() {
  if [[ "$KEEP" != "--keep" ]]; then
    echo "→ Возвращаю android/ под dev-клиент"
    prebuild development
  fi
}
trap restore EXIT

echo "→ Генерирую android/ под $VARIANT"
prebuild "$VARIANT"

# arm64 — современные телефоны, armeabi-v7a — старые: APK должен встать на любой телефон, которому его скинут
echo "→ Собираю release APK (несколько минут)"
(cd "$MOBILE/android" && APP_VARIANT="$VARIANT" ./gradlew assembleRelease \
  -PreactNativeArchitectures=arm64-v8a,armeabi-v7a --console=plain)

NAME="sportbot-${STORE:-$VARIANT}-$VERSION-$(date +%Y%m%d-%H%M).apk"
mkdir -p "$OUT"
cp "$MOBILE/android/app/build/outputs/apk/release/app-release.apk" "$OUT/$NAME"

# Меняем только строку версии, чтобы не переформатировать package.json
(cd "$MOBILE" && node -e "
  const fs = require('fs')
  const text = fs.readFileSync('package.json', 'utf8')
  fs.writeFileSync('package.json', text.replace(/(\"version\":\s*\")[^\"]*/, (_, key) => key + process.env.APP_VERSION))
")

echo
echo "✓ Готово: dist/apk/$NAME"
echo "  Поставить по USB: adb -d install -r \"dist/apk/$NAME\""
echo "  Или скинуть файл на телефон и открыть (разрешить установку из неизвестных источников)"
