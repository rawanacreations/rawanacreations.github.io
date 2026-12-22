// Full-screen reels viewer. The cards in #reels are plain links to the videos,
// so they still work if this script does not run.
(() => {
  const cards = [...document.querySelectorAll('#reels .reel')];
  const player = document.getElementById('player');
  const feed = player.querySelector('.feed');
  const sound = player.querySelector('.sound');
  let muted = false, current = -1;

  const items = cards.map((card, i) => {
    const cover = card.querySelector('img').getAttribute('src');
    const el = document.createElement('article'); el.className = card.dataset.wide === undefined ? '' : 'wide';
    el.innerHTML = `<div class="stage"><video playsinline loop preload="none"></video><i class="pause" hidden></i>
      <div class="info"><p><b></b><span></span></p><a class="btn small" target="_blank" rel="noopener"></a></div>
      <div class="bar"><i></i></div></div>`;
    el.querySelector('.stage').style.setProperty('--cover', `url("${new URL(cover, location.href)}")`);
    const label = () => {
      const en = window.lang === 'en', title = card.querySelector('b').textContent;
      el.querySelector('b').textContent = title;
      el.querySelector('span').textContent = card.querySelector('small').textContent;
      el.querySelector('a').textContent = en ? 'Get one like this' : 'මේ වගේ එකක් හදාගන්න';
      el.querySelector('a').href = 'https://wa.me/94764206801?text=' + encodeURIComponent((en ? 'I would like a video like this: ' : 'මට මේ වගේ video එකක් හදාගන්න ඕන: ') + title);
      el.querySelector('video').setAttribute('aria-label', title);
    };
    label(); addEventListener('langchange', label);
    const video = el.querySelector('video'), bar = el.querySelector('.bar i'), pause = el.querySelector('.pause');
    video.poster = card.dataset.wide === undefined ? cover : '';
    video.src = card.getAttribute('href');
    video.addEventListener('timeupdate', () => { bar.style.transform = `scaleX(${video.currentTime / (video.duration || 1)})`; });
    video.addEventListener('pause', () => { pause.hidden = i !== current || !player.open; });
    video.addEventListener('play', () => { pause.hidden = true; });
    video.addEventListener('waiting', () => el.classList.add('load'));
    video.addEventListener('playing', () => el.classList.remove('load'));
    el.querySelector('.stage').addEventListener('click', e => {
      if (!e.target.closest('a')) video.paused ? play(i) : video.pause();
    });
    feed.append(el);
    return { el, video, id: card.dataset.id };
  });

  const paint = () => {
    sound.textContent = window.lang === 'en' ? (muted ? 'Turn sound on' : 'Turn sound off') : (muted ? 'Sound on කරන්න' : 'Sound off කරන්න');
    sound.setAttribute('aria-pressed', String(!muted));
  };

  function play(i) {
    const { video } = items[i];
    video.muted = muted;
    video.play().catch(err => {
      // The browser refuses sound until the visitor taps: start silent, offer the button.
      if (err.name !== 'NotAllowedError' || muted) return;
      muted = true; paint(); video.muted = true; video.play().catch(() => {});
    });
  }

  function show(i) {
    if (i === current) return;
    const old = items[current];
    current = i;
    if (old) old.video.pause();
    items[i].video.currentTime = 0;
    play(i);
    const next = items[i + 1];
    if (next) next.video.preload = 'metadata';
    history.replaceState(null, '', '#reel=' + items[i].id);
  }

  // The reel that fills most of the screen is the one that plays.
  const watch = new IntersectionObserver(list => {
    if (!player.open) return;
    for (const e of list) if (e.isIntersecting) show(items.findIndex(x => x.el === e.target));
  }, { root: feed, threshold: .6 });

  function open(i) {
    player.showModal();
    document.documentElement.classList.add('locked');
    feed.scrollTo({ top: items[i].el.offsetTop, behavior: 'instant' });
    show(i);
    items.forEach(x => watch.observe(x.el));
    feed.focus({ preventScroll: true });
  }
  const go = step => {
    const n = items[Math.min(items.length - 1, Math.max(0, current + step))];
    feed.scrollTo({ top: n.el.offsetTop, behavior: 'smooth' });
  };

  cards.forEach((card, i) => card.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); open(i);
  }));
  player.addEventListener('close', () => {
    watch.disconnect();
    const old = items[current]; current = -1;
    if (old) old.video.pause();
    document.documentElement.classList.remove('locked');
    history.replaceState(null, '', location.pathname + location.search);
  });
  player.querySelector('.close').onclick = () => player.close();
  player.querySelector('.up').onclick = () => go(-1);
  player.querySelector('.down').onclick = () => go(1);
  sound.onclick = () => {
    muted = !muted; paint();
    const v = items[current].video; v.muted = muted; if (v.paused) play(current);
  };
  player.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
    else if (e.key === ' ' && !e.target.closest('button,a')) {
      e.preventDefault(); const v = items[current].video; v.paused ? play(current) : v.pause();
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && current >= 0) items[current].video.pause(); });

  paint(); addEventListener('langchange', paint);
  // A link such as /#reel=ovin-commerce opens that reel.
  const wanted = items.findIndex(x => '#reel=' + x.id === location.hash);
  if (wanted >= 0) open(wanted);
})();
