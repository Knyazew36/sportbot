import { type BodyPoints, FIGURE_UNIT, mirrorPoints } from '@sportbot/api/lib/muscle-body'

import femaleUrl from './assets/female.bin?url'
import maleUrl from './assets/male.bin?url'

export type FigureData = BodyPoints & {
  corePositions: Float32Array
  coreIndex: Uint16Array
}

// Порядок кусков файла — как в scripts/muscle-body/generate.mjs
const parse = (buffer: ArrayBuffer): FigureData => {
  const [half = 0, coreVertices = 0, coreIndices = 0] = new Uint32Array(buffer, 0, 3)
  let offset = 12
  const points = new Int16Array(buffer, offset, half * 3)
  offset += points.byteLength
  const core = new Int16Array(buffer, offset, coreVertices * 3)
  offset += core.byteLength
  const coreIndex = new Uint16Array(buffer, offset, coreIndices)
  offset += coreIndex.byteLength
  const normal = new Int8Array(buffer, offset, half * 3)
  offset += normal.byteLength
  const ids = new Int8Array(buffer, offset, half)
  return {
    ...mirrorPoints(points, normal, ids),
    corePositions: Float32Array.from(core, v => v / FIGURE_UNIT),
    coreIndex: coreIndex.slice(),
  }
}

const cache = new Map<string, Promise<FigureData>>()

/** Файл фигуры качается и разбирается один раз за жизнь вкладки */
export const loadFigure = (female: boolean) => {
  const url = female ? femaleUrl : maleUrl
  let figure = cache.get(url)
  if (!figure) {
    figure = fetch(url).then(async response => {
      if (!response.ok) throw new Error(`Фигура не загрузилась: ${response.status}`)
      return parse(await response.arrayBuffer())
    })
    // Неудачу не запоминаем: следующий заход попробует ещё раз
    figure.catch(() => cache.delete(url))
    cache.set(url, figure)
  }
  return figure
}
