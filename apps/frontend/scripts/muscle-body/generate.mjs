// Считает точки и сердцевину обеих фигур и пишет бинарные файлы:
//   node scripts/muscle-body/generate.mjs
// Запускать после правок anatomy.mjs; результат коммитится
import { writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

import { FIGURE_UNIT as UNIT } from '../../../../packages/api/lib/muscle-body.ts'
import { field, ID, isFemale, shape, tag } from './anatomy.mjs'


// Значения поля на сетке; фигура симметрична, поэтому считаем половину
function sample(step) {
  const half = Math.ceil(.47/step), nx = half*2+1, ny = Math.ceil(1.86/step), nz = Math.ceil(.26/step)*2+1
  const x0 = -half*step, y0 = -.04, z0 = -(nz-1)/2*step
  const at = (i,j,k) => i + nx*(j + ny*k)
  const v = new Float32Array(nx*ny*nz)
  for (let k=0;k<nz;k++) for (let j=0;j<ny;j++) for (let i=half;i<nx;i++) {
    const d = field((i-half)*step, y0+j*step, z0+k*step)
    v[at(i,j,k)] = d; v[at(2*half-i,j,k)] = d
  }
  return { v, at, nx, ny, nz, x0, y0, z0, step }
}

// surface nets: по вершине на ячейку, пересекающую поверхность
function surface(step) {
  const { v, at, nx, ny, nz, x0, y0, z0 } = sample(step)
  const pos = [], cell = new Int32Array(nx*ny*nz).fill(-1)
  const C = [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]]
  const E = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]
  for (let k=0;k<nz-1;k++) for (let j=0;j<ny-1;j++) for (let i=0;i<nx-1;i++) {
    const c = C.map(o => v[at(i+o[0],j+o[1],k+o[2])])
    let n=0, sx=0, sy=0, sz=0
    for (const [a,b] of E) if ((c[a]<0) !== (c[b]<0)) {
      const t = c[a]/(c[a]-c[b])
      sx += C[a][0]+t*(C[b][0]-C[a][0]); sy += C[a][1]+t*(C[b][1]-C[a][1]); sz += C[a][2]+t*(C[b][2]-C[a][2]); n++
    }
    if (!n) continue
    cell[at(i,j,k)] = pos.length/3
    pos.push(x0+(i+sx/n)*step, y0+(j+sy/n)*step, z0+(k+sz/n)*step)
  }
  const idx = []
  for (let k=1;k<nz-1;k++) for (let j=1;j<ny-1;j++) for (let i=1;i<nx-1;i++) {
    const s = v[at(i,j,k)] < 0
    const quad = (a,b,c,d, flip) => flip ? idx.push(a,c,b, a,d,c) : idx.push(a,b,c, a,c,d)
    if (s !== v[at(i+1,j,k)] < 0) quad(cell[at(i,j-1,k-1)],cell[at(i,j,k-1)],cell[at(i,j,k)],cell[at(i,j-1,k)], !s)
    if (s !== v[at(i,j+1,k)] < 0) quad(cell[at(i-1,j,k-1)],cell[at(i-1,j,k)],cell[at(i,j,k)],cell[at(i,j,k-1)], !s)
    if (s !== v[at(i,j,k+1)] < 0) quad(cell[at(i-1,j-1,k)],cell[at(i,j-1,k)],cell[at(i,j,k)],cell[at(i-1,j,k)], !s)
  }
  const n = pos.length/3, nor = new Float32Array(n*3), muscle = new Int8Array(n), gap = new Float32Array(n)
  const h = .004
  for (let i=0;i<n;i++) {
    const x=pos[i*3], y=pos[i*3+1], z=pos[i*3+2]
    const g = [field(x+h,y,z)-field(x-h,y,z), field(x,y+h,z)-field(x,y-h,z), field(x,y,z+h)-field(x,y,z-h)]
    const length = Math.hypot(...g) || 1
    nor.set(g.map(v => v/length), i*3)
    ;[muscle[i], gap[i]] = tag(x,y,z)
  }
  return { pos: Float32Array.from(pos), nor, idx, muscle, gap, n }
}

// Ровный разброс: берём точки по одной и пропускаем те, что ближе радиуса к уже взятым
function scatterEvenly(s) {
  const CELL = .032, grid = new Map(), keep = []
  const order = Array.from({ length:s.n }, (_, i) => i)
  let seed = 7
  for (let i=order.length-1;i>0;i--) { seed = (seed*16807) % 2147483647; const j = seed % (i+1); [order[i],order[j]] = [order[j],order[i]] }
  const key = (a,b,c) => a+','+b+','+c
  for (const i of order) {
    const m = s.muscle[i]
    if (m >= 0 && s.gap[i] < ([ID.biceps, ID.triceps, ID.forearms].includes(m) ? (isFemale() ? .013 : .017) : isFemale() ? .006 : .0085)) continue          // зазор между мышцами
    const x=s.pos[i*3], y=s.pos[i*3+1], z=s.pos[i*3+2]
    if (x < 0) continue                              // правую половину отразим — фигура симметрична
    const r = m >= 0 ? .0092 : .0165                  // тело реже мышц
    const a=Math.floor(x/CELL), b=Math.floor(y/CELL), c=Math.floor(z/CELL)
    let free = true
    for (let u=-1;u<2 && free;u++) for (let v=-1;v<2 && free;v++) for (let w=-1;w<2 && free;w++)
      for (const p of grid.get(key(a+u,b+v,c+w)) ?? []) if (Math.hypot(p[0]-x,p[1]-y,p[2]-z) < r) { free = false; break }
    if (!free) continue
    const k = key(a,b,c); if (!grid.has(k)) grid.set(k, [])
    grid.get(k).push([x,y,z])
    const [nx,ny,nz] = s.nor.subarray(i*3, i*3+3)
    keep.push([x,y,z,m,nx,ny,nz])   // только правая половина — левую отражает загрузчик
  }
  return keep
}


// Формат (little-endian): u32 ×3 — точек, вершин и индексов сердцевины; затем i16 позиции точек,
// i16 позиции сердцевины, u16 индексы, i8 нормали точек, i8 мышца точки (-1 — тело без мышц)
function build(female) {
  shape(female)
  const points = scatterEvenly(surface(.0062))
  // сердцевине подробность не нужна: она только прячет дальние точки и ловит тапы
  const core = surface(.025)
  const corePos = core.pos.map((v,i) => v - core.nor[i]*.014)
  if (corePos.length/3 > 65535) throw new Error('Сердцевина не помещается в Uint16')
  const q = v => Math.round(v*UNIT)
  const parts = [
    new Uint32Array([points.length, corePos.length/3, core.idx.length]),
    Int16Array.from(points.flatMap(p => [q(p[0]), q(p[1]), q(p[2])])),
    Int16Array.from(corePos, q),
    Uint16Array.from(core.idx),
    Int8Array.from(points.flatMap(p => [p[4], p[5], p[6]].map(v => Math.round(v*127)))),
    Int8Array.from(points, p => p[3]),
  ]
  const file = Buffer.concat(parts.map(a => Buffer.from(a.buffer, a.byteOffset, a.byteLength)))
  const name = female ? 'female' : 'male'
  writeFileSync(new URL(`../../src/widgets/muscle-body/assets/${name}.bin`, import.meta.url), file)
  // Мобилке сердцевина не нужна (дальние точки она отсекает по глубине), а файл в бандле — строкой base64
  const [pointsPart, normalsPart, musclePart] = [parts[1], parts[4], parts[5]]
  const phone = Buffer.concat(
    [new Uint32Array([points.length]), pointsPart, normalsPart, musclePart].map(a => Buffer.from(a.buffer, a.byteOffset, a.byteLength)),
  )
  writeFileSync(
    new URL(`../../../mobile/src/widgets/muscle-body/assets/${name}.ts`, import.meta.url),
    `// Сгенерировано apps/frontend/scripts/muscle-body/generate.mjs — руками не править\nexport default '${phone.toString('base64')}';\n`,
  )
  console.log(name, 'точек', points.length, 'байт', file.length, 'gzip', gzipSync(file).length)
}

build(false)
build(true)
