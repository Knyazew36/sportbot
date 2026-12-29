import { Platform, StyleSheet, type StyleProp, type TextStyle } from 'react-native';

// Высота от базовой линии до верха знака и хвостов под ней у Oswald в долях кегля, с запасом на «Й»
const OSWALD_SAFE_LEADING = 1.3;

// Родная высота строки Oswald: 1.19 кегля над базовой линией и 0.29 под ней
const OSWALD_NATURAL_LEADING = 1.48;

const lastPx = (classes: string, prefix: 'text' | 'leading') =>
  Number([...classes.matchAll(new RegExp(`(?:^|\\s)${prefix}-\\[([\\d.]+)px\\]`, 'g'))].at(-1)?.[1]);

/**
 * iOS при строке ниже родной высоты шрифта оставляет низ и срезает верх букв: «0» превращался в «U».
 * Добавляем сверху недостающее поле внутрь Text и гасим его отрицательным отступом — вёрстка не сдвигается.
 * И сажает строку выше, чем веб и Android (те урезают поровну сверху и снизу), — сдвигаем вниз на половину разницы.
 * Свои pt-/mt- такому Poster поэтому не задаём: их перебьёт style, отступ — на обёртке
 */
export const posterInset = (classes: string, style: StyleProp<TextStyle>): TextStyle | undefined => {
  if (Platform.OS !== 'ios') return undefined;
  const flat = StyleSheet.flatten(style);
  const fontSize = flat?.fontSize ?? lastPx(classes, 'text');
  const lineHeight = flat?.lineHeight ?? lastPx(classes, 'leading');
  const inset = Math.ceil(fontSize * OSWALD_SAFE_LEADING - lineHeight);
  if (!(inset > 0)) return undefined;
  const shift = Math.max(0, (fontSize * OSWALD_NATURAL_LEADING - lineHeight) / 2);
  return { paddingTop: inset, marginTop: -inset, transform: [{ translateY: shift }] };
};
