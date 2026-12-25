import { Color } from 'three'

export type BodyPalette = {
  /** Ступени нагрузки: не было, мало, норма, много */
  ramp: readonly Color[]
  /** Тело без мышц и мышцы вне выбранной */
  faint: Color
  blue: Color
  ink: Color
  sheet: Color
}

// Смешиваем в sRGB — так же, как color-mix(in srgb) в легенде
const mix = (a: Color, b: Color, t: number) =>
  a.clone().convertLinearToSRGB().lerp(b.clone().convertLinearToSRGB(), t).convertSRGBToLinear()

// Переменные темы и расцветки читаем через проверочный элемент: браузер отдаёт уже готовый rgb()
export const readPalette = (host: HTMLElement): BodyPalette => {
  const probe = host.appendChild(document.createElement('span'))
  const read = (name: string) => {
    probe.style.color = `var(${name})`
    return new Color().setStyle(getComputedStyle(probe).color)
  }
  const [blue, ink, sheet] = [read('--primary'), read('--foreground'), read('--card')]
  probe.remove()
  return {
    ramp: [mix(sheet, ink, 0.3), mix(sheet, blue, 0.42), blue, mix(blue, ink, 0.65)],
    faint: mix(sheet, ink, 0.21),
    blue,
    ink,
    sheet,
  }
}
