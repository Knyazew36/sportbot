import { createContext, useContext } from 'react';

/** Нужна ли строке RowGroup линейка сверху: у первой её нет */
export const RowDividerContext = createContext(false);

export const useRowDivider = () => useContext(RowDividerContext);
