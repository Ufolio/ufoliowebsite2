// Plays the site's illustrations: every <canvas data-art="name"> gets its scene. Drawn live with wobli
// (MIT, https://wobli.space), vendored in ./wobli so the site still needs no build step and loads nothing
// from anywhere else. Off-screen canvases pause; with Reduce Motion on each one shows a single still frame.
import { play } from './wobli/index.js'
import { UFOLIO } from './common.js'
import mothership, { cargo } from './mothership.js'
import forcefield from './forcefield.js'
import home from './home.js'
import rest from './rest.js'
import { warp, cloak, delivery, liftoff, sync } from './saucers.js'

const scenes = { mothership, cargo, forcefield, home, rest, warp, cloak, delivery, liftoff, sync }

for (const canvas of document.querySelectorAll('canvas[data-art]')) {
  const icon = scenes[canvas.dataset.art]
  if (icon) play(canvas, icon, { palette: UFOLIO })
}
