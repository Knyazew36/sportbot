// Ширина знаков Oswald в em: ячейка цифры из Digits и двоеточие
const DIGIT_EM = 0.56
const SIGN_EM = 0.27

// Кегль крупного таймера по длине строки: короткое «01:30» остаётся в полном кегле base,
// а «1:05:30» и «12:34:56» ужимаются так, чтобы влезть в room без переноса
export const timerFontSize = (time: string, base: string, room: string) => {
  const digits = time.replace(/\D/g, '').length
  const width = digits * DIGIT_EM + (time.length - digits) * SIGN_EM
  return { fontSize: `min(${base}, calc(${room} / ${width.toFixed(2)}))` }
}
