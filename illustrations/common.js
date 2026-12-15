// Shared bits for the Ufolio set, drawn in wobli's icon format
import { line, rect, pill, ellipse, poly } from './wobli/index.js'

// Ufolio's own colours, mapped onto wobli's palette roles
export const UFOLIO = {
  main: '#6c3fd1', // the icon's violet sky
  gold: '#ffd23f',
  tint: '#e9e2ff',
  ok: '#6bdb5c', // alien green
  hot: '#ff5a5f', // ads
  deep: '#36b3a8', // the beam's teal
  white: '#ffffff',
  grey: '#d9d6e6',
  paper: '#f5f3ff',
  ink: '#120d2b',
}

// the letters A and D, stroked, in a box w x h from x y
export const AD = (x, y, w, h) => {
  const a = w * 0.42
  const g = w * 0.16
  const dx = x + a + g
  const dw = w - a - g
  return [
    { d: line([x, y + h], [x + a / 2, y], [x + a, y + h]), line: 4.5, round: true },
    { d: line([x + a * 0.22, y + h * 0.64], [x + a * 0.78, y + h * 0.64]), line: 4.5, round: true },
    { d: `M${dx} ${y}L${dx + dw * 0.4} ${y}C${dx + dw * 1.05} ${y} ${dx + dw * 1.05} ${y + h} ${dx + dw * 0.4} ${y + h}L${dx} ${y + h}Z`, line: 4.5, round: true },
  ]
}

// an ad card centred on 0 0
export const adCard = (fill = 'hot', w = 76, h = 50) => [
  { d: rect(-w / 2, -h / 2, w, h, 12), fill, depth: 0.55 },
  ...AD(-w * 0.26, -h * 0.22, w * 0.52, h * 0.44),
]

// a tracker: an eye on a chip
export const trackerChip = (fill = 'gold', r = 28) => [
  { d: ellipse(0, 0, r), fill, depth: 0.55 },
  { d: `M${-r * 0.62} 0Q0 ${-r * 0.62} ${r * 0.62} 0Q0 ${r * 0.62} ${-r * 0.62} 0Z`, fill: 'white', line: 4 },
  { d: ellipse(0, 0, r * 0.2), fill: 'ink', line: false },
]

// a browser window's chrome on a face: body, bar, traffic lights, address pill
export const windowShapes = (w, h, { bar = 'paper', body = 'white', addr = true, r = 22 } = {}) => {
  const x = -w / 2
  const y = -h / 2
  const bh = Math.max(38, h * 0.16)
  return [
    { d: rect(x, y, w, h, r), fill: body, depth: 1 },
    { d: `M${x} ${y + bh}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}L${x + w - r} ${y}Q${x + w} ${y} ${x + w} ${y + r}L${x + w} ${y + bh}Z`, fill: bar },
    { d: ellipse(x + 22, y + bh / 2, 6.5), fill: 'hot', line: 3.5 },
    { d: ellipse(x + 42, y + bh / 2, 6.5), fill: 'gold', line: 3.5 },
    { d: ellipse(x + 62, y + bh / 2, 6.5), fill: 'ok', line: 3.5 },
    ...(addr ? [{ d: pill(x + 86, y + bh / 2 - 11, w - 86 - 22, 22), fill: 'white', line: 3.5 }] : []),
  ]
}

// samples a journey function into a looping motion: g(x) for x in 0..1 returns { p, r, s, o }
export const journey = (start, len, g, loop = 180, step = 5) => {
  const keys = { p: [], r: [], s: [], o: [] }
  for (let t = 0; t <= len; t += step) {
    const v = g(t / len)
    keys.p.push([t, v.p]); keys.r.push([t, v.r ?? 0]); keys.s.push([t, v.s ?? [100, 100]]); keys.o.push([t, v.o ?? 100])
  }
  const end = g(1)
  keys.o.push([len + 1, 0], [loop, 0])
  keys.p.push([loop, end.p]); keys.r.push([loop, end.r ?? 0]); keys.s.push([loop, end.s ?? [100, 100]])
  return { ...keys, at: start, loop }
}

// ── The saucer, shared by every scene. k scales it; drawn about 0 0 with the hull's rim at y 22k ──────────────────────
export const saucerBody = (k = 1) => [
  { d: ellipse(0, -26 * k, 66 * k, 58 * k), fill: 'tint', depth: 0.25 },
  { d: ellipse(0, -36 * k, 26 * k, 30 * k), fill: 'ok', depth: 0.3 },
  { d: ellipse(-10 * k, -38 * k, 7 * k, 10 * k), fill: 'ink', line: false },
  { d: ellipse(10 * k, -38 * k, 7 * k, 10 * k), fill: 'ink', line: false },
  { d: ellipse(0, 22 * k, 172 * k, 38 * k), fill: 'main', depth: 0.9 },
  { d: ellipse(0, 4 * k, 172 * k, 36 * k), fill: 'white', depth: 0.2 },
  { d: ellipse(0, 0, 118 * k, 20 * k), fill: 'paper', line: 3.5 },
]
// the five rim lights, chasing on a 60 frame loop
export const saucerLights = (parent, k = 1, n = 5, pace = 12) => Array.from({ length: n }, (_, i) => {
  const t = (0.2 + 0.6 * (i / (n - 1))) * Math.PI
  return {
    parent,
    m: { o: [[0, 100, 0], [i * pace, 35, 0], [i * pace + pace, 100, 0], [n * pace, 100]], loop: n * pace },
    shapes: [{ d: ellipse(-Math.cos(t) * 158 * k, (16 + Math.sin(t) * 34) * k, 9 * k, 6 * k), fill: 'gold', line: 3.5 }],
  }
})
// a beam cone hanging from the saucer, top width w0, bottom width w1, length h
export const beamShapes = (w0, w1, h, top = 40) => [
  { d: poly([[-w0, top], [w0, top], [w1, top + h], [-w1, top + h]], 6), fill: 'ok', line: false },
  { d: poly([[-w0 / 2, top], [w0 / 2, top], [w1 / 2, top + h], [-w1 / 2, top + h]], 6), fill: 'tint', line: false },
]
// a cargo crate centred on 0 0
export const crate = (fill = 'gold', s = 52) => [
  { d: rect(-s / 2, -s / 2, s, s, 8), fill, depth: 0.6 },
  { d: line([-s / 2 + 8, -s / 2 + 8], [s / 2 - 8, s / 2 - 8]), line: 4, round: true },
  { d: line([s / 2 - 8, -s / 2 + 8], [-s / 2 + 8, s / 2 - 8]), line: 4, round: true },
]
// a key on a chip
export const keyChip = (fill = 'main', r = 28) => [
  { d: ellipse(0, 0, r), fill, depth: 0.55 },
  { d: ellipse(-r * 0.3, 0, r * 0.26), fill: 'gold', line: 4 },
  { d: line([-r * 0.04, 0], [r * 0.55, 0], [r * 0.55, r * 0.22]), line: 4.5, round: true },
  { d: line([r * 0.32, 0], [r * 0.32, r * 0.18]), line: 4.5, round: true },
]

// ── Stroked capital letters, so a card can carry a word. Each glyph is drawn in a unit box and scaled to height h ──────
const GLYPHS = {
  A: { w: 0.66, d: ['M0 1L0.5 0L1 1', 'M0.2 0.64L0.8 0.64'] },
  C: { w: 0.62, d: ['M0.98 0.2C0.82 -0.05 0 -0.06 0 0.5C0 1.06 0.82 1.05 0.98 0.8'] },
  D: { w: 0.62, d: ['M0 0L0.42 0C1.06 0 1.06 1 0.42 1L0 1Z'] },
  M: { w: 0.8, d: ['M0 1L0 0L0.5 0.62L1 0L1 1'] },
  O: { w: 0.7, d: ['M0.5 0C1.12 0 1.12 1 0.5 1C-0.12 1 -0.12 0 0.5 0Z'] },
  P: { w: 0.58, d: ['M0 1L0 0L0.52 0C1.02 0 1.02 0.56 0.52 0.56L0 0.56'] },
  R: { w: 0.6, d: ['M0 1L0 0L0.52 0C1.02 0 1.02 0.54 0.52 0.54L0 0.54', 'M0.46 0.54L0.98 1'] },
  S: { w: 0.58, d: ['M0.94 0.16C0.76 -0.06 0.04 -0.04 0.06 0.27C0.1 0.56 0.96 0.42 0.96 0.74C0.96 1.06 0.2 1.06 0.03 0.82'] },
  T: { w: 0.62, d: ['M0 0L1 0', 'M0.5 0L0.5 1'] },
  Y: { w: 0.66, d: ['M0 0L0.5 0.52L1 0', 'M0.5 0.52L0.5 1'] },
}
const scaleD = (d, x, y, w, h) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${+(x + a * w).toFixed(2)} ${+(y + b * h).toFixed(2)}`)
const GAP = 0.3
export const wordWidth = (text, h) => [...text].reduce((s, c, i) => s + GLYPHS[c].w * h + (i ? GAP * h : 0), 0)
// the word centred on cx cy, letters h tall
export const word = (text, cx, cy, h, stroke = 4.5) => {
  let x = cx - wordWidth(text, h) / 2
  const out = []
  for (const c of text) {
    const g = GLYPHS[c]
    for (const d of g.d) out.push({ d: scaleD(d, x, cy - h / 2, g.w * h, h), line: stroke, round: true })
    x += g.w * h + GAP * h
  }
  return out
}
// a card with a word on it, centred on 0 0
export const wordCard = (text, fill = 'hot', h = 20) => {
  const w = wordWidth(text, h) + 30
  const H = h + 28
  return [{ d: rect(-w / 2, -H / 2, w, H, 12), fill, depth: 0.55 }, ...word(text, 0, 0, h)]
}

// ── More things the beam lifts ───────────────────────────────────────────────────────────────────────────────────────
// a cookie with a bite out of its top right
export const cookie = (r = 28) => {
  const pts = []
  const bite = [r * 0.78, -r * 0.78]
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2
    const p = [Math.cos(t) * r, Math.sin(t) * r]
    const dx = p[0] - bite[0], dy = p[1] - bite[1]
    const dist = Math.hypot(dx, dy)
    const R = r * 0.62
    pts.push(dist < R ? [bite[0] + (dx / dist) * R, bite[1] + (dy / dist) * R] : p)
  }
  return [
    { d: poly(pts, 2), fill: '#e0a45e', depth: 0.6 },
    ...[[-10, -8, 4.5], [6, 8, 4], [-6, 12, 3.5], [12, -4, 3], [-16, 6, 3]].map(([x, y, s]) => ({ d: ellipse(x, y, s), fill: '#5b3a1f', line: false })),
  ]
}
// a notification bell with a red dot
export const bellChip = () => [
  { d: 'M-22 14C-22 -10 -16 -26 0 -26C16 -26 22 -10 22 14L28 22L-28 22Z', fill: 'gold', depth: 0.55 },
  { d: ellipse(0, 28, 7), fill: 'gold', line: 4 },
  { d: ellipse(20, -20, 9), fill: 'hot', line: 4 },
]
// a pop-up window with a close button
export const popup = (w = 84, h = 60) => [
  { d: rect(-w / 2, -h / 2, w, h, 10), fill: 'white', depth: 0.55 },
  { d: `M${-w / 2} ${-h / 2 + 18}L${-w / 2} ${-h / 2 + 10}Q${-w / 2} ${-h / 2} ${-w / 2 + 10} ${-h / 2}L${w / 2 - 10} ${-h / 2}Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 10}L${w / 2} ${-h / 2 + 18}Z`, fill: 'tint', line: 3.5 },
  { d: line([w / 2 - 15, -h / 2 + 5], [w / 2 - 7, -h / 2 + 13]), line: 3.5, round: true },
  { d: line([w / 2 - 7, -h / 2 + 5], [w / 2 - 15, -h / 2 + 13]), line: 3.5, round: true },
  { d: line([-w / 2 + 12, 2], [w / 2 - 16, 2]), line: 4.5, round: true },
  { d: line([-w / 2 + 12, 16], [w / 2 - 34, 16]), line: 4.5, round: true },
]
