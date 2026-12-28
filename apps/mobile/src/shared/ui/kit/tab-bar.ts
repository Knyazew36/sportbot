// Геометрия острова в dp: по этим числам считается место пилюли, и увеличенный системный шрифт не должен их развести.
// ITEM — наименьший свёрнутый пункт (иконка 22 + поля по 11),
// на деле пункты делят ширину колонки поровну, INSET и GAP — поле острова и зазор
export const TAB = { item: 44, height: 48, inset: 6, gap: 4, border: 1, top: 8, bottom: 12, icon: 22, label: 6 } as const;

/** Отступ острова от низа: не меньше 12 и не под жестовой полосой */
export const tabBarBottom = (bottomInset: number) => Math.max(TAB.bottom, bottomInset);

/** Сколько низа экрана занимает меню-остров (--sb-nav-h фронта): пункт, поля, рамка и отступ снизу */
export const tabBarHeight = (bottomInset: number) => TAB.height + 2 * (TAB.inset + TAB.border) + tabBarBottom(bottomInset);
