// More saucer scenes for the Ufolio site: warp (Speed), cloak (Privacy), delivery (Updates) and liftoff (Download).
import { ellipse, line, rect, spark, poly, arc } from './wobli/index.js'
import { motions, parts } from './wobli/index.js'
import { saucerBody, saucerLights, beamShapes, windowShapes, crate } from './common.js'

const { EXT, FACE, LINE, CURSOR, glow, popIn, popScale, wave, checkBadge, bubble, buzz } = parts
const { EASY, SOFT, IN, OUT, POP, float, twinkle } = motions

const star = (p, r, t, len = 70) => ({
  parent: 'root', a: p, p, m: [twinkle(t), twinkle(t + len, true)],
  shapes: [{ d: spark(p[0], p[1], r), fill: 'white' }],
})

// ── Warp: the saucer streaks in, the page it brought is already loaded before the pointer gets there, and it streaks off
const WK = 0.72
const streak = (y, w, x) => ({
  parent: 'craft',
  o: [[0, 100, 0], [22, 100, IN], [32, 0, 0], [124, 0, OUT], [132, 100, 0], [180, 100]],
  shapes: [{ d: line([x, y], [x - w, y]), line: 6, round: true }],
})
export const warp = {
  name: 'ufolio-warp',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], shapes: [] },
    star([-180, -160], 14, 50, 90),
    star([170, -190], 18, 80, 70),
    // the page, on its face, popping in under the beam
    { id: 'page', parent: 'root', p: [0, 104], a: [0, 0], tilt: FACE, s: popScale(40, 150), shapes: [
      ...windowShapes(210, 150, { addr: true, r: 18 }),
      { d: line([-80, -18], [30, -18]), line: 7, round: true },
      { d: line([-80, 4], [-4, 4]), line: 5, round: true },
      { d: rect(-80, 20, 160, 36, 10), fill: 'tint', line: 3.5 },
    ] },
    { parent: 'root', a: [88, 62], p: [88, 62], s: popScale(58, 146), shapes: checkBadge([88, 62], 28) },
    // the craft streaks in from the left, leans as it brakes, hangs, then streaks off right
    { id: 'craft', parent: 'root', p: [0, -96], m: [
      { p: [[0, [-470, -30], OUT], [30, [0, 0], 0], [126, [0, 0], IN], [156, [480, -40], 0], [180, [480, -40]]],
        r: [[0, -14, OUT], [34, 4, SOFT], [50, 0, 0], [118, 0, SOFT], [128, -10, IN], [156, -14]] },
    ], shapes: [] },
    { parent: 'craft', m: { o: [[0, 0, 0], [32, 0, OUT], [40, 70, 0], [60, 70, IN], [72, 0]] }, shapes: beamShapes(40 * WK, 110, 140, 30) },
    streak(-4, 80, -150), streak(24, 120, -136), streak(50, 70, -150),
    { parent: 'craft', s: [WK * 100, WK * 100], shapes: saucerBody() },
    ...saucerLights('craft', WK, 5, 6),
    // the pointer arrives to an already finished page
    { parent: 'root', p: [40, 120], m: { p: [[84, [150, 120], OUT], [104, [0, 0], 0], [112, [0, 0], IN], [140, [160, 130]]], o: [[0, 0, 0], [84, 100, 0], [140, 0]] }, shapes: [{ d: CURSOR(0, 0), fill: 'white' }] },
  ],
}

// ── Cloak: a tracker peers at the saucer, the saucer fades to a shimmer, the tracker is left puzzled
const EYE = [130, 120]
const CLOAK = [[0, 100, 0], [34, 100, EASY], [56, 12, 0], [128, 12, EASY], [150, 100]]
export const cloak = {
  name: 'ufolio-cloak',
  frames: 180,
  still: 20,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 250], shapes: [] },
    star([-176, -170], 16, 30),
    star([180, -40], 12, 100),
    { id: 'craft', parent: 'root', p: [-46, -70], m: float, shapes: [] },
    { parent: 'craft', o: CLOAK, shapes: saucerBody(0.9) },
    ...saucerLights('craft', 0.9).map((l) => ({ ...l, o: CLOAK })),
    // shimmer while cloaked
    glow('root', [-140, -110], 18, popIn(60, 110)),
    glow('root', [40, -40], 14, popIn(76, 122)),
    // the tracker: an eye on a stalk, its pupil looking around
    { parent: 'root', shapes: [
      { d: line([EYE[0], EYE[1] + 36], [EYE[0], EYE[1] + 96]), line: 7, round: true },
      { d: ellipse(EYE[0], EYE[1] + 104, 46, 14), fill: 'grey', depth: 0.4 },
      { d: ellipse(EYE[0], EYE[1], 46), fill: 'hot', depth: 0.6 },
      { d: `M${EYE[0] - 30} ${EYE[1]}Q${EYE[0]} ${EYE[1] - 30} ${EYE[0] + 30} ${EYE[1]}Q${EYE[0]} ${EYE[1] + 30} ${EYE[0] - 30} ${EYE[1]}Z`, fill: 'white', line: 4.5 },
    ] },
    { parent: 'root', m: { p: [[0, [-12, -6], 0], [56, [-12, -6], SOFT], [68, [10, -4], SOFT], [84, [-12, 4], SOFT], [100, [12, 4], SOFT], [116, [-10, -6], 0], [180, [-10, -6]]] },
      shapes: [{ d: ellipse(EYE[0], EYE[1], 9), fill: 'ink', line: false }] },
    // the puzzled bubble
    { parent: 'root', a: [EYE[0] + 40, EYE[1] - 106], p: [EYE[0] + 50, EYE[1] - 130], s: popScale(76, 128), shapes: [
      { d: bubble(EYE[0], EYE[1] - 120, 74, 62, 'left', 18), fill: 'white', depth: 0.4 },
      { d: `M${EYE[0] + 27} ${EYE[1] - 98}Q${EYE[0] + 27} ${EYE[1] - 110} ${EYE[0] + 37} ${EYE[1] - 110}Q${EYE[0] + 48} ${EYE[1] - 110} ${EYE[0] + 48} ${EYE[1] - 100}Q${EYE[0] + 48} ${EYE[1] - 93} ${EYE[0] + 37} ${EYE[1] - 88}L${EYE[0] + 37} ${EYE[1] - 82}`, line: 5, round: true },
      { d: ellipse(EYE[0] + 37, EYE[1] - 71, 3.5), fill: 'ink', line: false },
    ] },
  ],
}

// ── Delivery: the saucer lowers an update crate onto the app window, the progress bar fills and a check pops
const BAR = { x: -84, y: 30, w: 168, h: 22 }
export const delivery = {
  name: 'ufolio-delivery',
  frames: 180,
  still: 120,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], shapes: [] },
    star([-180, -150], 16, 100),
    star([176, -190], 12, 30),
    { id: 'win', parent: 'root', p: [0, 120], tilt: FACE, shapes: [
      ...windowShapes(240, 170, { addr: false, r: 18 }),
      { d: line([-84, -14], [40, -14]), line: 7, round: true },
      { d: rect(BAR.x, BAR.y, BAR.w, BAR.h, 11), fill: 'white', line: 4 },
    ] },
    { parent: 'win', a: [BAR.x, 0], p: [BAR.x, 0], s: [[0, [6, 100], 0], [82, [6, 100], SOFT], [112, [100, 100], 0], [158, [100, 100], EASY], [174, [6, 100]]],
      shapes: [{ d: rect(BAR.x, BAR.y, BAR.w, BAR.h, 11), fill: 'ok', line: 4 }] },
    { id: 'craft', parent: 'root', p: [0, -150], m: float, shapes: [] },
    { parent: 'craft', m: { o: [[0, 0, 0], [10, 0, OUT], [22, 70, 0], [80, 70, IN], [94, 0]] }, shapes: beamShapes(36, 96, 230, 30) },
    // the crate rides down the beam and drops into the window
    { parent: 'root', p: [0, -90], m: { p: [[0, [0, 0], 0], [20, [0, 0], EASY], [78, [0, 160], IN], [86, [0, 176]]], s: [[0, [0, 0], 0], [18, [0, 0], POP], [30, [100, 100], 0], [74, [100, 100], IN], [86, [0, 0]]], r: [[20, 0, EASY], [50, 10, EASY], [78, -6]] },
      shapes: crate('gold', 56) },
    { parent: 'craft', s: [74, 74], shapes: saucerBody() },
    ...saucerLights('craft', 0.74),
    { parent: 'root', a: [104, 92], p: [104, 92], s: popScale(112, 160), shapes: checkBadge([104, 92], 28) },
    glow('root', [-140, 40], 18, popIn(116, 164)),
  ],
}

// ── Liftoff: the saucer sits on its pad, shudders, blasts off in a puff of smoke, and later drifts back down to land
const puff = (x, y, r, t, dx) => ({
  parent: 'root', a: [x, y], p: [x, y], ip: t, op: t + 70,
  m: [{ s: [[t, [0, 0], OUT], [t + 18, [100, 100], EASY], [t + 70, [40, 40]]], p: [[t, [0, 0], OUT], [t + 70, [dx, -18]]], o: [[t, 100, 0], [t + 50, 100, IN], [t + 70, 0]] }],
  shapes: [{ d: ellipse(x, y, r, r * 0.8), fill: 'white', depth: 0.3 }],
})
export const liftoff = {
  name: 'ufolio-liftoff',
  frames: 180,
  still: 10,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], shapes: [] },
    star([-180, -170], 16, 70),
    star([170, -120], 12, 90),
    star([60, -210], 14, 110),
    // the pad
    { parent: 'root', shapes: [
      { d: ellipse(0, 150, 190, 44), fill: 'grey', depth: 1 },
      { d: ellipse(0, 146, 140, 30), fill: 'paper', line: 4 },
      { d: line([-60, 146], [60, 146]), line: 4.5, round: true },
      { d: line([0, 130], [0, 162]), line: 4.5, round: true },
    ] },
    { id: 'craft', parent: 'root', p: [0, 64], m: [
      buzz(22, 3, 6),
      { p: [[0, [0, 0], 0], [44, [0, 0], [0.5, 0, 0.9, 0.6]], [84, [0, -420], 0], [118, [0, -420], [0.15, 0.6, 0.35, 1]], [168, [0, 0]]] },
    ], shapes: [] },
    // the beam: on for the landing
    { parent: 'craft', m: { o: [[0, 0, 0], [128, 0, OUT], [140, 70, 0], [160, 70, IN], [170, 0]] }, shapes: beamShapes(40, 120, 80, 30) },
    { parent: 'craft', s: [82, 82], shapes: saucerBody() },
    ...saucerLights('craft', 0.82, 5, 6),
    puff(-80, 128, 34, 44, -70),
    puff(80, 130, 30, 46, 70),
    puff(-10, 140, 40, 50, -10),
    puff(-130, 110, 22, 56, -60),
    puff(120, 108, 24, 58, 60),
    glow('root', [-150, 60], 18, popIn(168, 210)),
  ],
}

// ── Sync: the saucer picks a crate up from one Mac and sets it down in the other, then flies back for the next
const L = [-112, 110]
const R = [112, 110]
const HOVER = -96
export const sync = {
  name: 'ufolio-sync',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], shapes: [] },
    star([-10, -200], 14, 40),
    star([190, -120], 12, 120),
    ...[L, R].map((p) => ({ parent: 'root', p, tilt: FACE, shapes: [
      ...windowShapes(150, 112, { addr: false, r: 14 }),
      { d: line([-50, -4], [30, -4]), line: 6, round: true },
      { d: line([-50, 18], [6, 18]), line: 4.5, round: true },
    ] })),
    { id: 'craft', parent: 'root', p: [L[0], HOVER], m: [
      { p: [[0, [0, 0], 0], [28, [0, 0], EASY], [76, [R[0] - L[0], 0], 0], [108, [R[0] - L[0], 0], EASY], [164, [0, 0]]] },
      { p: [[0, [0, 0], EASY], [40, [0, -10], EASY], [80, [0, 0], EASY], [120, [0, -10], EASY], [180, [0, 0]]] },
    ], shapes: [] },
    { parent: 'craft', m: { o: [[0, 70, 0], [22, 70, IN], [30, 0, 0], [76, 0, OUT], [82, 70, 0], [100, 70, IN], [108, 0, 0], [180, 0]] }, shapes: beamShapes(28, 64, 150, 24) },
    // the crate: up out of the left Mac, then down into the right one
    { parent: 'root', p: [L[0], 70], ip: 0, op: 26, m: { p: [[0, [0, 0], IN], [24, [0, -120]]], s: [[0, [100, 100], 0], [16, [100, 100], IN], [24, [40, 40]]] }, shapes: crate('gold', 44) },
    { parent: 'root', p: [R[0], -60], ip: 80, op: 104, m: { p: [[80, [0, 0], OUT], [102, [0, 120]]], s: [[80, [40, 40], OUT], [90, [100, 100], 0], [96, [100, 100], IN], [104, [0, 0]]] }, shapes: crate('gold', 44) },
    { parent: 'craft', s: [56, 56], shapes: saucerBody() },
    ...saucerLights('craft', 0.56, 5, 8),
    { parent: 'root', a: [R[0] + 60, R[1] - 20], p: [R[0] + 60, R[1] - 20], s: popScale(102, 150), shapes: checkBadge([R[0] + 60, R[1] - 20], 24) },
    { parent: 'root', a: [0, 0], p: [L[0], 70], ip: 160, s: [[160, [0, 0], POP], [170, [110, 110], POP], [180, [100, 100]]], shapes: crate('gold', 44) },
  ],
}
