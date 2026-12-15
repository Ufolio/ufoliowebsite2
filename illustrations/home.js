// Made to feel at home: two windows, one with tabs along the top and one with tabs down the side. As the active tab
// moves, each toolbar takes on that site's colour.
import { ellipse, line, pill, rect } from './wobli/index.js'
import { parts, motions } from './wobli/index.js'

const { EXT, FACE, LINE } = parts
const { SOFT, EASY } = motions

const STEPS = [0, 60, 120] // the active tab moves on these frames
const SITES = ['hot', 'deep', 'gold']

// a crossfading toolbar: one layer per site colour, each up while its tab is active
const bars = (parent, d) => SITES.map((fill, i) => ({
  parent,
  o: i === 0
    ? [[0, 100, 0], [STEPS[1], 100, EASY], [STEPS[1] + 12, 0, 0], [STEPS[2] + 48, 0, EASY], [180, 100]]
    : [[0, 0, 0], [STEPS[i], 0, EASY], [STEPS[i] + 12, 100, 0], [(STEPS[i + 1] ?? 168), 100, EASY], [(STEPS[i + 1] ?? 168) + 12, 0]],
  shapes: [{ d, fill, line: 4 }],
}))

const lights = (x, y) => [
  { d: ellipse(x, y, 5.5), fill: 'white', line: 3 },
  { d: ellipse(x + 17, y, 5.5), fill: 'white', line: 3 },
  { d: ellipse(x + 34, y, 5.5), fill: 'white', line: 3 },
]

const move = (pts) => ({ p: [[0, pts[0], 0], [STEPS[1], pts[0], SOFT], [STEPS[1] + 16, pts[1], 0], [STEPS[2], pts[1], SOFT], [STEPS[2] + 16, pts[2], 0], [166, pts[2], SOFT], [180, pts[0]]] })

// window A: tabs on top
const A = { x: -120, y: -84, w: 240, h: 170 }
const aBar = `M${A.x} ${A.y + 56}L${A.x} ${A.y + 18}Q${A.x} ${A.y} ${A.x + 18} ${A.y}L${A.x + A.w - 18} ${A.y}Q${A.x + A.w} ${A.y} ${A.x + A.w} ${A.y + 18}L${A.x + A.w} ${A.y + 56}Z`
// window B: tabs down the side
const B = { x: -110, y: -80, w: 220, h: 160 }
const bBar = `M${B.x} ${B.y + 34}L${B.x} ${B.y + 18}Q${B.x} ${B.y} ${B.x + 18} ${B.y}L${B.x + B.w - 18} ${B.y}Q${B.x + B.w} ${B.y} ${B.x + B.w} ${B.y + 18}L${B.x + B.w} ${B.y + 34}Z`

export default {
  name: 'ufolio-home',
  frames: 180,
  still: 30,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], shapes: [] },
    // B sits behind, lower right
    { id: 'b', parent: 'root', p: [70, 76], tilt: FACE, m: { ...motions.float, at: 40 }, shapes: [{ d: rect(B.x, B.y, B.w, B.h, 18), fill: 'white', depth: 1 }] },
    ...bars('b', bBar),
    {
      parent: 'b',
      shapes: [
        ...lights(B.x + 16, B.y + 17),
        { d: rect(B.x + 12, B.y + 46, 56, 100, 10), fill: 'paper', line: 3.5 },
        ...[0, 1, 2].map((i) => ({ d: line([B.x + 34, B.y + 64 + i * 28], [B.x + 58, B.y + 64 + i * 28]), line: 4, round: true })),
        { d: line([B.x + 86, B.y + 62], [B.x + 190, B.y + 62]), line: 6, round: true },
        { d: line([B.x + 86, B.y + 84], [B.x + 160, B.y + 84]), line: 4.5, round: true },
        { d: rect(B.x + 86, B.y + 100, 104, 42, 10), fill: 'tint', line: 3.5 },
      ],
    },
    { parent: 'b', m: move([[0, 0], [0, 28], [0, 56]]), shapes: [{ d: ellipse(B.x + 22, B.y + 64, 6), fill: 'ok', line: 3 }] },
    // A in front, upper left
    { id: 'a', parent: 'root', p: [-62, -56], tilt: FACE, m: motions.float, shapes: [{ d: rect(A.x, A.y, A.w, A.h, 18), fill: 'white', depth: 1 }] },
    ...bars('a', aBar),
    {
      parent: 'a',
      shapes: [
        ...lights(A.x + 16, A.y + 15),
        ...[0, 1, 2].map((i) => ({ d: pill(A.x + 14 + i * 74, A.y + 30, 66, 20), fill: 'white', line: 3.5 })),
        { d: line([A.x + 22, A.y + 82], [A.x + 150, A.y + 82]), line: 7, round: true },
        { d: line([A.x + 22, A.y + 104], [A.x + 110, A.y + 104]), line: 4.5, round: true },
        { d: rect(A.x + 22, A.y + 120, 196, 36, 10), fill: 'tint', line: 3.5 },
      ],
    },
    { parent: 'a', m: move([[0, 0], [74, 0], [148, 0]]), shapes: [{ d: pill(A.x + 14, A.y + 30, 66, 20), fill: 'ok', line: 3.5 }] },
  ],
}
