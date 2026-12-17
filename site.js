// ufoliobrowser.com: the hero's zoom into Force Field, the feed of catches, the channel picker and the download
// buttons. No cookies and no analytics; the download buttons ask GitHub which version is newest.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Download buttons go straight to the newest Ufolio's disk image, and say which version it is.
  const channels = {
    stable: { version: 'Coming soon', detail: 'The first stable Ufolio 5 is on its way. Until then, the newest is on Beta.' },
    beta: { version: 'Ufolio 5 beta', detail: 'New features first. If one won’t start, Ufolio offers to go back.' },
  };
  const label = r => 'Ufolio ' + r.tag_name.replace(/^v/, '').replace(/(\.0)+(?=-|$)/, '').replace(/-beta\.(\d+)/, ' beta $1');
  fetch('https://api.github.com/repos/Ufolio/Ufolio5/releases?per_page=30', { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : []))
    .then(list => {
      const release = list.find(r => !r.draft && r.assets.some(a => a.name.endsWith('.dmg')));
      if (release) {
        const dmg = release.assets.find(a => a.name.endsWith('.dmg'));
        const mb = Math.max(1, Math.round(dmg.size / 1048576));
        document.querySelectorAll('.js-download').forEach(a => { a.href = dmg.browser_download_url; });
        document.querySelectorAll('.js-version').forEach(s => { s.textContent = `${label(release)} · ${mb} MB · `; });
      }
      const stable = list.find(r => !r.draft && !r.prerelease);
      const beta = list.find(r => !r.draft && r.prerelease);
      if (stable) Object.assign(channels.stable, { version: label(stable), detail: 'Finished releases only. Recommended for everyday browsing.' });
      if (beta) channels.beta.version = label(beta);
      show(current);
    })
    .catch(() => {});

  // The channel picker.
  let current = 'beta';
  const show = which => {
    current = which;
    const v = document.getElementById('channel-version'), d = document.getElementById('channel-detail');
    if (!v || !d) return;
    v.textContent = channels[which].version;
    d.textContent = channels[which].detail;
    document.querySelectorAll('[data-channel]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.channel === which)));
  };
  document.querySelectorAll('[data-channel]').forEach(b => b.addEventListener('click', () => show(b.dataset.channel)));

  // The hero: as you scroll, the window zooms into Force Field's pop-over, the ads on the page come up empty one by
  // one and each catch is listed. With Reduce Motion, or on a phone, it all shows at once without the zoom.
  const stage = document.querySelector('.stage');
  const scene = document.getElementById('scene');
  const fitBox = document.getElementById('fit');
  const items = [...document.querySelectorAll('#caught li')];
  const ads = [...document.querySelectorAll('[data-ad]')];
  const counts = [document.getElementById('ff-count'), document.getElementById('pop-count')];
  const total = 37;
  let shown = -1;
  const fit = () => {
    // The window is drawn 1040 wide; smaller screens get it scaled to fit.
    const room = Math.min(innerWidth - 40, 1040);
    return room / 1040;
  };
  const frame = () => {
    const base = fit();
    const zooming = !still && innerWidth > 760;
    const span = stage.offsetHeight - innerHeight;
    const p = zooming ? Math.min(1, Math.max(0, -stage.getBoundingClientRect().top / Math.max(1, span))) : 1;
    // Ease the zoom: it settles in rather than stopping dead.
    const e = 1 - Math.pow(1 - p, 3);
    fitBox.style.transform = `scale(${base.toFixed(4)})`;
    scene.style.transform = zooming ? `scale(${(1 + e * 0.6).toFixed(4)})` : "";
    // On a phone the window sits in the page's flow: take back the room its scaling leaves.
    fitBox.style.marginBottom = zooming ? '' : `${(base - 1) * fitBox.offsetHeight}px`;
    // On load the page has its ads; the catches arrive in the first few moments, and the rest as you scroll.
    const n = Math.round(Math.min(1, (zooming ? 0.35 + p : 1)) * items.length);
    if (n !== shown) {
      shown = n;
      items.forEach((li, i) => li.classList.toggle('hidden', i >= n));
      ads.forEach((ad, i) => {
        const gone = n >= Math.round(((i + 1) / ads.length) * items.length);
        ad.style.visibility = gone ? 'hidden' : '';
      });
      const count = Math.round((n / items.length) * total);
      counts.forEach(c => { if (c) c.textContent = count; });
    }
  };
  if (stage && scene && fitBox) {
    let ticking = false;
    const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; frame(); }); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    // The first catches arrive a moment after the page opens, as a real page's would.
    if (!still) {
      items.forEach(li => li.classList.add('hidden'));
      let i = 0;
      const intro = setInterval(() => { i++; if (i > 3 || window.scrollY > 0) { clearInterval(intro); } frame(); }, 450);
    }
    frame();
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
