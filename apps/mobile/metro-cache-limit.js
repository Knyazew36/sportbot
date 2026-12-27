// Metro читает и пишет кэш через fs.promises без очереди: на тёплом кэше граф открывает тысячи файлов разом,
// и Windows отвечает EMFILE (graceful-fs промисы не оборачивает). Держим одновременно открытыми не больше limit
function limitCacheStore(store, limit = 64) {
  let active = 0;
  const queue = [];

  const run = (task) =>
    new Promise((resolve, reject) => {
      const start = () => {
        active++;
        task()
          .then(resolve, reject)
          .finally(() => {
            active--;
            queue.shift()?.();
          });
      };
      if (active < limit) start();
      else queue.push(start);
    });

  const get = store.get.bind(store);
  const set = store.set.bind(store);
  store.get = (key) => run(() => get(key));
  store.set = (key, value) => run(() => set(key, value));
  return store;
}

module.exports = { limitCacheStore };
