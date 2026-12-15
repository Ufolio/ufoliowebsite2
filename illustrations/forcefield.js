// Force Field: the page sits behind a green shield. An ad dives at it from the top right and a tracker from the lower
// left; each strikes, the shield takes the hit on a spring with a ripple, and the attacker ricochets out spinning.
// Built on wobli's shield-protect timing, with ads and trackers in place of the bugs.
import { line } from './wobli/index.js'
import { parts, motions } from './wobli/index.js'
import { wordCard, trackerChip, windowShapes } from './common.js'

const { EXT, FACE, LINE, SHIELD, SHIELD_IN, facePoint, glow, popIn, wave } = parts
const { IN, OUT, SOFT, spring, springTurn, twinkle } = motions

const SH = [40, 36]
const PIVOT = [40, 140]
const HIT_1 = 8
const HIT_2 = 40
const FLY = 22
const at = (x, y) => { const [fx, fy] = facePoint(x, y); return [SH[0] + fx, SH[1] + fy] }
const add = (a, b) => [a[0] + b[0], a[1] + b[1]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const knock = (v, turn, t) => ({
  p: [[t, [0, 0], SOFT], ...spring([0, 0], t + 5, 0.5, v)],
  r: [[t, 0, SOFT], ...springTurn(0, t + 5, 0.5, turn)],
})
const threat = (hit, from, away, t, spin, shapes) => ({
  parent: 'root', a: [0, 0], p: hit, ip: t, op: t + 64,
  m: [
    twinkle(t),
    twinkle(t + FLY + 6, true),
    { p: [[t, sub(from, hit), IN], [t + FLY, [0, 0], OUT], [t + 64, sub(away, hit)]], r: [[t + FLY, 0, OUT], [t + 64, spin]] },
  ],
  shapes,
})
const EDGE_1 = at(92, -60)
const EDGE_2 = at(-80, 30)
const HIT_P1 = add(EDGE_1, [34, -16])
const HIT_P2 = add(EDGE_2, [-30, 8])

export default {
  name: 'ufolio-force-field',
  frames: 180,
  still: 120,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [234, 258], shapes: [] },
    {
      parent: 'root', p: [-62, -64], tilt: FACE,
      m: [{ ...knock([-5, 3], -1.5, HIT_1 + FLY), at: 5 }, { ...knock([4, -2], 1.5, HIT_2 + FLY), at: 5 }],
      shapes: [
        ...windowShapes(210, 240, { addr: false }),
        { d: line([-80, -50], [40, -50]), line: 7, round: true },
        { d: line([-80, -26], [10, -26]), line: 5, round: true },
        { d: line([-80, -4], [60, -4]), line: 5, round: true },
        { d: line([-80, 18], [30, 18]), line: 5, round: true },
      ],
    },
    wave('root', EDGE_1, 40, HIT_1 + FLY, -60, 10),
    wave('root', EDGE_2, 40, HIT_2 + FLY, 120, 190),
    { id: 'shield', parent: 'root', a: PIVOT, p: PIVOT, m: [knock([-16, 9], -7, HIT_1 + FLY), knock([14, -6], 6, HIT_2 + FLY)], shapes: [] },
    {
      parent: 'shield', p: SH, tilt: FACE,
      shapes: [
        { d: SHIELD, fill: 'ok', depth: 1 },
        { d: SHIELD_IN, fill: 'white', depth: 0.35 },
        { d: line([-30, -12], [-8, 12], [32, -30]), line: 9 },
      ],
    },
    threat(HIT_P1, add(HIT_P1, [70, -96]), add(HIT_P1, [96, -60]), HIT_1, 170, wordCard('ADS', 'hot', 18)),
    threat(HIT_P2, add(HIT_P2, [-90, 84]), add(HIT_P2, [-118, -20]), HIT_2, -170, trackerChip('gold', 26)),
    glow('root', [-170, -150], 22, popIn(HIT_2 + FLY + 6, 160)),
  ],
}
