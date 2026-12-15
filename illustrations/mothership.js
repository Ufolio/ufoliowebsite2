// Mothership: the saucer hovers and its beam lifts things off the page below. Each one drifts up the beam, wobbling and
// turning, shrinks as it nears the hull and is gone with a ripple. The lights chase round the rim.
// makeMothership builds the hero (ads and trackers) and the Ufolio 5 cargo run (crates, a key) from the same scene.
import { spark } from './wobli/index.js'
import { motions, parts } from './wobli/index.js'
import { adCard, trackerChip, crate, keyChip, wordCard, cookie, bellChip, popup, journey, saucerBody, saucerLights, beamShapes } from './common.js'

const { EXT, LINE, wave } = parts
const { float, twinkle } = motions

const CRAFT = [0, -118]
const TOP = -78
const BOTTOM = 196
const LEN = 112

const SHAPES = {
  ad: (fill) => adCard(fill),
  tracker: (fill) => trackerChip(fill),
  crate: (fill) => crate(fill),
  key: (fill) => keyChip(fill),
  word: (fill, text) => wordCard(text, fill),
  cookie: () => cookie(),
  bell: () => bellChip(),
  popup: () => popup(),
}

const lift = ({ at, x, spin, kind, fill, text }) => ({
  parent: 'root',
  p: [0, 0],
  m: journey(at, LEN, (k) => {
    const e = k * k * (3 - 2 * k)
    const y = BOTTOM + (TOP - BOTTOM) * (0.15 * k + 0.85 * e)
    const sway = Math.sin(k * Math.PI * 2.2) * 16 * (1 - k)
    const sc = 100 - 62 * Math.pow(k, 1.6)
    return {
      p: [x * (1 - k) + sway, y],
      r: spin * Math.pow(k, 1.8) + Math.sin(k * 9) * 8 * (1 - k),
      s: [sc, sc],
      o: k < 0.08 ? (k / 0.08) * 100 : k > 0.9 ? ((1 - k) / 0.1) * 100 : 100,
    }
  }),
  shapes: SHAPES[kind](fill, text),
})

const star = (p, r, t) => ({
  parent: 'root', a: p, p, m: [twinkle(t), twinkle(t + 70, true)],
  shapes: [{ d: spark(p[0], p[1], r), fill: 'white' }],
})

export const makeMothership = (name, riders) => ({
  name,
  frames: 180,
  still: 60,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], shapes: [] },
    star([-170, -170], 16, 10),
    star([176, -60], 12, 70),
    star([150, -196], 18, 120),
    { id: 'craft', parent: 'root', p: CRAFT, m: float, shapes: [] },
    { parent: 'craft', m: { o: [[0, 55, motions.EASY], [90, 80, motions.EASY], [180, 55]] }, shapes: beamShapes(52, 170, 290) },
    ...riders.map(lift),
    ...riders.map((r) => wave('root', [0, TOP + 6], 46, (r.at + LEN - 4) % 180, -40, 40)),
    { id: 'body', parent: 'craft', shapes: saucerBody() },
    ...saucerLights('craft'),
  ],
})

export const cargo = makeMothership('ufolio-cargo', [
  { at: 0, x: -30, spin: -120, kind: 'crate', fill: 'gold' },
  { at: 45, x: 34, spin: 150, kind: 'key', fill: 'main' },
  { at: 90, x: -16, spin: 130, kind: 'crate', fill: 'deep' },
  { at: 135, x: 38, spin: -140, kind: 'crate', fill: 'hot' },
])

export default makeMothership('ufolio-mothership', [
  { at: 0, x: -30, spin: -40, kind: 'word', fill: 'hot', text: 'ADS' },
  { at: 30, x: 34, spin: 160, kind: 'cookie' },
  { at: 60, x: -22, spin: 34, kind: 'word', fill: 'gold', text: 'CRYPTO' },
  { at: 90, x: 30, spin: -50, kind: 'bell' },
  { at: 120, x: -26, spin: 44, kind: 'word', fill: 'deep', text: 'SCAMS' },
  { at: 150, x: 30, spin: -30, kind: 'popup' },
])
