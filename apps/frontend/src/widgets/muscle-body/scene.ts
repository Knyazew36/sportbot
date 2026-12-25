import {
  BASE_DOT_SIZE,
  CAMERA_FOV,
  CLOSE_UP,
  DOT_SIZE,
  MUSCLE_CODES,
  MUSCLE_VIEW,
  OVERVIEW,
  START_ANGLE,
} from '@sportbot/api/lib/muscle-body'
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'

import type { FigureData } from './figure-data'
import { readPalette } from './palette'
import { FRAGMENT, VERTEX } from './shaders'

// Тап дальше этого от любой точки — мимо фигуры
const TAP_REACH = 0.05

type Options = {
  /** Тап по фигуре: код мышцы или null — мимо мышц */
  onPick: (code: string | null) => void
  /** Фигура повернулась спиной или лицом */
  onSide: (back: boolean) => void
  /** Браузер отобрал контекст WebGL */
  onLost: () => void
  /** Мышцы заливаются на глазах, а не стоят раскрашенными с первого кадра */
  reveal?: boolean
}

// Фигура из точек без React. Кадры рисуются только пока что-то движется: в покое видеокарта свободна.
// Бросает исключение, если WebGL в браузере нет
export const createBodyScene = (host: HTMLElement, { onPick, onSide, onLost, reveal }: Options) => {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const canvas = renderer.domElement
  canvas.className = 'block size-full cursor-grab touch-pan-y'
  host.appendChild(canvas)

  const scene = new Scene()
  const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 20)
  const body = new Group()
  scene.add(body)

  const material = new ShaderMaterial({
    vertexColors: true,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: { scale: { value: 1 }, sheet: { value: null }, ink: { value: null }, dark: { value: 0 } },
  })
  // Сердцевина цвета листа прячет точки дальней стороны и принимает тапы
  const coreMaterial = new MeshBasicMaterial()
  const coreGeometry = new BufferGeometry()
  const geometry = new BufferGeometry()
  const core = new Mesh(coreGeometry, coreMaterial)
  const points = new Points(geometry, material)
  points.frustumCulled = false

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const levels = new Float32Array(MUSCLE_CODES.length)
  const shown = new Float32Array(MUSCLE_CODES.length)
  let palette = readPalette(host)
  let figure: FigureData | null = null
  let selected = -1
  let target = START_ANGLE
  let angle = START_ANGLE
  let velocity = 0
  let height = OVERVIEW.height
  let distance = OVERVIEW.distance
  let dragging = false
  let dirty = true
  let back = false
  let frame = 0
  let last = 0

  const paint = () => {
    if (!figure) return
    const colors = geometry.getAttribute('color') as BufferAttribute
    const sizes = geometry.getAttribute('size') as BufferAttribute
    const muscle = MUSCLE_CODES.map((_, i) => {
      const value = shown[i]!
      const low = Math.floor(value)
      const high = Math.min(3, low + 1)
      const color = palette.ramp[low]!.clone().lerp(palette.ramp[high]!, value - low)
      const size = DOT_SIZE[low]! + (DOT_SIZE[high]! - DOT_SIZE[low]!) * (value - low)
      // Выбранная — всегда в полный цвет, даже без нагрузки: сколько подходов, сказано в подписи
      if (selected === i) return { color: palette.blue, size: DOT_SIZE[3]! + 0.0012 }
      if (selected >= 0) return { color: color.lerp(palette.faint, 0.85), size: BASE_DOT_SIZE }
      return { color, size }
    })
    figure.muscle.forEach((id, i) => {
      const { color, size } = muscle[id] ?? { color: palette.faint, size: BASE_DOT_SIZE }
      colors.setXYZ(i, color.r, color.g, color.b)
      sizes.setX(i, size)
    })
    colors.needsUpdate = sizes.needsUpdate = true
  }

  // Шаг анимации; true — ещё не приехали и нужен следующий кадр
  const step = (dt: number) => {
    let busy = false
    const follow = (from: number, to: number, speed: number) => {
      if (reduced || Math.abs(to - from) < 0.002) return to
      busy = true
      return from + (to - from) * (1 - Math.exp(-dt * speed))
    }
    if (!dragging) {
      if (!reduced && Math.abs(velocity) > 0.001) {
        target += velocity
        velocity *= Math.pow(0.02, dt)
        busy = true
      }
      angle = follow(angle, target, 8)
    }
    body.rotation.y = angle
    const view = selected < 0 ? null : MUSCLE_VIEW[MUSCLE_CODES[selected]!]
    height = follow(height, view?.height ?? OVERVIEW.height, 6)
    distance = follow(distance, view ? CLOSE_UP : OVERVIEW.distance, 6)
    camera.position.set(0, height + 0.12, distance)
    camera.lookAt(0, height, 0)

    shown.forEach((value, i) => {
      const next = follow(value, levels[i]!, reveal ? 2.5 : 6)
      if (next !== value) dirty = true
      shown[i] = next
    })
    if (dirty) paint()
    dirty = false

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
    renderer.render(scene, camera)
    frame = busy ? requestAnimationFrame(render) : 0
    if (!busy) last = 0
  }
  const request = () => {
    if (!frame) frame = requestAnimationFrame(render)
  }

  const applyPalette = () => {
    palette = readPalette(host)
    material.uniforms.sheet!.value = palette.sheet
    material.uniforms.ink!.value = palette.ink
    material.uniforms.dark!.value = palette.sheet.r < 0.2 ? 1 : 0
    coreMaterial.color.copy(palette.sheet)
    dirty = true
    request()
  }

  const turnTo = (next: number) => {
    // Крутим по короткой дуге от текущего положения
    target = next + Math.round((angle - next) / (Math.PI * 2)) * Math.PI * 2
    velocity = 0
    request()
  }

  const resize = () => {
    const { clientWidth, clientHeight } = host
    if (!clientWidth || !clientHeight) return
    renderer.setSize(clientWidth, clientHeight, false)
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    material.uniforms.scale!.value = canvas.height / 2 / Math.tan((CAMERA_FOV * Math.PI) / 360)
    request()
  }

  const raycaster = new Raycaster()
  const pick = (event: PointerEvent) => {
    if (!figure) return
    const rect = canvas.getBoundingClientRect()
    const pointer = new Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    )
    raycaster.setFromCamera(pointer, camera)
    body.updateMatrixWorld(true)
    const hit = raycaster.intersectObject(core)[0]
    if (!hit) return onPick(null)
    const local: Vector3 = core.worldToLocal(hit.point)
    const { positions, muscle } = figure
    let nearest = TAP_REACH ** 2
    let id = -1
    for (let i = 0; i < muscle.length; i++) {
      const distanceSquared =
        (positions[i * 3]! - local.x) ** 2 +
        (positions[i * 3 + 1]! - local.y) ** 2 +
        (positions[i * 3 + 2]! - local.z) ** 2
      if (distanceSquared >= nearest) continue
      nearest = distanceSquared
      id = muscle[i]!
    }
    onPick(MUSCLE_CODES[id] ?? null)
  }

  let pointerX = 0
  let moved = 0
  canvas.addEventListener('pointerdown', event => {
    dragging = true
    pointerX = event.clientX
    moved = 0
    velocity = 0
    canvas.setPointerCapture(event.pointerId)
  })
  canvas.addEventListener('pointermove', event => {
    if (!dragging) return
    const dx = event.clientX - pointerX
    pointerX = event.clientX
    moved += Math.abs(dx)
    velocity = dx * 0.012
    angle += velocity
    target = angle
    request()
  })
  canvas.addEventListener('pointerup', event => {
    dragging = false
    if (moved <= 5) pick(event)
    request()
  })
  // Вертикальный свайп забрала прокрутка страницы
  canvas.addEventListener('pointercancel', () => {
    dragging = false
    velocity = 0
    request()
  })
  canvas.addEventListener('webglcontextlost', onLost)

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(host)
  // Тема и расцветка меняются атрибутами корня
  const themeObserver = new MutationObserver(applyPalette)
  themeObserver.observe(document.documentElement, { attributeFilter: ['class', 'data-palette'] })
  applyPalette()

  return {
    setFigure(data: FigureData) {
      figure = data
      // Буферы прошлой фигуры освобождаем: у новой другое число точек
      geometry.dispose()
      coreGeometry.dispose()
      geometry.setAttribute('position', new BufferAttribute(data.positions, 3))
      geometry.setAttribute('normal', new BufferAttribute(data.normals, 3))
      geometry.setAttribute('color', new BufferAttribute(new Float32Array(data.muscle.length * 3), 3))
      geometry.setAttribute('size', new BufferAttribute(new Float32Array(data.muscle.length), 1))
      coreGeometry.setAttribute('position', new BufferAttribute(data.corePositions, 3))
      coreGeometry.setIndex(new BufferAttribute(data.coreIndex, 1))
      coreGeometry.computeBoundingSphere()
      if (!body.children.length) {
        if (!reveal) shown.set(levels)
        body.add(core, points)
      }
      dirty = true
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
      dirty = true
      request()
    },
    turn: (toBack: boolean) => turnTo(toBack ? Math.PI : 0),
    dispose() {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      themeObserver.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      geometry.dispose()
      coreGeometry.dispose()
      material.dispose()
      coreMaterial.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}

export type BodyScene = ReturnType<typeof createBodyScene>
