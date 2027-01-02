## 1. Основа

- [x] 1.1 `shared/local/entities/vacuum/api.ts` и `index.ts` по образцу `entities/fasting`: `useVacuumSessions` (ключ `['vacuum']`, `read: readVacuumSessions`, `instant`, `fallback` — `vacuumControllerList({ limit: 1000 })` в форме `LocalVacuumSession`), `useSaveVacuumSession` (`useLocalMutation`, `skipSuccessToast` с комментарием), `useDeleteVacuumSession` по `clientId` (`successMessage: 'Удалил занятие'`)
- [x] 1.2 `shared/config/routes.ts`: `VACUUM: '/vacuum'`, `VACUUM_RUN: '/vacuum/run'`; тонкие роуты `app/(app)/vacuum/index.tsx` и `run.tsx`
- [x] 1.3 `widgets/vacuum/labels.ts`: `POSE_LABEL`, `poseOptions`, `levelSummary` — как в вебе; `SET_OF_FORMS` в `shared/lib/plural-forms.ts`

## 2. Страница `/vacuum`

- [x] 2.1 `pages/vacuum/model/use-vacuum-flow.ts` — как в вебе, плюс сброс ручного выбора позы и уровня, когда на страницу вернулись после занятия
- [x] 2.2 Блоки `LevelHero`, `PosePicker`, `LevelPicker`, `ContraNote`, `Technique` и `technique-steps.ts` на мобильном ките, тексты из веба дословно
- [x] 2.3 `VacuumPage.tsx`: шапка с «Назад», состояния загрузки и ошибки, липкая «Начать» с `level` и `pose` в параметрах (только когда занятия прочитаны)
- [x] 2.4 Двойное нажатие «Начать» (здесь и на плитке «Сегодня») открывает один экран занятия: поведение `push`/`navigate` сверить с документацией expo-router установленной версии

## 3. Занятие `/vacuum/run`

- [x] 3.1 `model/use-vacuum-run-flow.ts` — перенос веб-хука: время от отметок, сохранение полного списка после каждого подхода, «Отпустил» меньше секунды не подход, «Закончить» без подходов закрывает без записи; вибрация `timerEndSignal` по профилю
- [x] 3.2 Вместо `visibilitychange` — `AppState`: при возврате в приложение время пересчитывается сразу, подготовка начинается заново; пока приложение не `active`, удержание не стартует
- [x] 3.3 `RunStage`, `RunRing`, `SetBars`, `lib/run-texts.ts`; `useKeepAwake`, пока занятие идёт
- [x] 3.4 «Пропустить отдых» не нажимается первую секунду после появления
- [x] 3.5 `RunSummary`: «Занятие сохранено» / «Занятие не сохранено» с повтором, удержано всего, что значит занятие для уровня, подходы с пометкой «по цели»/«короче цели»
- [x] 3.6 `VacuumRunPage.tsx`: неверные `level` или `pose` — редирект на `/vacuum`; занятие не ждёт загрузки истории; закрытие возвращает туда, откуда начали (без истории — `/vacuum`), кнопкой и системной «Назад»

## 4. Статистика и входы

- [x] 4.1 `pages/stats`: вкладка `vacuum` в `use-tab.ts`, показ в `use-stats-tabs.ts` только при наличии занятий, в `StatsPage.tsx` возврат на «Прогресс», если вкладка пропала
- [x] 4.2 `VacuumTab`, `VacuumHoldChart` (`SoftBarTrend`, одна поза, до 30 дней, переключатель поз при двух и более, текст вместо графика при одном дне)
- [x] 4.3 `VacuumHistory` и `history-text.ts`: свежие первыми, порциями с «Показать ещё», удаление через `ConfirmAction` по `clientId`
- [x] 4.4 `widgets/vacuum/VacuumEntry.tsx` и его вызов в `ProgramsPage.tsx` после `FastingEntry`
- [x] 4.5 «Сегодня»: `VacuumBlock`, `VacuumTile` (тело ведёт на `/vacuum`, «Начать» — сразу в занятие), `VacuumPromo`, `use-vacuum-promo.ts` (флаг `sb:vacuum-promo-hidden` в `storage`); блок после `FastingBlock` под тем же условием `!empty`

## 5. Проверка

- [x] 5.1 `yarn lint && yarn check-types`: в новых и изменённых файлах ошибок нет; старые ошибки вне правок перечислить отдельно
- [x] 5.2 `yarn test` в `apps/mobile` проходит
- [x] 5.3 Проверить вёрстку при ширине 375px и крупном шрифте: «на четвереньках» в карточке уровня и на плитке, шесть уровней в ряд, пять вкладок статистики, строка истории с 5 подходами; если проверено только по коду — прямо сказать и перечислить, что посмотреть на устройстве
