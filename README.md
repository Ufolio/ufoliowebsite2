# ufoliobrowser.com

The website for [Ufolio](https://github.com/Ufolio/Ufolio5), the small, fast Mac browser with an ad blocker at its core.

Plain HTML, CSS and a little JavaScript: no build step, no cookies, no analytics, and system fonts only, so nothing loads from anyone else. Black and white, with Ufolio itself as the picture: `site.css` styles it, and `site.js` runs the hero's zoom into Force Field, the feed of catches, the channel picker and the download buttons. The release notes page (`releases/`) is built from the app's `CHANGELOG.md` as it loads. Served by GitHub Pages from `main` at https://ufoliobrowser.com (see `CNAME`).

To preview locally:

```bash
python3 -m http.server 8765
```
