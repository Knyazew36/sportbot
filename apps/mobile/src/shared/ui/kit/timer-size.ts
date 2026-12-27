// Ширина знаков Oswald в долях кегля: ячейка цифры из Clock и двоеточие
const DIGIT_EM = 0.56;
const SIGN_EM = 0.27;

/**
 * Кегль крупного таймера по длине строки: короткое «01:30» остаётся в полном кегле base,
 * а «1:05:30» и «12:34:56» ужимаются так, чтобы влезть в room (px) без переноса.
 * Отдаётся в <Clock fontSize={…}>
 */
export const timerFontSize = (time: string, base: number, room: number) => {
  const digits = time.replace(/\D/g, '').length;
  const width = digits * DIGIT_EM + (time.length - digits) * SIGN_EM;
  return width > 0 ? Math.floor(Math.min(base, room / width)) : base;
};
