import { type BodyPoints, mirrorPoints } from '@sportbot/api/lib/muscle-body'

import female from './assets/female'
import male from './assets/male'

// Порядок кусков — как в apps/frontend/scripts/muscle-body/generate.mjs: число точек, точки, нормали, мышцы
const parse = (base64: string): BodyPoints => {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  const [half = 0] = new Uint32Array(bytes.buffer, 0, 1)
  const points = new Int16Array(bytes.buffer, 4, half * 3)
  const normals = new Int8Array(bytes.buffer, 4 + points.byteLength, half * 3)
  const ids = new Int8Array(bytes.buffer, 4 + points.byteLength + normals.byteLength, half)
  return mirrorPoints(points, normals, ids)
}

const cache = new Map<boolean, BodyPoints>()

/** Фигура разбирается один раз за жизнь приложения */
export const loadFigure = (isFemale: boolean) => {
  let figure = cache.get(isFemale)
  if (!figure) {
    figure = parse(isFemale ? female : male)
    cache.set(isFemale, figure)
  }
  return figure
}
