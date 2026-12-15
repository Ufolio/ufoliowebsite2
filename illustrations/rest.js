// Tabs that rest: a tab you've left alone dozes off. Its eyes close, Zs drift up and its memory bar drains to a sliver.
// The pointer taps it, it wakes wide-eyed and the bar fills back up, exactly where it left off.
import { arc, ellipse, line, rect } from './wobli/index.js'
import { parts, motions } from './wobli/index.js'

const { EXT, FACE, LINE, CURSOR, facePoint, wave, glow, popIn } = parts
const { SOFT, IN, OUT, EASY, twinkle } = motions

const SLEEP = 30 // eyes close
const WAKE = 128 // the tap
const BAR = { x: -100, y: 84, w: 200, h: 24 }

const awake = (o) => ({ parent: 'tab', o, shapes: [
  { d: ellipse(-36, -12, 15, 17), fill: 'white', line: 4.5 },
  { d: ellipse(36, -12, 15, 17), fill: 'white', line: 4.5 },
  { d: ellipse(-32, -9, 7), fill: 'ink', line: false },
  { d: ellipse(40, -9, 7), fill: 'ink', line: false },
  { d: arc(0, 18, 16, 20, 160), line: 5, round: true },
] })
const asleep = (o) => ({ parent: 'tab', o, shapes: [
  { d: arc(-36, -16, 14, 20, 160), line: 5, round: true },
  { d: arc(36, -16, 14, 20, 160), line: 5, round: true },
  { d: ellipse(0, 26, 8, 6), fill: 'ink', line: false },
] })
const Z = (x, y, k) => line([x, y], [x + 16 * k, y], [x, y + 18 * k], [x + 16 * k, y + 18 * k])
const zed = (t, k, dx) => ({
  parent: 'root', p: [96, -112], ip: t, op: t + 70,
  m: [{ p: [[t, [0, 0], OUT], [t + 70, [dx, -86]]], o: [[t, 0, OUT], [t + 12, 100, 0], [t + 50, 100, IN], [t + 70, 0]] }],
  shapes: [{ d: Z(0, 0, k), line: 5, round: true }],
})
const TIP = [62, 60]

export default {
  name: 'ufolio-rest',
  frames: 180,
  still: 80,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 256], shapes: [] },
    { id: 'tab', parent: 'root', tilt: FACE, m: [{ r: [[SLEEP, 0, EASY], [SLEEP + 30, -4, EASY], [WAKE, -4, OUT], [WAKE + 10, 2, SOFT], [WAKE + 26, 0]] }], shapes: [
      { d: rect(-130, -120, 260, 250, 30), fill: 'main', depth: 1 },
      { d: rect(-108, -98, 216, 166, 22), fill: 'tint', depth: 0.25 },
      { d: rect(BAR.x, BAR.y, BAR.w, BAR.h, 12), fill: 'white', line: 4 },
    ] },
    // the memory bar: drains while asleep, fills on waking
    { parent: 'tab', a: [BAR.x, 0], p: [BAR.x, 0], s: [[0, [72, 100], 0], [SLEEP + 6, [72, 100], EASY], [SLEEP + 70, [6, 100], 0], [WAKE + 6, [6, 100], SOFT], [WAKE + 30, [72, 100]]], shapes: [
      { d: rect(BAR.x, BAR.y, BAR.w, BAR.h, 12), fill: 'ok', line: 4 },
    ] },
    awake([[0, 100, 0], [SLEEP, 100, 0], [SLEEP + 1, 0, 0], [WAKE + 4, 0, 0], [WAKE + 5, 100]]),
    asleep([[0, 0, 0], [SLEEP, 0, 0], [SLEEP + 1, 100, 0], [WAKE + 4, 100, 0], [WAKE + 5, 0]]),
    zed(SLEEP + 14, 1, 20),
    zed(SLEEP + 40, 1.3, -10),
    zed(SLEEP + 66, 0.9, 24),
    // the pointer comes in, taps, and leaves
    {
      parent: 'root', p: TIP,
      m: { p: [[WAKE - 34, [120, 120], OUT], [WAKE - 4, [0, 0], 0], [WAKE + 6, [0, 0], IN], [WAKE + 40, [130, 110]]], s: [[WAKE - 4, [100, 100], SOFT], [WAKE, [88, 88], SOFT], [WAKE + 6, [100, 100]]], o: [[0, 0, 0], [WAKE - 34, 100, 0], [WAKE + 40, 0]] },
      shapes: [{ d: CURSOR(0, 0), fill: 'white' }],
    },
    glow('root', [118, 104], 16, popIn(WAKE + 2, 160)),
    glow('root', [-150, -150], 20, popIn(WAKE + 6, 172)),
    glow('root', [160, -40], 14, popIn(WAKE + 14, 172)),
  ],
}
