// Ufolio website: the download button, the channel radio and the top bar.
// No cookies and no analytics. The download button asks GitHub which version is newest.
(() => {
  // Download buttons go straight to the newest Ufolio's disk image (betas included), and say which version it is.
  // Without an answer from GitHub they keep the link written in the page (the latest release).
  const channels = {
    stable: { detail: 'Finished releases only. Recommended for everyday browsing.', version: 'Ufolio' },
    beta: { detail: 'New versions early, before everyone else. They may have rough edges, and if one won’t start, Ufolio offers to go back.', version: 'Ufolio 5 beta' },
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
      if (stable) channels.stable.version = label(stable);
      else Object.assign(channels.stable, { version: 'Coming soon', detail: 'The first stable Ufolio 5 is on its way. Until then, the newest version is on Beta.' });
      if (beta) channels.beta.version = label(beta);
      show(radio && radio.dataset.on);
    })
    .catch(() => {});

  // The channel radio: Stable or Beta, the needle swings to it.
  const radio = document.querySelector('.radio');
  const show = which => {
    if (!radio || !channels[which]) return;
    radio.dataset.on = which;
    document.getElementById('channel-detail').textContent = channels[which].detail;
    document.getElementById('channel-version').textContent = channels[which].version;
    radio.querySelectorAll('[data-channel]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.channel === which)));
    place();
  };
  // The needle sits on the middle of its channel's name on the dial.
  const place = () => {
    const mark = radio && radio.querySelector(`[data-mark="${radio.dataset.on}"]`);
    const needle = radio && radio.querySelector('.needle');
    if (!mark || !needle) return;
    const dial = needle.offsetParent.getBoundingClientRect(), m = mark.getBoundingClientRect();
    needle.style.left = `${m.left + m.width / 2 - dial.left}px`;
  };
  addEventListener('resize', place);
  document.fonts && document.fonts.ready.then(place);
  radio && radio.querySelectorAll('[data-channel]').forEach(b => b.addEventListener('click', () => show(b.dataset.channel)));
  show('stable');

  // The top bar is clear over the hero, and solid once you scroll past it.
  const top = document.querySelector('.top');
  const hero = document.querySelector('.hero');
  if (top && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => top.classList.toggle('solid', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px', threshold: 0.12 }).observe(hero);
  }
})();
