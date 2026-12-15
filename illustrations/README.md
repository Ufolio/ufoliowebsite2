# Illustrations

The site's animated saucer scenes. Each `<canvas data-art="name">` in `index.html` is played by `mount.js`.

| Scene | File | Where |
|---|---|---|
| `mothership` | `mothership.js` | Hero: the beam lifts ADS, a cookie, CRYPTO, a bell, SCAMS and a pop-up |
| `cargo` | `mothership.js` | Ufolio 5 |
| `warp` | `saucers.js` | Speed |
| `forcefield` | `forcefield.js` | Force Field |
| `cloak` | `saucers.js` | Privacy |
| `home`, `rest`, `sync` | `home.js`, `rest.js`, `saucers.js` | Features |
| `delivery` | `saucers.js` | Updates |
| `liftoff` | `saucers.js` | Download |

`common.js` holds the shared parts: the saucer, its beam and lights, the cards and their stroked letters, and the Ufolio palette.

They are drawn with [wobli](https://wobli.space) 0.2.0 (MIT, https://github.com/lokidotdev/wobli). Its built files are copied into `wobli/` unchanged, so the site still has no build step and loads nothing from anywhere else. Off-screen canvases pause, and with Reduce Motion on each one shows a single still frame.
