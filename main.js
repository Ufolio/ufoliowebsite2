// Ufolio website: the speed bars, the ad counter, the download button and the channel picker.
// No cookies and no analytics. The download button asks GitHub which version is newest.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The speed and memory bars fill as they come into view (everything else is simply there).
  const targets = document.querySelectorAll('.race, .mem');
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

  // Download buttons go straight to the newest Ufolio's disk image (betas included), and say
  // which version it is. Without an answer from GitHub they keep the link written in the page.
  const findDownload = () => fetch('https://api.github.com/repos/Ufolio/Ufolio2/releases?per_page=10', { cache: 'no-cache' })
    .then(r => r.ok ? r.json() : [])
    .then(list => {
      const release = list.find(r => !r.draft && r.assets.some(a => a.name.endsWith('.dmg')));
      if (!release) return;
      const dmg = release.assets.find(a => a.name.endsWith('.dmg'));
      const name = release.tag_name.replace(/^v/, '').replace(/-beta\.(\d+)/, ' beta $1');
      const mb = Math.max(1, Math.round(dmg.size / 1048576));
      document.querySelectorAll('.js-download').forEach(a => { a.href = dmg.browser_download_url; });
      document.querySelectorAll('.js-version').forEach(s => { s.textContent = `Ufolio ${name} · ${mb} MB · `; });
      document.querySelectorAll('.js-size').forEach(s => s.remove());   // said already, exactly
    })
    .catch(() => {});
  findDownload();

  // The mothership's beam reaches all the way down to the browser window, and the ads it lifts
  // rise out of the window's top edge (measured, so it holds at any width).
  const ship = document.querySelector('.mothership');
  const landing = document.querySelector('.hero .window');
  if (ship && landing) {
    const beam = ship.querySelector('.beam');
    const fade = ship.querySelector('#beam-fade');
    const reach = () => {
      const scale = ship.getBoundingClientRect().width / 400;   // viewBox units per pixel
      if (!scale) return;
      const h = Math.max(520, Math.round((landing.getBoundingClientRect().top - ship.getBoundingClientRect().top) / scale) + 6);
      const half = Math.min(230, 70 + (h - 96) * 0.33);      // the cone widens as it falls
      ship.setAttribute('viewBox', `0 0 400 ${h}`);
      ship.style.height = `${h * scale}px`;
      beam.setAttribute('points', `168,96 232,96 ${200 + half},${h} ${200 - half},${h}`);
      fade.setAttribute('y2', h);
      ship.style.setProperty('--lift-from', `${h - 24}px`);
    };
    reach();
    addEventListener('resize', reach);
    if (document.fonts) document.fonts.ready.then(reach);
  }

  // The countdown to the Ufolio 5 beta, in the mothership's beam. At zero it lands, and the
  // download buttons look again for the new disk image.
  const countdown = document.querySelector('.countdown');
  if (countdown) {
    const at = Date.parse(countdown.dataset.at);
    const parts = { h: countdown.querySelector('[data-part="h"]'), m: countdown.querySelector('[data-part="m"]'), s: countdown.querySelector('[data-part="s"]') };
    const hull = countdown.querySelector('.cd-hull');
    const caption = countdown.querySelector('.cd-caption');
    const pad = n => String(n).padStart(2, '0');
    let timer = 0, lastMinute = -1;
    const land = () => {
      countdown.classList.add('landed');
      countdown.querySelector('.cd-digits').hidden = true;
      countdown.querySelector('.cd-landed').hidden = false;
      hull.removeAttribute('role');
      hull.setAttribute('aria-label', 'The Ufolio 5 beta has landed');
      caption.textContent = 'The Ufolio 5 beta is here';
    };
    const tick = () => {
      const left = Math.max(0, Math.round((at - Date.now()) / 1000));
      if (left === 0) {
        clearInterval(timer);
        land();
        findDownload();
        setTimeout(findDownload, 60000);   // GitHub may take a minute to show the new release
        return;
      }
      const h = Math.floor(left / 3600), m = Math.floor(left % 3600 / 60), s = left % 60;
      parts.h.textContent = pad(h); parts.m.textContent = pad(m); parts.s.textContent = pad(s);
      // Screen readers hear it once a minute, not every second.
      if (m !== lastMinute) {
        lastMinute = m;
        hull.setAttribute('aria-label', `${h} hours and ${m} minutes until the Ufolio 5 beta lands`);
      }
    };
    if (Number.isNaN(at) || at <= Date.now()) land();
    else { tick(); timer = setInterval(tick, 1000); }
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
    stable: { detail: 'Finished releases only. Recommended for everyday browsing.', version: 'Ufolio 5.0' },
    beta: { detail: 'New versions early, before everyone else. They may have rough edges, and if one won’t start, Ufolio offers to go back.', version: 'Ufolio 5.1 beta 1' },
  };
  const buttons = document.querySelectorAll('.segmented button');
  const detail = document.getElementById('channel-detail');
  const version = document.getElementById('channel-version');
  buttons.forEach(btn => btn.addEventListener('click', () => {
    buttons.forEach(b => b.setAttribute('aria-selected', String(b === btn)));
    const c = channels[btn.dataset.channel];
    if (c) { detail.textContent = c.detail; version.textContent = c.version; }
  }));

  // Easter eggs. Nothing here is needed, and all of it stays put with Reduce Motion on.

  // A word for anyone opening the developer tools.
  console.log('%c   ___\n__/_o_\\__\n\\_______/   Take me to your source code.\n  /  |  \\   github.com/Ufolio/Ufolio2',
              'color:#6bdb5c;font:13px/1.3 ui-monospace,Menlo,monospace');

  // A speech bubble that floats up and fades.
  const say = (text, x, y) => {
    const b = document.createElement('div');
    b.className = 'egg-bubble';
    b.textContent = text;
    b.style.left = x + 'px'; b.style.top = y + 'px';
    document.body.append(b);
    setTimeout(() => b.remove(), 2600);
  };

  // Click the little green man five times.
  const alien = document.querySelector('.mothership .alien-head');
  const lines = ['Hello, Earthling.', 'Please stop poking me.', 'I come in peace.', 'Take me to your browser.', '…we only abduct ads.'];
  let pokes = 0;
  if (alien) {
    alien.style.cursor = 'pointer';
    alien.style.pointerEvents = 'auto';
    alien.addEventListener('click', e => {
      pokes += 1;
      if (pokes % 5 === 0) say(lines[(pokes / 5 - 1) % lines.length], e.pageX, e.pageY - 40);
    });
  }

  // The Konami code beams the headline up into the mothership.
  const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let at = 0;
  document.addEventListener('keydown', e => {
    at = e.key === code[at] ? at + 1 : (e.key === code[0] ? 1 : 0);
    if (at < code.length) return;
    at = 0;
    const h1 = document.querySelector('.hero h1');
    if (!h1 || h1.classList.contains('abducted')) return;
    if (reduce) { say('Close encounter logged.', innerWidth / 2 - 90, scrollY + 120); return; }
    h1.classList.add('abducted');
    setTimeout(() => h1.classList.remove('abducted'), 4200);
  });

  // The footer answers back.
  const eot = document.querySelector('.eot');
  if (eot) {
    eot.addEventListener('click', () => { eot.textContent = eot.dataset.reply ? 'End of transmission.' : 'We come in peace. 👽'; eot.dataset.reply = eot.dataset.reply ? '' : '1'; });
  }
})();
