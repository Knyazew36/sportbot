// Точка: свет сверху слева даёт объём, на краях фигуры точки мельче. В тени цвет уходит
// к чернилам (на бумаге) или к листу (в тёмной теме), на свету — наоборот
export const VERTEX = /* glsl */ `
attribute float size;
uniform float scale;
uniform vec3 sheet;
uniform vec3 ink;
uniform float dark;
varying vec3 vColor;
void main() {
  vec3 n = normalize(normalMatrix * normal);
  float lit = max(dot(n, normalize(vec3(-.65, .45, .6))), 0.);
  float facing = clamp(n.z, 0., 1.);
  vec3 bright = mix(color, mix(ink, sheet, 1. - dark), .12);
  vec3 deep = mix(color, mix(sheet, ink, 1. - dark), .24);
  vColor = lit > .5 ? mix(color, bright, (lit - .5) * 2.) : mix(deep, color, lit * 2.);
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  gl_PointSize = size * (.62 + .5 * facing) * scale / -mv.z;
  gl_Position = projectionMatrix * mv;
}
`

export const FRAGMENT = /* glsl */ `
varying vec3 vColor;
void main() {
  if (length(gl_PointCoord - .5) > .5) discard;
  gl_FragColor = vec4(vColor, 1.);
  #include <colorspace_fragment>
}
`
