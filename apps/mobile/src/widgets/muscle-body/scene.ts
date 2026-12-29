import { PaintStyle, PointMode, Skia, type SkPicture, StrokeCap } from '@shopify/react-native-skia'
import {
  BASE_DOT_SIZE,
  type BodyPoints,
  CAMERA_FOV,
  CLOSE_UP,
  DOT_SIZE,
  MUSCLE_CODES,
  MUSCLE_VIEW,
  OVERVIEW,
  START_ANGLE,
} from '@sportbot/api/lib/muscle-body'

import { type BodyPalette, css, mix } from './palette'

type Options = {
  onFrame: (picture: SkPicture) => void
  /** Тап по фигуре: код мышцы или null — мимо мышц */
  onPick: (code: string | null) => void
  /** Фигура повернулась спиной или лицом */
  onSide: (back: boolean) => void
  /** Без анимаций: системная настройка «уменьшить движение» */
  still: boolean
  /** Мышцы заливаются на глазах, а не стоят раскрашенными с первого кадра */
  reveal?: boolean
}

// Камера чуть выше точки, на которую смотрит
const LIFT = 0.12
// Свет сверху слева, как в вебе
const LIGHT = [-0.65, 0.45, 0.6].map(v => v / Math.hypot(0.65, 0.45, 0.6))
const SHADES = 5
// Мельчание точек к краям фигуры
const FACING = [0.72, 0.92, 1.09]
// Сетка глубины вместо сердцевины: точки, что дальше ближайшей в своей клетке, закрыты телом
const CELL = 6
const HIDDEN_DEPTH = 0.07
// Тап дальше этого от любой точки — мимо фигуры
const TAP_REACH = 14

type Point = { x: number; y: number }

// Фигура из точек без React: проекция, свет и отсечение — здесь, Skia только рисует круги.
// Кадры считаются только пока что-то движется
export const createBodyScene = ({ onFrame, onPick, onSide, still, reveal }: Options) => {
  const levels = new Float32Array(MUSCLE_CODES.length)
  const shown = new Float32Array(MUSCLE_CODES.length)
  // Группа — мышца (последняя — тело без мышц) × тон света × размер
  const groups = MUSCLE_CODES.length + 1
  const buckets: Point[][] = Array.from({ length: groups * SHADES * FACING.length }, () => [])
  const paint = Skia.Paint()
  paint.setStyle(PaintStyle.Stroke)
  paint.setStrokeCap(StrokeCap.Round)
  paint.setAntiAlias(true)

  let palette: BodyPalette | null = null
  let figure: BodyPoints | null = null
  // Один объект на точку фигуры на всё время: новые на каждом кадре забивали сборщик мусора
  let dots: Point[] = []
  let screen = new Float32Array(0)
  let depths = new Float32Array(0)
  let visible = new Int32Array(0)
  let visibleCount = 0
  let grid = new Float32Array(0)
  let width = 0
  let height = 0
  let selected = -1
  let target = START_ANGLE
  let angle = START_ANGLE
  let velocity = 0
  let lookAt = OVERVIEW.height
  let distance = OVERVIEW.distance
  let dragging = false
  let back = false
  let started = false
  let frame = 0
  let last = 0

  const draw = () => {
    if (!figure || !palette || !width || !height) return
    const { positions, normals, muscle } = figure
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    const length = Math.hypot(LIFT, distance)
    const [upY, upZ] = [distance / length, -LIFT / length]
    const [forwardY, forwardZ] = [-LIFT / length, -distance / length]
    const focal = height / 2 / Math.tan((CAMERA_FOV * Math.PI) / 360)
    const columns = Math.ceil(width / CELL)
    const rows = Math.ceil(height / CELL)
    if (grid.length !== columns * rows) grid = new Float32Array(columns * rows)
    grid.fill(Infinity)
    buckets.forEach(b => (b.length = 0))
    visibleCount = 0

    // Проход 1: проекция и ближайшая глубина в каждой клетке
    for (let i = 0; i < muscle.length; i++) {
      depths[i] = 0
      const nz = normals[i * 3 + 2]! * cos - normals[i * 3]! * sin
      if (normals[i * 3 + 1]! * -forwardY + nz * -forwardZ < -0.15) continue
      const x = positions[i * 3]! * cos + positions[i * 3 + 2]! * sin
      const y = positions[i * 3 + 1]! - (lookAt + LIFT)
      const z = positions[i * 3 + 2]! * cos - positions[i * 3]! * sin - distance
      const depth = y * forwardY + z * forwardZ
      const sx = width / 2 + (x * focal) / depth
      const sy = height / 2 - ((y * upY + z * upZ) * focal) / depth
      if (sx < 0 || sy < 0 || sx >= width || sy >= height) continue
      depths[i] = depth
      screen[i * 2] = sx
      screen[i * 2 + 1] = sy
      const cell = Math.floor(sy / CELL) * columns + Math.floor(sx / CELL)
      if (depth < grid[cell]!) grid[cell] = depth
    }

    // Проход 2: незакрытые точки раскладываем по группам одного цвета и размера
    for (let i = 0; i < muscle.length; i++) {
      const depth = depths[i]!
      if (!depth) continue
      const sx = screen[i * 2]!
      const sy = screen[i * 2 + 1]!
      if (depth > grid[Math.floor(sy / CELL) * columns + Math.floor(sx / CELL)]! + HIDDEN_DEPTH) continue
      const nx = normals[i * 3]! * cos + normals[i * 3 + 2]! * sin
      const ny = normals[i * 3 + 1]!
      const nz = normals[i * 3 + 2]! * cos - normals[i * 3]! * sin
      const vy = ny * upY + nz * upZ
      const vz = -(ny * forwardY + nz * forwardZ)
      const lit = Math.max(0, nx * LIGHT[0]! + vy * LIGHT[1]! + vz * LIGHT[2]!)
      const shade = Math.min(SHADES - 1, Math.floor(lit * SHADES))
      const size = vz < 0.35 ? 0 : vz < 0.75 ? 1 : 2
      const id = muscle[i]! < 0 ? MUSCLE_CODES.length : muscle[i]!
      const dot = dots[i]!
      dot.x = sx
      dot.y = sy
      buckets[(id * SHADES + shade) * FACING.length + size]!.push(dot)
      visible[visibleCount++] = i
    }

    const recorder = Skia.PictureRecorder()
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, width, height))
    const { ramp, faint, blue, ink, sheet, dark } = palette
    const bright = dark ? ink : sheet
    const deep = dark ? sheet : ink
    for (let id = 0; id < groups; id++) {
      let color = faint
      let size: number = BASE_DOT_SIZE
      if (id < MUSCLE_CODES.length) {
        const value = shown[id]!
        const low = Math.floor(value)
        const high = Math.min(3, low + 1)
        color = mix(ramp[low]!, ramp[high]!, value - low)
        size = DOT_SIZE[low]! + (DOT_SIZE[high]! - DOT_SIZE[low]!) * (value - low)
        // Выбранная — всегда в полный цвет, даже без нагрузки: сколько подходов, сказано в подписи
        if (selected === id) [color, size] = [blue, DOT_SIZE[3] + 0.0012]
        else if (selected >= 0) [color, size] = [mix(color, faint, 0.85), BASE_DOT_SIZE]
      }
      for (let shade = 0; shade < SHADES; shade++) {
        const lit = shade / (SHADES - 1)
        const tone =
          lit > 0.5
            ? mix(color, mix(color, bright, 0.12), (lit - 0.5) * 2)
            : mix(mix(color, deep, 0.24), color, lit * 2)
        paint.setColor(Skia.Color(css(tone)))
        for (let f = 0; f < FACING.length; f++) {
          const points = buckets[(id * SHADES + shade) * FACING.length + f]!
          if (!points.length) continue
          paint.setStrokeWidth((size * FACING[f]! * focal) / distance)
          canvas.drawPoints(PointMode.Points, points, paint)
        }
      }
    }
    onFrame(recorder.finishRecordingAsPicture())
  }

  // Шаг анимации; true — ещё не приехали и нужен следующий кадр
  const step = (dt: number) => {
    let busy = false
    const follow = (from: number, to: number, speed: number) => {
      if (still || Math.abs(to - from) < 0.002) return to
      busy = true
      return from + (to - from) * (1 - Math.exp(-dt * speed))
    }
    if (!dragging) {
      if (!still && Math.abs(velocity) > 0.001) {
        target += velocity
        velocity *= Math.pow(0.02, dt)
        busy = true
      }
      angle = follow(angle, target, 8)
    }
    const view = selected < 0 ? null : MUSCLE_VIEW[MUSCLE_CODES[selected]!]
    lookAt = follow(lookAt, view?.height ?? OVERVIEW.height, 6)
    distance = follow(distance, view ? CLOSE_UP : OVERVIEW.distance, 6)
    shown.forEach((value, i) => (shown[i] = follow(value, levels[i]!, reveal ? 2.5 : 6)))
    if (Math.cos(target) < 0 !== back) {
      back = !back
      onSide(back)
    }
    return busy
  }

  const render = (now: number) => {
    const dt = Math.min(0.05, (now - (last || now - 16)) / 1000)
    last = now
    const busy = step(dt)
    draw()
    frame = busy ? requestAnimationFrame(render) : 0
    if (!busy) last = 0
  }
  const request = () => {
    if (!frame) frame = requestAnimationFrame(render)
  }

  const turnTo = (next: number) => {
    // Крутим по короткой дуге от текущего положения
    target = next + Math.round((angle - next) / (Math.PI * 2)) * Math.PI * 2
    velocity = 0
    request()
  }

  return {
    setFigure(data: BodyPoints) {
      figure = data
      dots = Array.from({ length: data.muscle.length }, () => ({ x: 0, y: 0 }))
      screen = new Float32Array(data.muscle.length * 2)
      depths = new Float32Array(data.muscle.length)
      visible = new Int32Array(data.muscle.length)
      visibleCount = 0
      if (!started && !reveal) shown.set(levels)
      started = true
      request()
    },
    setSize(nextWidth: number, nextHeight: number) {
      width = nextWidth
      height = nextHeight
      request()
    },
    setPalette(next: BodyPalette) {
      palette = next
      request()
    },
    /** Ступень нагрузки 0–3 по кодам мышц */
    setLevels(next: Readonly<Record<string, number>>) {
      MUSCLE_CODES.forEach((code, i) => (levels[i] = next[code] ?? 0))
      request()
    },
    select(code: string | null) {
      selected = code === null ? -1 : MUSCLE_CODES.indexOf(code)
      const view = selected < 0 ? null : MUSCLE_VIEW[code!]
      if (view) turnTo(view.angle)
      request()
    },
    turn: (toBack: boolean) => turnTo(toBack ? Math.PI : 0),
    dragStart() {
      dragging = true
      velocity = 0
    },
    drag(dx: number) {
      velocity = dx * 0.012
      angle += velocity
      target = angle
      request()
    },
    dragEnd() {
      dragging = false
      request()
    },
    tap(x: number, y: number) {
      if (!figure) return
      let nearest = TAP_REACH ** 2
      let id = -1
      for (let n = 0; n < visibleCount; n++) {
        const i = visible[n]!
        const distanceSquared = (screen[i * 2]! - x) ** 2 + (screen[i * 2 + 1]! - y) ** 2
        if (distanceSquared >= nearest) continue
        nearest = distanceSquared
        id = figure.muscle[i]!
      }
      onPick(MUSCLE_CODES[id] ?? null)
    },
    dispose() {
      cancelAnimationFrame(frame)
    },
  }
}

export type BodyScene = ReturnType<typeof createBodyScene>
