// ufoliobrowser.com: the hero's Force Field count, sections easing in, the feed of catches, the channel picker and the download
// buttons. No cookies and no analytics; the download buttons ask GitHub which version is newest.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The channel picker: Stable or Beta, filled in with the real version numbers once GitHub answers.
  const channels = {
    stable: { version: 'Coming soon', detail: 'The first stable Ufolio 5 is on its way. Until then, the newest is on Beta.' },
    beta: { version: 'Ufolio 5 beta', detail: 'Be first to try what’s new. If a version won’t start, Ufolio offers to switch you back.' },
  };
  let current = 'beta';
  const show = which => {
    current = which;
    const v = document.getElementById('channel-version'), d = document.getElementById('channel-detail');
    if (!v || !d) return;
    v.textContent = channels[which].version;
    if (d.textContent !== channels[which].detail) d.textContent = channels[which].detail;  // VoiceOver reads this out when it changes
    document.querySelectorAll('[data-channel]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.channel === which)));
  };
  document.querySelectorAll('[data-channel]').forEach(b => b.addEventListener('click', () => show(b.dataset.channel)));

  // Download buttons go straight to the newest Ufolio's disk image, and say which version it is.
  const label = r => 'Ufolio ' + r.tag_name.replace(/^v/, '').replace(/(\.0)+(?=-|$)/, '').replace(/-beta\.(\d+)/, ' beta $1');
  fetch('https://api.github.com/repos/Ufolio/Ufolio5/releases?per_page=30', { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : []))
    .then(list => {
      const release = list.find(r => !r.draft && r.assets.some(a => a.name.endsWith('.dmg')));
      if (release) {
        const dmg = release.assets.find(a => a.name.endsWith('.dmg'));
        const mb = Math.max(1, Math.round(dmg.size / 1e6));   // as Finder counts it
        document.querySelectorAll('.js-download').forEach(a => { a.href = dmg.browser_download_url; });
        document.querySelectorAll('.js-version').forEach(s => { s.textContent = `${label(release)} · ${mb} MB · `; });
        document.querySelectorAll('.js-size').forEach(s => { s.textContent = mb; });
      }
      const stable = list.find(r => !r.draft && !r.prerelease);
      const beta = list.find(r => !r.draft && r.prerelease);
      if (stable) Object.assign(channels.stable, { version: label(stable), detail: 'Finished releases only. Recommended for everyday browsing.' });
      if (beta) channels.beta.version = label(beta);
      show(current);
    })
    .catch(() => {});

  // The hero: Force Field's count runs up as the picture settles in.
  const counter = document.getElementById('ff-count');
  if (counter && !still) {
    const to = Number(counter.textContent) || 0;
    const t0 = performance.now() + 700, dur = 1100;
    counter.textContent = '0';
    const tick = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      counter.textContent = String(Math.round((1 - Math.pow(1 - p, 3)) * to));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Sections and cards ease in as each comes into view, cards that arrive together one after another. Without JavaScript, or with
  // Reduce Motion, they're simply there.
  const reveals = document.querySelectorAll('.reveal:not(.grid), .grid.reveal > *');
  if (still || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(entries => entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--delay', `${Math.min(i, 7) * 60}ms`);
      e.target.classList.add('in');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  }

  // The feed of catches: three columns of things Force Field stops every day, drawn twice so they loop seamlessly.
  const catches = [
    ['doubleclick.net', 'AD', '', '/pagead/ads?client=ca-pub…'],
    ['connect.facebook.net', 'TRACKER', 't', '/en_US/fbevents.js'],
    ['Cookie banner', 'HIDDEN', 'c', 'Accept all · 847 partners'],
    ['googlesyndication.com', 'AD', '', '/safeframe/1-0-40/html/container.html'],
    ['hotjar.com', 'TRACKER', 't', '/c/hotjar-3021.js'],
    ['criteo.com', 'AD', '', '/delivery/r/ajs.php'],
    ['Newsletter pop-up', 'HIDDEN', 'c', '“Before you go…”'],
    ['scorecardresearch.com', 'TRACKER', 't', '/beacon.js'],
    ['taboola.com', 'AD', '', '/libtrc/loader.js'],
    ['Push prompt', 'BLOCKED', 'c', 'Show notifications?'],
    ['outbrain.com', 'AD', '', '/outbrain.js'],
    ['YouTube ad', 'SKIPPED', '', 'Pre-roll · 0:15'],
    ['Crypto miner', 'BLOCKED', 't', 'coinhive-style worker'],
    ['amazon-adsystem.com', 'AD', '', '/aax2/apstag.js'],
    ['Fingerprinting', 'BLOCKED', 't', 'canvas · audio · fonts'],
    ['adnxs.com', 'AD', '', '/ut/v3/prebid'],
    ['“Open in app” banner', 'HIDDEN', 'c', 'Get the app for the best experience'],
    ['tiktok.com pixel', 'TRACKER', 't', '/i18n/pixel/events.js'],
  ];
  const feed = document.getElementById('feed');
  if (feed) {
    const card = ([who, tag, kind, what], i) => {
      const m = (9 * 60 + 41 + i * 3) % (24 * 60);
      const t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      return `<div class="catch"><div class="catch-top"><strong>${who}</strong><em class="${kind}">${tag}</em><time>${t}</time></div><p>${what}</p></div>`;
    };
    for (let c = 0; c < 3; c++) {
      const col = catches.filter((_, i) => i % 3 === c);
      const html = col.map((x, i) => card(x, i * 3 + c)).join('');
      feed.insertAdjacentHTML('beforeend', `<div class="feed-col">${html}${html}</div>`);
    }
  }
})();
