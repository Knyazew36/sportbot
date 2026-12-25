import type { Colors } from '@/shared/theme/ThemeProvider'

type Rgb = [number, number, number]

const rgb = (color: string): Rgb => {
  const hex = color.replace('#', '')
  const full = hex.length === 3 ? [...hex].map(c => c + c).join('') : hex
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16)) as Rgb
}

export const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i]! - v) * t) as Rgb

export const css = (c: Rgb) => `rgb(${c.map(Math.round).join(',')})`

// Те же доли смешения, что в вебе (widgets/muscle-body/palette.ts)
export const bodyPalette = (colors: Colors) => {
  const [blue, ink, sheet] = [rgb(colors.blue), rgb(colors.ink), rgb(colors.sheet)]
  return {
    /** Ступени нагрузки: не было, мало, норма, много */
    ramp: [mix(sheet, ink, 0.3), mix(sheet, blue, 0.42), blue, mix(blue, ink, 0.65)],
    /** Тело без мышц и мышцы вне выбранной */
    faint: mix(sheet, ink, 0.21),
    blue,
    ink,
    sheet,
    dark: sheet[0] + sheet[1] + sheet[2] < 200,
  }
}

export type BodyPalette = ReturnType<typeof bodyPalette>
