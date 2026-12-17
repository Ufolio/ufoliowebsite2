# ufoliobrowser.com

The website for [Ufolio](https://github.com/Ufolio/Ufolio5), the small, fast Mac browser with an ad blocker at its core.

Plain HTML, CSS and a little JavaScript: no build step, no cookies, no analytics. The look is a 60s screen-printed LA sunset: every illustration is hand-written SVG inside the pages, styled by `ufo.css`, with `ufo.js` for the download buttons, the update-channel dial and the top bar. The release notes page (`releases/`) is built from the app's `CHANGELOG.md` as it loads. Served by GitHub Pages from `main` at https://ufoliobrowser.com (see `CNAME`).

To preview locally:

```bash
python3 -m http.server 8765
```
