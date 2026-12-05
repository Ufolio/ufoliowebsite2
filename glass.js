/*
 * Ufolio website: Liquid Glass.
 *
 * Every element marked .lg is a pane of glass. Everywhere it is frosted, with a lit
 * rim (styles.css). In Chromium browsers, which can run an SVG filter over what's
 * behind an element, its rim also bends the page behind it like a real lens.
 *
 * The lens maths (the rounded-rectangle distance, and the bezel's bend from Snell's
 * law through a squircle's surface) is ported from Glisse by Kelvin Zhang,
 * https://glisse.kelvinzhang.com, under the MIT licence:
 *
 *   MIT License
 *
 *   Copyright (c) 2026 Kelvin Zhang
 *
 *   Permission is hereby granted, free of charge, to any person obtaining a copy
 *   of this software and associated documentation files (the "Software"), to deal
 *   in the Software without restriction, including without limitation the rights
 *   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 *   copies of the Software, and to permit persons to whom the Software is
 *   furnished to do so, subject to the following conditions:
 *
 *   The above copyright notice and this permission notice shall be included in all
 *   copies or substantial portions of the Software.
 *
 *   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 *   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 *   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 *   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 *   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 *   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 *   SOFTWARE.
 */
(() => {
  // Only Chromium bends what's behind an element through an SVG filter (as Glisse finds).
  const refracts = /Chrom(?:e|ium)\//.test(navigator.userAgent) &&
    CSS.supports('backdrop-filter', 'url(#a)') &&
    !matchMedia('(prefers-reduced-transparency: reduce)').matches;
  if (!refracts) return;

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // Signed distance to a rounded rectangle centred on the origin; negative inside.
  const distance = (x, y, hw, hh, r) => {
    const qx = Math.abs(x) - hw + r;
    const qy = Math.abs(y) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };

  // How far a rounded bezel bends, from 1 at its edge to 0 where it meets the flat of
  // the glass: a ray straight down through a squircle's surface, bent by glass of
  // index 1.5, lands further in by the tangent of how far it turned.
  const BEZEL = (() => {
    const samples = new Float32Array(256);
    let most = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = Math.max(0.004, i / (samples.length - 1));
      const surface = (1 - (1 - t) ** 4) ** 0.25;
      const incident = Math.atan((1 - t) ** 3 / surface ** 3);
      const refracted = Math.asin(Math.sin(incident) / 1.5);
      samples[i] = Math.tan(incident - refracted) * (0.6 + surface);
      most = Math.max(most, samples[i]);
    }
    return samples.map(s => s / most);
  })();
  const bezel = t => {
    const at = clamp(t, 0, 1) * (BEZEL.length - 1);
    const lo = Math.floor(at);
    const a = BEZEL[lo];
    return a + (BEZEL[Math.min(lo + 1, BEZEL.length - 1)] - a) * (at - lo);
  };

  // The lens's displacement map: red pulls across, green pulls down, 128 is none.
  // Within `depth` of the rim each point shows the page from further in.
  function lensMap(width, height, radius, depth) {
    const columns = Math.max(1, Math.round(width));
    const rows = Math.max(1, Math.round(height));
    const hw = width / 2, hh = height / 2;
    const r = clamp(radius, 0, Math.min(hw, hh));
    const round = clamp(Math.max(r, depth), 0, Math.min(hw, hh));
    const canvas = document.createElement('canvas');
    canvas.width = columns; canvas.height = rows;
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(columns, rows);
    const d = image.data;
    for (let row = 0; row < rows; row++) {
      const y = ((row + 0.5) / rows) * height - hh;
      for (let col = 0; col < columns; col++) {
        const x = ((col + 0.5) / columns) * width - hw;
        const i = (row * columns + col) * 4;
        let px = 0, py = 0, amount = 0;
        const edge = distance(x, y, hw, hh, r);
        if (edge < 0 && -edge < depth) {
          const qx = Math.abs(x) - hw + round;
          const qy = Math.abs(y) - hh + round;
          if (qx > 0 && qy > 0) {
            const len = Math.hypot(qx, qy);
            px = Math.sign(x) * qx / len;
            py = Math.sign(y) * qy / len;
          } else if (qx > qy) px = Math.sign(x);
          else py = Math.sign(y);
          amount = bezel(-edge / depth);
        }
        d[i] = Math.round((0.5 - 0.5 * px * amount) * 255);
        d[i + 1] = Math.round((0.5 - 0.5 * py * amount) * 255);
        d[i + 2] = 128;
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas.toDataURL();
  }

  const NS = 'http://www.w3.org/2000/svg';
  const svg = (name, attrs) => {
    const el = document.createElementNS(NS, name);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };
  const host = svg('svg', { width: 0, height: 0, 'aria-hidden': 'true' });
  host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  const defs = svg('defs', {});
  host.appendChild(defs);
  document.body.appendChild(host);

  // One filter per size of glass, shared by every pane that size.
  const filters = new Map();
  function filterFor(w, h, radius, strength) {
    const depth = Math.min(28, Math.min(w, h) * 0.38);
    const key = `${w}x${h}r${radius}s${strength}`;
    if (filters.has(key)) return filters.get(key);
    const id = `lg-${filters.size}`;
    const box = { x: 0, y: 0, width: w, height: h };
    const f = svg('filter', { id, ...box, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
    f.appendChild(svg('feImage', { href: lensMap(w, h, radius, depth), ...box, preserveAspectRatio: 'none', result: 'lens' }));
    f.appendChild(svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'lens', scale: depth * strength, xChannelSelector: 'R', yChannelSelector: 'G' }));
    defs.appendChild(f);
    filters.set(key, id);
    return id;
  }

  function fit(el) {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    // Very large panes bend only at their rim, which isn't worth a full-size map.
    if (!w || !h || w * h > 900000) { el.classList.remove('lg-refract'); return; }
    const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    const strength = Number(el.dataset.lens || 1.2);
    el.style.setProperty('--lg-lens', `url(#${filterFor(w, h, Math.round(radius), strength)})`);
    el.classList.add('lg-refract');
  }

  const ro = new ResizeObserver(entries => entries.forEach(e => fit(e.target)));
  const watch = root => root.querySelectorAll?.('.lg').forEach(el => ro.observe(el));
  watch(document);
  // Panes added later (the release notes are fetched) are glass too.
  new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(n => {
    if (n.nodeType !== 1) return;
    if (n.classList.contains('lg')) ro.observe(n);
    watch(n);
  }))).observe(document.body, { childList: true, subtree: true });
})();
