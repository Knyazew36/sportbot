## 1. Сервер: pull и push

- [x] 1.1 `SyncVacuumSessionRowDto` (`id`, `clientId`, `date`, `startedAt`, `level`, `pose`, `targetHolds`, `targetSeconds`, `holds`, `updatedAt`) и поле `vacuumSessions` в `SyncPullResponseDto`
- [x] 1.2 `sync-pull.service.ts`: занятия пользователя с тем же фильтром `changed`, что у остальных; `VacuumSession` в `SYNC_ENTITIES`
- [x] 1.3 `vacuum/dto/sync/sync-vacuum-save.dto.ts`: поля `CreateVacuumSessionDto` без `clientId` (берётся из операции)
- [x] 1.4 `vacuum-sync.service.ts` по образцу `stretch-session-sync.service.ts`: `vacuum.save` — если есть надгробие этого пользователя с `entity = 'VacuumSession'` и этим `clientId`, ответ `skipped`; иначе `VacuumService.create` и `ids` с серверным id
- [x] 1.5 Там же `vacuum.delete`: удаление по `clientId` и `userId`; записи нет — `skipped`
- [x] 1.6 Подключить в `vacuum.module.ts` (импорт `SyncModule`), логи с `userId` и id занятия

## 2. Сервер: слияние гостя

- [x] 2.1 `SyncMergeVacuumSessionDto` с теми же проверками, что у создания, и необязательное `vacuumSessions` в `SyncMergeDto` (не больше `SYNC_MERGE_LIMIT`)
- [x] 2.2 `sync-merge.service.ts`: вставка с `skipDuplicates`; без `pose` — поза по уровню; чужие `clientId` считаются непринятыми в `foreignRows`
- [x] 2.3 Перегенерировать `packages/api/generated` (`api:generate` с живого сервера)

## 3. Мобилка: база и синк

- [x] 3.1 Таблица `vacuum_sessions` в `schema.ts` (ключ `clientId`, `id` может быть пустым, `pose`, `holds` в JSON, индекс по `startedAt`), миграция через `yarn db:generate`
- [x] 3.2 Следующая миграция удаляет `cursor` из `meta` (по образцу `0022_resync_after_fasting.sql`), чтобы следующий синк взял полный снимок
- [x] 3.3 `apply-pull.ts`: таблица в `OWN_TABLES`, upsert `res.vacuumSessions ?? []` мимо строк с неотправленными операциями, надгробие `VacuumSession`
- [x] 3.4 `apply-push.ts`: таблица в `WITH_SERVER_ID`; на `skipped` для `vacuum.save` локальная строка удаляется
- [x] 3.5 `table-domains.ts`: `vacuum_sessions` → домен `vacuum`

## 4. Мобилка: записи и перенос гостя

- [x] 4.1 `write-vacuum.ts`: `saveVacuumSession` — новая строка или дописанные подходы (уровень, поза, цель не меняются; список не длиннее сохранённого ничего не делает) и операция `vacuum.save` с полным состоянием, всё одной транзакцией
- [x] 4.2 Там же `deleteVacuumSession`: удалить строку и поставить `vacuum.delete`
- [x] 4.3 `read-vacuum.ts`: занятия свежие первыми в виде, пригодном для `suggestedLevel` и `suggestedPose` (с `clientId`)
- [x] 4.4 `db/guest-transfer.ts`: занятия в `RECORD_TABLES` и в `readSnapshot`
- [x] 4.5 `features/guest-transfer/chunks.ts`: вид `vacuumSessions` в `KINDS` и в пустой пачке
- [x] 4.6 `pages/guest-transfer/constants.ts`: в предупреждении о стирании аккаунта назвать вакуум

## 5. Тесты и проверка

- [x] 5.1 `apps/server/test/vacuum/sync.int-spec.ts`, push: повтор `opId` и новый `opId` с тем же занятием, короткий список, чужой `clientId` (save → `rejected`, delete → `skipped`), delete и повтор, save после удаления → `skipped` и записи нет
- [x] 5.2 Там же pull и merge: полный снимок и только изменённое, поза в строке, надгробие после удаления, чужих занятий нет; слияние дважды без дублей, без поля `vacuumSessions`, с чужим `clientId` → `skipped`
- [x] 5.3 `apps/mobile/test/vacuum-sync.int-spec.ts`: сохранение и удаление ставят операции; pull не трогает неотправленное; надгробие удаляет строку; `skipped` на save убирает копию; миграция на базе с курсором и очередью сбрасывает курсор и сохраняет очередь
- [x] 5.4 `apps/mobile/test/guest-transfer.int-spec.ts`: занятие гостя переезжает с позой при «объединить»; гость только с вакуумом и непустой аккаунт — выбор предлагается, данные не удаляются
- [ ] 5.5 Прогнать `npx vitest run -c vitest.integration.config.ts` в `apps/server` и `yarn test` в `apps/mobile`; `tsc` в `apps/server` и `apps/mobile` (известные сторонние ошибки мобилки отделить от своих)
