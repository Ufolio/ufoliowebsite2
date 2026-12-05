// Event horizon: as you scroll through the section, the laptop opens, the black hole on its
// screen brightens, and Ufolio's features come out of the screen to their places. Everything
// follows the scroll position, so scrolling back up plays it in reverse.
(() => {
  const section = document.getElementById('horizon');
  if (!section) return;
  const canvas = section.querySelector('.hole');
  const ctx = canvas.getContext('2d');
  const cards = [...section.querySelectorAll('.hz-card')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // 0 before `from`, 1 after `to`, eased in between.
  const phase = (p, from, to) => { const t = clamp((p - from) / (to - from)); return t * t * (3 - 2 * t); };

  // ---------- The black hole ----------
  let W = 0, H = 0, dpr = 1, stars = null;

  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    // The canvas sits in a 3D-turned lid: its laid-out size is the true one.
    W = Math.max(1, Math.round(canvas.offsetWidth * dpr));
    H = Math.max(1, Math.round(canvas.offsetHeight * dpr));
    if (!r.width) return;
    canvas.width = W; canvas.height = H;
    stars = drawStars();
  }

  // The starfield, drawn once: a fixed scatter (the same every visit), a few faintly coloured.
  function drawStars() {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const bg = g.createRadialGradient(W * .5, H * .5, 0, W * .5, H * .5, W * .75);
    bg.addColorStop(0, '#0b0c1c'); bg.addColorStop(1, '#020208');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) {
      const x = rnd() * W, y = rnd() * H, s = (rnd() * 1.1 + .3) * dpr, a = rnd() * .7 + .15;
      g.fillStyle = i % 9 === 0 ? `rgba(255,214,170,${a})` : i % 7 === 0 ? `rgba(180,200,255,${a})` : `rgba(255,255,255,${a})`;
      g.beginPath(); g.arc(x, y, s / 2, 0, Math.PI * 2); g.fill();
    }
    return c;
  }

  // The accretion disk: many thin glowing rings, flattened and tilted, the back half drawn
  // behind the hole and the front half over it. `lit` (0–1) brightens everything.
  function disk(cx, cy, R, tilt, lit, t, front) {
    const rings = 70;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < rings; i++) {
      const f = i / rings;
      const r = R * (1.35 + f * 4.6);
      // Hot white-gold near the hole, cooling to amber and rust further out; a slow shimmer.
      const shimmer = .75 + .25 * Math.sin(t * .9 + i * 1.7);
      const a = (1 - f) ** 1.1 * .22 * shimmer * (.2 + lit * .95);
      const hue = 36 - f * 24, light = 90 - f * 48;
      ctx.strokeStyle = `hsla(${hue}, 90%, ${light}%, ${a})`;
      ctx.lineWidth = R * (.03 + (1 - f) * .05);
      ctx.beginPath();
      // Back half: the far side (above in this view); front half: the near side.
      // Flattened to a thin disk seen nearly edge-on (drawn flat, not squashed, so each band
      // keeps its width).
      const ry = r * .13;
      if (front) ctx.ellipse(0, 0, r, ry, 0, 0, Math.PI);
      else ctx.ellipse(0, 0, r, ry, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    // The disk's hot middle: one bright streak along it, fading out to the ends.
    const streak = ctx.createLinearGradient(-R * 6, 0, R * 6, 0);
    const k = .2 + lit * .8;
    streak.addColorStop(0, 'rgba(255,170,90,0)');
    streak.addColorStop(.3, `rgba(255,190,120,${.35 * k})`);
    streak.addColorStop(.5, `rgba(255,240,215,${.9 * k})`);
    streak.addColorStop(.7, `rgba(255,190,120,${.35 * k})`);
    streak.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.strokeStyle = streak;
    ctx.lineWidth = R * .06;
    ctx.shadowColor = `rgba(255,190,130,${.8 * k})`;
    ctx.shadowBlur = R * .3;
    ctx.beginPath();
    if (front) ctx.ellipse(0, 0, R * 1.9, R * .25, 0, 0, Math.PI);
    else ctx.ellipse(0, 0, R * 1.9, R * .25, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(front ? -R * 6 : -R * 6, 0); ctx.lineTo(-R * 1.9, 0); ctx.moveTo(R * 1.9, 0); ctx.lineTo(R * 6, 0);
    ctx.lineWidth = R * .035;
    if (front) ctx.stroke();
    ctx.restore();
  }

  // The far side of the disk, bent by gravity into a glowing halo arching over the hole and
  // under it: soft bands, warm outside, hot inside, a little wider than tall.
  function lensedHalo(cx, cy, R, tilt, lit, t) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt * .25);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const f = i / 26;
      const r = R * (1.2 + f * 1.1);
      const a = (1 - f) ** 1.4 * .13 * (.25 + lit * .9) * (.85 + .15 * Math.sin(t * .7 + i));
      ctx.strokeStyle = `hsla(${34 - f * 14}, 85%, ${86 - f * 34}%, ${a})`;
      ctx.lineWidth = R * .07;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.06, r, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // The light bent around the hole: a bright ring hugging its edge, hottest on one side (the
  // side of the disk turning towards us), with soft halos.
  function photonRing(cx, cy, R, lit, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const layers = [
      { r: 1.08, w: .07, c: [255, 255, 255], a: .95 },
      { r: 1.16, w: .14, c: [190, 215, 255], a: .5 },
      { r: 1.32, w: .26, c: [255, 190, 130], a: .32 },
      { r: 1.6, w: .5, c: [255, 140, 80], a: .14 },
    ];
    for (const L of layers) {
      const grad = ctx.createLinearGradient(cx - R * 2, cy, cx + R * 2, cy);
      const k = (.35 + lit * .75) * L.a * (.9 + .1 * Math.sin(t * 1.3));
      grad.addColorStop(0, `rgba(${L.c},${k * 1.25})`);
      grad.addColorStop(.5, `rgba(${L.c},${k * .8})`);
      grad.addColorStop(1, `rgba(${L.c},${k * .55})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = R * L.w;
      ctx.shadowColor = `rgba(${L.c},${k})`;
      ctx.shadowBlur = R * L.w * 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, R * L.r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function draw(lit, t) {
    if (!stars) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(stars, 0, 0);
    const cx = W * .5, cy = H * .5, R = Math.min(W, H) * .2;
    const tilt = -.24;
    // A wide bloom behind it all, growing with the light.
    const bloom = ctx.createRadialGradient(cx, cy, R, cx, cy, R * 5.5);
    bloom.addColorStop(0, `rgba(255,190,140,${.28 * lit})`);
    bloom.addColorStop(.4, `rgba(150,110,255,${.12 * lit})`);
    bloom.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bloom; ctx.fillRect(0, 0, W, H);

    disk(cx, cy, R, tilt, lit, t, false);
    lensedHalo(cx, cy, R, tilt, lit, t);
    photonRing(cx, cy, R, lit, t);
    // The shadow: utterly black, with the faintest soft edge.
    const shade = ctx.createRadialGradient(cx, cy, R * .82, cx, cy, R * 1.04);
    shade.addColorStop(0, '#000'); shade.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = shade;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.04, 0, Math.PI * 2); ctx.fill();
    disk(cx, cy, R, tilt, lit, t, true);

    // Two small moons, edged with the disk's light.
    for (const [mx, my, mr] of [[.27, .7, .032], [.72, .38, .018]]) {
      const x = W * mx, y = H * my, r = Math.min(W, H) * mr;
      ctx.fillStyle = '#050507';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,200,150,${.15 + .45 * lit})`;
      ctx.lineWidth = r * .18;
      ctx.beginPath(); ctx.arc(x, y, r * .92, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
    }
  }

  // ---------- Scroll ----------
  let progress = reduce ? 1 : 0, visible = false, frame = 0;

  function measure() {
    const r = section.getBoundingClientRect();
    const span = Math.max(1, r.height - window.innerHeight);
    progress = reduce ? 1 : clamp(-r.top / span);
  }

  // Where each card starts: the middle of the screen, relative to its own place.
  function aim() {
    // Measured with the lid open (they only come out once it is).
    const was = section.style.getPropertyValue('--open');
    section.style.setProperty('--open', '1');
    const s = canvas.getBoundingClientRect();
    section.style.setProperty('--open', was);
    const sx = s.left + s.width / 2, sy = s.top + s.height / 2;
    for (const card of cards) {
      card.style.transform = 'none';
      const c = card.getBoundingClientRect();
      card.style.transform = '';
      card.style.setProperty('--dx', `${sx - (c.left + c.width / 2)}px`);
      card.style.setProperty('--dy', `${sy - (c.top + c.height / 2)}px`);
    }
  }

  function apply() {
    const p = progress;
    const open = phase(p, .09, .38), lit = phase(p, .3, .6);
    section.style.setProperty('--head', phase(p, 0, .1).toFixed(3));
    section.style.setProperty('--open', open.toFixed(4));
    section.style.setProperty('--lit', lit.toFixed(4));
    cards.forEach((card, i) => {
      const from = .56 + i * .036;
      card.style.setProperty('--k', phase(p, from, from + .13).toFixed(4));
    });
    return lit;
  }

  function tick(now) {
    frame = 0;
    const lit = apply();
    if (canvas.width !== Math.round(canvas.offsetWidth * dpr)) size();
    // Nothing to see with the lid shut: the hole is only drawn once it opens.
    if (progress > .02 || reduce) draw(lit, now / 1000);
    if (visible && !reduce) frame = requestAnimationFrame(tick);
  }

  function start() { if (!frame) frame = requestAnimationFrame(tick); }

  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', () => { size(); measure(); aim(); start(); });

  // Only animates while the section is on screen.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { measure(); start(); } }).observe(section);
  } else {
    visible = true;
  }

  // Once the layout (and its fonts) has settled.
  const ready = () => { size(); measure(); aim(); start(); };
  if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { aim(); start(); });
})();
