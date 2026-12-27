import { createContext, useContext } from 'react';

/** Сколько колонок в ChoiceGroup: в две плитка встаёт столбиком */
export const ChoiceColumnsContext = createContext<1 | 2>(1);

export const useChoiceColumns = () => useContext(ChoiceColumnsContext);
