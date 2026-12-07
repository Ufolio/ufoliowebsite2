// Ufolio website: gentle reveals, the speed bars, the ad counter and the channel picker.
// No cookies, no analytics, nothing sent anywhere.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sections fade up as they scroll into view; bars inside them fill.
  const targets = document.querySelectorAll('.section .center-head, .split > *, .ff-card, .card, .tile, .steps, .stats-grid');
  targets.forEach(el => el.classList.add('reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
      }
    }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(el => io.observe(el));
  } else {
    targets.forEach(el => el.classList.add('in-view'));
  }

  // The Force Field counter in the hero window ticks up.
  const counter = document.querySelector('.counter');
  if (counter && !reduce) {
    const to = Number(counter.dataset.to) || 0;
    const start = performance.now() + 400;
    const fmt = new Intl.NumberFormat('en');
    const step = now => {
      const t = Math.min(1, Math.max(0, (now - start) / 1800));
      const eased = 1 - Math.pow(1 - t, 3);
      counter.textContent = fmt.format(Math.round(to * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    counter.textContent = '0';
    requestAnimationFrame(step);
  }

  // The top bar is clear over the top of the hero, and solid once you scroll.
  const nav = document.querySelector('.nav.over-hero');
  if (nav && 'IntersectionObserver' in window) {
    const marker = document.createElement('div');
    marker.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:80px;pointer-events:none';
    document.body.prepend(marker);
    new IntersectionObserver(([e]) => nav.classList.toggle('over-hero', e.isIntersecting)).observe(marker);
  }

  // Update channel picker (a demo of the one in Settings).
  const channels = {
    stable: { detail: 'Finished releases only. Recommended for everyday browsing.', version: 'Ufolio v0.61.1-stable2' },
    beta: { detail: 'New versions early, before everyone else. They may have rough edges, and if one won’t start, Ufolio offers to go back.', version: 'Ufolio v0.61.1-stable2' },
  };
  const buttons = document.querySelectorAll('.segmented button');
  const detail = document.getElementById('channel-detail');
  const version = document.getElementById('channel-version');
  buttons.forEach(btn => btn.addEventListener('click', () => {
    buttons.forEach(b => b.setAttribute('aria-selected', String(b === btn)));
    const c = channels[btn.dataset.channel];
    if (c) { detail.textContent = c.detail; version.textContent = c.version; }
  }));
})();
