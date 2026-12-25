const KEY = 'stale-chunk-reload'
// Если чанк не грузится и после перезагрузки (нет сети, битая сборка), по кругу не ходим
const RETRY_AFTER_MS = 60_000

// После деплоя открытая вкладка просит чанки с прежними хешами, которых на сервере уже нет
export const reloadOnStaleChunk = () => {
  window.addEventListener('vite:preloadError', () => {
    if (Date.now() - Number(sessionStorage.getItem(KEY)) < RETRY_AFTER_MS) return
    sessionStorage.setItem(KEY, String(Date.now()))
    window.location.reload()
  })
}
