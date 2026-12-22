(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nadpisy po slovech; čtečky dostanou celý text
  $$('.wds').forEach(h => {
    const words = h.textContent.trim().split(/ +/);
    h.setAttribute('aria-label', h.textContent.trim().replace(/\u00a0/g, ' '));
    h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><i style="--i:${i}">${w.split('\u00a0').join('&nbsp;')}</i></span>`).join(' ');
  });

  const count = el => {
    const to = +el.dataset.n, plus = el.textContent.includes('+') ? '+' : '', t0 = performance.now(), from = Math.round(to * .8);
    const tick = t => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 3)) + plus; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target); e.target.classList.add('in');
    if (e.target.dataset.n && !calm) count(e.target);
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.wds,[data-r],.step,[data-n]').forEach(e => io.observe(e));
  $('.reel').classList.add('in'); // úvodní sestřih naběhne hned, i když je vidět jen jeho horní část
  // Obrázky jsou před odhalením oříznuté na nulu, proto se hlídá jejich rodič
  const ioImg = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; ioImg.unobserve(e.target);
    $$('[data-img]', e.target).forEach(i => i.classList.add('in'));
  }), { threshold: .08 });
  $$('[data-img]').forEach(i => ioImg.observe(i.parentElement));

  // Navigace: dolů se schová, nahoru vrátí
  const nav = $('#nav'); let last = scrollY;
  const par = calm ? [] : $$('[data-px]');
  let queued = false;
  const onScroll = () => {
    queued = false; const y = scrollY;
    nav.classList.toggle('is-small', y > 40);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('is-away', y > last && y > 500); last = y; }
    par.forEach(f => { const b = f.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) f.firstElementChild.style.transform = `translateY(${-(1 - (b.bottom / (innerHeight + b.height))) * 10.5}%)`; });
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  const links = $$('.nav__links a:not(.btn)');
  const spy = new IntersectionObserver(es => es.forEach(e => links.forEach(a => { if (a.hash === '#' + e.target.id) a.classList.toggle('is-on', e.isIntersecting); })), { rootMargin: '-45% 0px -54% 0px' });
  links.forEach(a => spy.observe($(a.hash)));

  // Mobilní menu
  const tog = $('.nav__tog'), menu = $('#menu'), root = document.documentElement;
  const setMenu = on => {
    root.classList.toggle('m-open', on); tog.setAttribute('aria-expanded', on); tog.textContent = on ? 'Zavřít' : 'Menu';
    $('#obsah').inert = on;
  };
  tog.addEventListener('click', () => setMenu(!root.classList.contains('m-open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('m-open')) { setMenu(false); tog.focus(); } });
  matchMedia('(min-width:1001px)').addEventListener('change', () => setMenu(false));

  // Služby: jeden řádek je vždy otevřený
  const rows = $$('.svc'), pick = r => rows.forEach(x => x.classList.toggle('is-on', x === r));
  rows.forEach(r => { r.addEventListener('pointerenter', () => pick(r)); r.addEventListener('focusin', () => pick(r)); });
  if (matchMedia('(min-width:1001px)').matches) pick(rows[0]);

  // Videa běží jen v záběru
  const reel = $('#reel'), btn = $('.reel button'); let stopped = calm;
  reel.src = innerWidth < 701 ? 'img/showreel-m.mp4' : 'img/showreel.mp4';
  const label = () => { btn.textContent = reel.paused ? 'Přehrát' : 'Pozastavit'; };
  reel.addEventListener('play', label); reel.addEventListener('pause', label); label();
  btn.addEventListener('click', () => { stopped = !reel.paused; stopped ? reel.pause() : reel.play().catch(() => {}); });
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !(v === reel ? stopped : calm)) v.play().catch(() => {}); else v.pause();
  }), { threshold: .2 });
  vio.observe(reel);
  $$('[data-auto]').forEach(v => vio.observe(v));
})();
