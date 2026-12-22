/* IMPnet redesign – interakce a pohyb. GSAP + ScrollTrigger, Lenis, Three.js (jen desktop). */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
const P = window.PETALS || {};
const OFF = { y: [-5, -5], r: [5, -5], g: [5, 5], b: [-5, 5] };

/* ---------- SVG symboly (fallback a proces) ---------- */
$$('.pet').forEach(p => p.setAttribute('d', P[p.dataset.k] || ''));
$$('.topo').forEach(p => p.setAttribute('d', P[p.dataset.k] || ''));
$$('.ps').forEach(p => { p.setAttribute('d', P[p.dataset.k] || ''); const o = OFF[p.dataset.k]; p.setAttribute('transform', `translate(${o[0]} ${o[1]})`); });

/* ---------- Navigace ---------- */
const nav = $('[data-nav]');
const burger = $('.nav__burger'), menu = $('#menu');
const HEX = { b: '#478ffe', g: '#2faa52', r: '#e20a17', y: '#fcbc0b' };
const MENU_K = ['b', 'g', 'r', 'y', 'b', 'g', 'r'];
const prevs = $$('.mprev'), mlinks = $$('.menu__nav a');
const tint = k => { menu.dataset.k = k; menu.style.setProperty('--hc', HEX[k]); };
const showPrev = i => { prevs.forEach(p => p.classList.toggle('is-on', +p.dataset.i === i)); tint(MENU_K[i]); };
mlinks.forEach(a => { const i = +a.dataset.i; a.addEventListener('pointerenter', () => showPrev(i)); a.addEventListener('focus', () => showPrev(i)); });
$$('.menu__pillars a').forEach((a, i) => a.addEventListener('pointerenter', () => tint(['b', 'g', 'r', 'y'][i])));
let menuTl = null, wasLight = false;
const circleAt = r => { const b = burger.getBoundingClientRect(); return `circle(${r}px at ${b.left + b.width / 2}px ${b.top + b.height / 2}px)`; };
const setMenu = (open, kb) => {
  $$('main, .foot, .fontsw, .mcta').forEach(x => { x.inert = open; });
  burger.setAttribute('aria-expanded', open);
  burger.querySelector('.sr').textContent = open ? 'Zavřít menu' : 'Otevřít menu';
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (open) { wasLight = nav.classList.contains('is-light'); nav.classList.remove('is-light'); }
  else nav.classList.toggle('is-light', wasLight);
  nav.classList.toggle('menu-open', open);
  open ? lenis?.stop() : lenis?.start();
  const G = window.gsap;
  menuTl?.kill();
  if (open) {
    menu.hidden = false; if (kb) requestAnimationFrame(() => mlinks[0].focus());
    const cur = mlinks.findIndex(a => a.getAttribute('aria-current') === 'true'); showPrev(cur < 0 ? 0 : cur);
    if (G && !RM) menuTl = G.timeline()
      .fromTo(menu, { clipPath: circleAt(0) }, { clipPath: circleAt(Math.hypot(innerWidth, innerHeight)), duration: .9, ease: 'expo.inOut' })
      .fromTo($$('.menu__nav a>span'), { yPercent: 110, fontStretch: '62%' }, { yPercent: 0, fontStretch: innerWidth < 641 ? '72%' : '88%', duration: 1, stagger: .05, ease: 'expo.out', clearProps: 'fontStretch,transform' }, .3)
      .fromTo('.menu__side, .menu__prev', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .8, stagger: .08, ease: 'expo.out' }, .5)
      .fromTo('.menu__topo', { scale: .7, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.6, ease: 'expo.out' }, .1);
  } else if (G && !RM && !menu.hidden) {
    menuTl = G.timeline({ onComplete: () => { menu.hidden = true; } }).to(menu, { clipPath: circleAt(0), duration: .7, ease: 'expo.inOut' });
  } else menu.hidden = true;
};
burger.addEventListener('click', e => setMenu(burger.getAttribute('aria-expanded') !== 'true', e.detail === 0));
menu.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return;
  setMenu(false);
  const id = a.getAttribute('href'); const t = id.startsWith('#') && $(id);
  if (t && lenis) { e.preventDefault(); lenis.scrollTo(t, { offset: -20, duration: 1.6 }); history.replaceState(null, '', id); }
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });

let lastY = 0;
const onScrollNav = y => {
  nav.classList.toggle('is-solid', y > 40);
  nav.classList.toggle('is-hidden', y > lastY && y > 400 && menu.hidden && !nav.contains(document.activeElement));
  lastY = y;
};
addEventListener('scroll', () => onScrollNav(scrollY), { passive: true });

/* ---------- Formulář (ukázka bez odesílání) ---------- */
const form = $('.form');
form.addEventListener('submit', e => {
  e.preventDefault();
  const st = $('.form__status', form); let first = null;
  $$('.err', form).forEach(x => x.remove());
  const check = (el, ok, msg) => {
    el.setAttribute('aria-invalid', String(!ok));
    if (!ok) { const m = document.createElement('p'); m.className = 'err'; m.id = el.id + '-e'; m.textContent = msg; (el.closest('.field') || el.closest('.consent')).append(m); el.setAttribute('aria-describedby', m.id); first ||= el; }
    else el.removeAttribute('aria-describedby');
  };
  const name = $('#f-name'), mail = $('#f-mail'), msg = $('#f-msg'), ok = $('#f-ok');
  check(name, name.value.trim().length > 1, 'Napište prosím své jméno.');
  check(mail, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim()), 'Zadejte e-mail ve tvaru jmeno@firma.cz.');
  check(msg, msg.value.trim().length > 4, 'Napište nám, s čím můžeme pomoct.');
  check(ok, ok.checked, 'Bez souhlasu vám nemůžeme odpovědět.');
  if (first) { st.className = 'form__status bad'; st.textContent = 'Zkontrolujte prosím označená pole.'; first.focus(); return; }
  st.className = 'form__status ok';
  st.textContent = 'Formulář je vyplněný správně. Toto je ukázka návrhu, zpráva se nikam neodeslala. Napište nám na info@impnet.cz.';
});

if (!HAS_GSAP) { document.documentElement.classList.remove('js'); document.documentElement.classList.add('no-gl'); }
else {
const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);

/* ---------- Lenis smooth scroll synchronizovaný se ScrollTriggerem ---------- */
var lenis = null;
if (!RM && window.Lenis) {
  lenis = new Lenis({ duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update); window.lenis = lenis;
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { offset: id === '#uvod' ? 0 : -20 });
    if (id !== '#uvod') history.replaceState(null, '', id);
  }));
}

/* ---------- Aktuální sekce v menu (přeškrtnutí jako „jste tady“) ---------- */
['#sluzby', '#reference', '#brave', '#proces', '#o-nas', '#blog', '#kontakt'].forEach(id => {
  const el = $(id); if (!el) return;
  ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', onToggle: st => {
    if (!st.isActive) return;
    mlinks.forEach(a => { if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  } });
});
/* ---------- Barva navigace podle sekce ---------- */
$$('main [data-nav], footer[data-nav]').forEach(sec => ScrollTrigger.create({
  trigger: sec, start: 'top 36px', end: 'bottom 36px',
  onToggle: s => { if (s.isActive && menu.hidden) nav.classList.toggle('is-light', sec.dataset.nav === 'light'); }
}));

/* ---------- Intro (jediný automatický moment) ---------- */
const intro = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: .15 });
if (RM) gsap.set('.hero__title .line>span, .hero__kicker, .hero__lead, .hero__ctas, .hero__foot', { clearProps: 'all', opacity: 1 });
else intro
  .to('.hero__title .line>span', { y: 0, duration: 1.4, stagger: .12 })
  .fromTo('.hero__title', { fontStretch: '62%' }, { fontStretch: '125%', duration: 1.6, ease: 'power3.out' }, 0)
  .to('.hero__kicker', { opacity: 1, duration: .8 }, .3)
  .fromTo('.hero__lead, .hero__ctas', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: .1 }, .55)
  .to('.hero__foot', { opacity: 1, duration: .8 }, .9);

/* ---------- Kinetická typografie: šířka písma reaguje na scroll ---------- */
if (!RM) {
  gsap.fromTo('.hero__title', { fontStretch: '125%' }, { fontStretch: '80%', ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__inner', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('.about__title, .contact__title').forEach(t => gsap.to($$('.line>span', t), { y: 0, duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%' } }));
  $$('.about__title .line').forEach((l, i) => gsap.fromTo(l, { '--fill': '-10%' }, { '--fill': '115%', ease: 'none', scrollTrigger: { trigger: '.about__title', start: `top ${75 - i * 8}%`, end: `bottom ${45 - i * 8}%`, scrub: .6, refreshPriority: -1 } }));
} else { gsap.set('.about__title .line>span, .contact__title .line>span', { y: 0 }); gsap.set('.about__title', { '--fill': '120%' }); }

/* ---------- Pilíře: aktivní lístek symbolu ---------- */
const sym = { active: -1, hero: 1, spin: 0 };
const GLOW = ['rgba(71,143,254,.30)', 'rgba(47,170,82,.28)', 'rgba(226,10,23,.26)', 'rgba(252,188,11,.24)'];
const stageGl = $('.stage__gl'); let lastA = -2;
gsap.ticker.add(() => { if (sym.active !== lastA) { lastA = sym.active; stageGl.style.setProperty('--gc', sym.active < 0 ? 'rgba(71,143,254,0)' : GLOW[sym.active]); } });
const pillarEls = $$('.pillar');
pillarEls.forEach((el, i) => {
  ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: s => { if (s.isActive) sym.active = i; else if (i === 0 && s.direction < 0) sym.active = -1; } });
  if (!RM) gsap.from($$('.pillar__count, .pillar__name, .pillar__lead, .pillar__body, .pillar__items, .link-arrow', el), { opacity: 0, y: 40, stagger: .06, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 65%' } });
});
ScrollTrigger.create({ trigger: '.stage', start: 'top top', end: 'bottom bottom', onUpdate: s => { sym.spin = s.progress; } });
ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: s => { sym.hero = 1 - s.progress; } });

/* 3D symbol (Three.js) – jen na velkých obrazovkách s jemným ukazatelem a bez omezení pohybu */
const use3D = !RM && window.THREE && THREE.SVGLoader && innerWidth > 900 && (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (use3D) init3D(); else initSvgSymbol();

function initSvgSymbol() {
  document.documentElement.classList.add('no-gl');
  const g = $('.sym-rot'), pets = $$('.pet');
  const svg = $('.sym-fallback');
  if (!RM) {
    gsap.from(pets, { opacity: 0, scale: .6, transformOrigin: '88px 88px', stagger: .08, duration: 1.2, ease: 'expo.out', delay: .3 });
    gsap.to(g, { rotation: -270, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom bottom', scrub: 1 } });
  }
  const mq = matchMedia('(max-width:900px)');
  const place = () => { if (mq.matches) { svg.style.cssText = 'right:-9vw;top:76px;width:min(47vw,240px);transform:none'; ScrollTrigger.create({ trigger: '.pillars', start: 'top 70%', end: 'bottom top', toggleClass: { targets: svg, className: 'is-mini' } }); } };
  place();
  const map = ['b', 'g', 'r', 'y'];
  gsap.ticker.add(() => pets.forEach(p => { const on = sym.active < 0 || map[sym.active] === p.dataset.k; p.style.opacity = on ? 1 : .18; p.style.transition = 'opacity .5s'; }));
}

function init3D() {
  const canvas = $('.gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.NoToneMapping;
  THREE.ColorManagement && (THREE.ColorManagement.legacyMode = false);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), .02).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 3000);
  camera.position.set(0, 0, 640);
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-300, 400, 500); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9ec3ff, 1.2); rim.position.set(400, -200, -300); scene.add(rim);

  // Přechody v logu: lístek přechází z barvy do tmavé #1d1d1b (osa podle logomanuálu)
  const grad = { g: ['#30aa51', [132.31, 0], [-13.76, 0]], b: ['#478ffe', [0, 113.98], [0, 3.74]], y: ['#fcbc05', [64.73, 0], [224.13, 0]], r: ['#e20613', [0, 73.24], [0, 150.65]] };
  const dir = { y: [-1, 1], r: [1, 1], g: [1, -1], b: [-1, -1] };
  const root = new THREE.Group(); scene.add(root);
  const spinG = new THREE.Group(); root.add(spinG);
  const loader = new THREE.SVGLoader();
  const petals = {};
  ['y', 'r', 'g', 'b'].forEach(k => {
    const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${P[k]}"/></svg>`);
    const shapes = data.paths.flatMap(p => THREE.SVGLoader.createShapes(p));
    let geo = new THREE.ExtrudeGeometry(shapes, { depth: 11, bevelEnabled: true, bevelThickness: 3.6, bevelSize: 2.4, bevelSegments: 6, curveSegments: 36 });
    // Záhyby: plochu jemně rozdělíme, abychom ji mohli ohnout jako papírový lístek
    if (THREE.TessellateModifier) geo = new THREE.TessellateModifier(4.5, 9).modify(geo);
    geo.deleteAttribute('uv'); geo.deleteAttribute('normal');
    if (THREE.BufferGeometryUtils) geo = THREE.BufferGeometryUtils.mergeVertices(geo, 1e-3);
    const pos = geo.attributes.position, cap = [], cols = new Float32Array(pos.count * 3);
    const [hex, a, b] = grad[k], c0 = new THREE.Color(hex).convertSRGBToLinear(), c1 = new THREE.Color('#1d1d1b').convertSRGBToLinear();
    const ax = b[0] - a[0], ay = b[1] - a[1], len2 = ax * ax + ay * ay, tmp = new THREE.Color();
    const sm = (e0, e1, x) => { const u = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return u * u * (3 - 2 * u); };
    for (let i = 0; i < pos.count; i++) {
      const t = Math.min(1, Math.max(0, ((pos.getX(i) - a[0]) * ax + (pos.getY(i) - a[1]) * ay) / len2));
      tmp.copy(c0).lerp(c1, Math.pow(t, 1.15) * .92); cols.set([tmp.r, tmp.g, tmp.b], i * 3);
      // světlá hlava lístku se zvedá, tmavý konec se ohýbá dozadu pod sousední lístek
      const z0 = pos.getZ(i); if (z0 > 14.5 || z0 < -3.5) cap.push([i, z0 > 0 ? 1 : -1]);
      const lift = 10 * Math.pow(1 - t, 2) - 34 * Math.pow(sm(.38, 1, t), 1.4);
      pos.setZ(i, pos.getZ(i) + lift);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    // rovné plochy lístku: normála přímo z funkce ohybu, jinak na úzkých trojúhelnících vznikají „škrábance“
    const liftAt = t => { t = Math.min(1, Math.max(0, t)); return 10 * Math.pow(1 - t, 2) - 34 * Math.pow(sm(.38, 1, t), 1.4); };
    const nor = geo.attributes.normal, nv = new THREE.Vector3();
    cap.forEach(([i, sgn]) => { const t = ((pos.getX(i) - a[0]) * ax + (pos.getY(i) - a[1]) * ay) / len2, dz = (liftAt(t + .01) - liftAt(t - .01)) / .02;
      nv.set(-dz * ax / len2, -dz * ay / len2, 1).normalize().multiplyScalar(sgn); nor.setXYZ(i, nv.x, nv.y, nv.z); });
    geo.translate(-88, -87.7, -7);
    const mat = new THREE.MeshPhysicalMaterial({ emissive: new THREE.Color(grad[k][0]).convertSRGBToLinear(), emissiveIntensity: 0, vertexColors: true, roughness: .42, metalness: 0, clearcoat: .45, clearcoatRoughness: .3, side: THREE.DoubleSide, transparent: true, envMapIntensity: .55 });
    const mesh = new THREE.Mesh(geo, mat); mesh.scale.y = -1;
    const holder = new THREE.Group(); holder.add(mesh); spinG.add(holder);
    petals[k] = { holder, mat, d: dir[k], explode: 140, z: 0, op: 0 };
  });
  // Intro: lístky se slétnou do symbolu
  Object.values(petals).forEach((p, i) => gsap.to(p, { explode: 0, op: 1, duration: 1.8, delay: .25 + i * .09, ease: 'expo.out' }));

  let vw = 1, vh = 1;
  const size = () => {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); vw = vh * camera.aspect;
  };
  size(); addEventListener('resize', size);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; });
  const order = ['b', 'g', 'r', 'y'];
  const ANG = { y: Math.PI * .75, r: Math.PI * .25, g: -Math.PI * .25, b: -Math.PI * .75 }; // pořadí pilířů: vývoj, support, BRAVE, marketing
  const cur = { x: 0, y: 0, s: 1, rz: 0 };
  let visible = true;
  ScrollTrigger.create({ trigger: '.stage', start: 'top bottom', end: 'bottom top', onToggle: s => { visible = s.isActive; } });

  gsap.ticker.add((t) => {
    if (!visible) return;
    mouse.x += (mouse.tx - mouse.x) * .06; mouse.y += (mouse.ty - mouse.y) * .06;
    const h = sym.hero, inP = sym.active >= 0;
    const tx = vw * (.28 + .005 * (1 - h)), ty = vh * (.1 * h), ts = h * .82 + (1 - h) * .84;
    cur.x += (tx - cur.x) * .08; cur.y += (ty - cur.y) * .08; cur.s += (ts - cur.s) * .08;
    root.position.set(cur.x, cur.y, 0); root.scale.setScalar(cur.s * Math.min(1.25, vh / 330));
    root.rotation.x = mouse.y * .35 + Math.sin(t * .6) * .04;
    root.rotation.y = mouse.x * .5 + Math.cos(t * .5) * .05;
    // Větrník se otáčí se scrollem: na každý pilíř o čtvrt otáčky
    // V hero se větrník pomalu točí; u pilířů se natočí aktivním lístkem k textu (doleva)
    let trz;
    if (inP) { const a = ANG[order[sym.active]]; trz = Math.PI - a; while (trz - cur.rz > Math.PI) trz -= Math.PI * 2; while (cur.rz - trz > Math.PI) trz += Math.PI * 2; }
    else trz = cur.rz - .0025 - (sym.spin * .0);
    cur.rz += (trz - cur.rz) * (inP ? .06 : 1); spinG.rotation.z = cur.rz;
    order.forEach((k, i) => {
      const p = petals[k], on = !inP || sym.active === i, act = inP && sym.active === i;
      p.z += ((act ? 70 : 0) - p.z) * .08;
      p.pull = (p.pull || 0) + (((act ? 30 : 0) + (inP ? 8 : 0)) - (p.pull || 0)) * .08;
      const ex = p.explode + p.pull;
      p.holder.position.set(p.d[0] * ex, p.d[1] * ex, p.z);
      p.mat.opacity += (((on ? 1 : .22) * p.op) - p.mat.opacity) * .1;
      p.mat.emissiveIntensity += ((act ? .35 : 0) - p.mat.emissiveIntensity) * .08;
    });
    renderer.render(scene, camera);
  });
}

/* ---------- Pozadí stage: video kanceláře → fotky a videa pilířů ---------- */
// Video se stáhne až tady a jen v potřebné velikosti; při omezeném pohybu zůstane jen fotka
$$('.bg__v').forEach(v => { if (!RM) v.src = (innerWidth <= 900 && v.dataset.srcM) || v.dataset.src; });
initBg(use3D);
function initBg(useGL) {
  const layers = $$('.bg__l');
  const vids = layers.map(l => $('video', l));
  const want = i => (RM ? null : vids[i]);
  const playOnly = idx => vids.forEach((v, i) => { if (!v) return; if (idx.includes(i) && !RM) { v.play().catch(() => {}); } else v.pause(); });
  let target = 0;
  const layerOf = () => sym.active + 1;

  if (!useGL) {
    // DOM varianta (mobil, bez WebGL): prolínání vrstev
    playOnly([0]);
    gsap.ticker.add(() => {
      const t = layerOf(); const v = vids[t]; if (v && v.paused && !RM && Math.random() < .05) v.play().catch(() => {}); if (t === target) return; target = t;
      layers.forEach((l, i) => l.classList.toggle('is-on', i === t)); playOnly([t]);
    });
    if (!RM) layers.forEach(l => { const img = $('img', l); if (img) gsap.fromTo(img, { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: '.pillars', start: 'top bottom', end: 'bottom top', scrub: true } }); });
    return;
  }

  const canvas = $('.bg__gl');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return initBg(false);
  document.documentElement.classList.add('bg-gl');

  const VS = 'attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;varying vec2 vUv;
uniform sampler2D tA,tB,dA,dB;uniform vec2 uRes,aA,aB,uMouse,uSpot;uniform float uMix,uSpotK,kA,kB,uDrift,gA,gB,uCA;
vec2 cover(vec2 uv,vec2 im){float rs=uRes.x/uRes.y,ri=im.x/im.y;vec2 s=rs>ri?vec2(1.,ri/rs):vec2(rs/ri,1.);return (uv-.5)*s*.9+.5;}
vec3 lay(sampler2D t,sampler2D d,vec2 im,float k){vec2 uv=cover(vUv,im);float z=texture2D(d,uv).r;
 vec2 off=(uMouse+vec2(0.,uDrift))*(z-.3)*.05*k+vec2(0.,uDrift*.02);
 vec2 r=vUv-.5;vec2 sp=(vUv-uSpot);float ca=(.0035*dot(r,r)*4.+uCA)*(.6+z*.8);
 vec2 dir=normalize(r+sp*1.5+1e-4)*ca;vec3 W=vec3(.299,.587,.114);
 float lr=dot(texture2D(t,uv+off+dir).rgb,W),lg=dot(texture2D(t,uv+off).rgb,W),lb=dot(texture2D(t,uv+off-dir).rgb,W);
 return vec3(lr,lg,lb);}
void main(){
 vec3 a=lay(tA,dA,aA,kA)*gA,b=lay(tB,dB,aB,kB)*gB;
 float w=vUv.x*.55+(1.-vUv.y)*.45,e=uMix*1.4-.2,mB=1.-smoothstep(e-.2,e,w);
 vec3 c=mix(a,b,mB);c=pow(c,vec3(1.08))*1.06;
 vec2 q=(vUv-uSpot)*vec2(uRes.x/uRes.y,1.);float d=length(q);
 float spot=smoothstep(.38,.0,d)*uSpotK;
 c=mix(vec3(.5),min(c,1.),.78);c*=.44+spot*.1;
 c*=mix(.34,1.,smoothstep(.0,.72,vUv.x))*mix(.4,1.,smoothstep(0.,.32,vUv.y));
 gl_FragColor=vec4(c,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['tA', 'tB', 'dA', 'dB', 'uRes', 'aA', 'aB', 'uMouse', 'uSpot', 'uMix', 'uSpotK', 'kA', 'kB', 'uDrift', 'gA', 'gB', 'uCA'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const tex = (src) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([21, 21, 21, 255]));
    return t; };
  const flat = (() => { const t = tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([90, 90, 90, 255])); return t; })();

  // Vrstvy: 0 hero video, 1 kód (video), 2 recepce, 3 prezentace, 4 porada
  const L = layers.map((l, i) => {
    const v = vids[i], img = $('img', l);
    const o = { el: v || null, t: tex(), d: flat, k: 0, g: i === 1 ? 6 : 1, size: [16, 9], ready: false, video: !!v };
    if (img) {
      const im = new Image(); im.decoding = 'async'; im.src = img.getAttribute('src');
      im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); o.size = [im.naturalWidth, im.naturalHeight]; o.ready = true; };
      const dm = new Image(); dm.src = img.dataset.depth;
      dm.onload = () => { o.d = tex(dm); o.k = 1; };
    }
    if (v) v.addEventListener('loadeddata', () => { o.size = [v.videoWidth || 16, v.videoHeight || 9]; o.ready = true; });
    return o;
  });

  let A = 0, B = 0; const st = { mix: 0, spot: 0, sx: .7, sy: .5, tx: .7, ty: .5, mx: 0, my: 0, drift: 0, ca: 0, vel: 0 };
  let tween = null;
  playOnly([0]);
  const go = t => {
    if (t === B && t === A) return;
    tween?.kill();
    if (st.mix > .5) A = B; B = t; st.mix = 0; playOnly([A, B]);
    tween = gsap.to(st, { mix: 1, duration: 1.25, ease: 'power2.inOut', onComplete: () => { A = B; st.mix = 0; playOnly([A]); } });
  };

  const resize = () => { const dpr = Math.min(devicePixelRatio, 1.5); canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; gl.viewport(0, 0, canvas.width, canvas.height); };
  resize(); addEventListener('resize', resize);
  let lastMove = 0;
  addEventListener('pointermove', e => { st.tx = e.clientX / innerWidth; st.ty = 1 - e.clientY / innerHeight; lastMove = performance.now(); });
  pillarEls.forEach(el => ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: s => { if (pillarEls.indexOf(el) === sym.active) st.drift = s.progress - .5; } }));

  let visible = true;
  ScrollTrigger.create({ trigger: '.stage', start: 'top bottom', end: 'bottom top', onToggle: s => { visible = s.isActive; if (!visible) vids.forEach(v => v && v.pause()); else playOnly(st.mix > 0 ? [A, B] : [A]); } });

  let guard = 0;
  gsap.ticker.add(time => {
    if (!visible) return;
    const t = layerOf(); if (t !== B) go(t);
    // pojistka: video aktivní vrstvy musí vždy běžet (po návratu nahoru se jinak mohlo zastavit)
    if (!RM && ++guard % 20 === 0) (st.mix > 0 ? [A, B] : [B]).forEach(i => { const v = vids[i]; if (v && v.paused) v.play().catch(() => {}); });
    const px = st.sx, py = st.sy; st.sx += (st.tx - st.sx) * .08; st.sy += (st.ty - st.sy) * .08;
    st.vel += (Math.min(Math.hypot(st.sx - px, st.sy - py) * 60, 1) - st.vel) * .1;
    st.ca = .0025 + st.vel * .014 + Math.sin(st.mix * Math.PI) * .018 + Math.min(Math.abs(lenis.velocity || 0) * .0006, .012);
    st.mx += ((st.tx - .5) - st.mx) * .05; st.my += ((st.ty - .5) - st.my) * .05;
    const idle = performance.now() - lastMove > 2400;
    st.spot += ((FINE && !idle ? 1 : 0) - st.spot) * (idle ? .02 : .06);
    [A, B].forEach(i => { const o = L[i]; if (o.video && o.el.readyState >= 2) { gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.el); } });
    const a = L[A], b = L[B];
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform1i(U.tA, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.uniform1i(U.tB, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, a.d); gl.uniform1i(U.dA, 2);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, b.d); gl.uniform1i(U.dB, 3);
    gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform2f(U.aA, a.size[0], a.size[1]); gl.uniform2f(U.aB, b.size[0], b.size[1]);
    gl.uniform2f(U.uMouse, st.mx + Math.sin(time * .25) * .12, st.my + Math.cos(time * .2) * .08);
    gl.uniform2f(U.uSpot, st.sx, st.sy); gl.uniform1f(U.uMix, st.mix); gl.uniform1f(U.uSpotK, st.spot);
    gl.uniform1f(U.kA, a.k); gl.uniform1f(U.kB, b.k); gl.uniform1f(U.gA, a.g); gl.uniform1f(U.gB, b.g); gl.uniform1f(U.uCA, st.ca); gl.uniform1f(U.uDrift, st.drift);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  });
}

/* ---------- Hover tlačítek: písmena se protočí nahoru (styl Lando) ---------- */
$$('.btn > span, .pillar .link-arrow, .nav__burger-t').forEach(el => {
  const txt = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
  if (!txt) return;
  const label = txt.textContent.trim();
  const roll = document.createElement('span'); roll.className = 'roll'; roll.setAttribute('aria-hidden', 'true');
  [...label].forEach((c, i) => { const ch = document.createElement('span'); ch.className = 'roll__c'; ch.style.setProperty('--i', i); ch.textContent = c === ' ' ? ' ' : c; roll.appendChild(ch); });
  const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = label;
  txt.replaceWith(sr, roll);
});

ScrollTrigger.create({ trigger: '.refs__cta', start: 'top 85%', end: 'bottom top', toggleClass: { targets: document.documentElement, className: 'cta-near' } });
const setBurgerW = () => { const c = $('.nav__cta'), b = $('.nav__burger'); if (c && b) c.style.setProperty('--burger-w', Math.round(b.offsetLeft + b.offsetWidth - c.offsetLeft - c.offsetWidth) + 'px'); };
setBurgerW(); addEventListener('resize', setBurgerW); document.fonts && document.fonts.ready.then(setBurgerW);
/* ---------- Výzva ke konzultaci: po úvodu stále po ruce, u kontaktu zmizí ---------- */
ScrollTrigger.create({ trigger: '.hero', start: 'bottom 60%', endTrigger: '.contact', end: 'top 70%', toggleClass: { targets: document.documentElement, className: 'cta-on' } });
ScrollTrigger.create({ trigger: '.contact', start: 'top 70%', end: 'max', toggleClass: { targets: document.documentElement, className: 'at-contact' } });

/* ---------- Magnetická tlačítka ---------- */
if (FINE && !RM) $$('.magnet').forEach(el => {
  const xT = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3' }), yT = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3' });
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); xT((e.clientX - r.left - r.width / 2) * .3); yT((e.clientY - r.top - r.height / 2) * .4); });
  el.addEventListener('pointerleave', () => { xT(0); yT(0); });
});


/* ---------- BRAVE: ticker modulů a parallax ---------- */
if (!RM) {
  $$('[data-speed]').forEach(el => gsap.to(el, { yPercent: () => parseFloat(el.dataset.speed) * -100, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.ph img').forEach(img => gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
}

/* ---------- Scroll sekvence: snímek po snímku podle scrollu ---------- */
initSequence();
function initSequence() {
  const sec = $('.seq'), cv = $('.seq__canvas'), ctx = cv.getContext('2d'), caps = $$('.seq__caps li'), bar = $('.seq__bar span');
  const I = window.SEQ_IMAGES, imgs = {};
  const load = src => new Promise(r => { const i = new Image(); i.decoding = 'async'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  let ready = false, target = 0, cur = 0, W = 0, H = 0, dpr = 1, last = -1;
  const mob = () => innerWidth <= 900;
  const resize = () => { dpr = Math.min(devicePixelRatio, mob() ? 1.5 : 2); const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; last = -1; };
  // Obrázky se načtou až když se sekce blíží, nic neblokuje scroll
  ScrollTrigger.create({ trigger: sec, start: 'top 250%', once: true, onEnter: async () => {
    const [web, shop, app, mkt, ...wall] = await Promise.all([I.web, I.shop, I.app, I.mkt, ...I.wall].map(load));
    Object.assign(imgs, { web, shop, app, mkt, wall: wall.filter(Boolean) }); ready = true; resize();
  } });
  addEventListener('resize', resize);
  const st = ScrollTrigger.create({ trigger: sec, start: () => mob() ? 'top 80%' : 'top top', end: () => mob() ? 'bottom 20%' : 'bottom bottom', onUpdate: s => { target = s.progress; } });
  if (RM) target = cur = 1;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
  const cover = (img, x, y, w, h, scrollT = 0) => { // vykreslí horní šířku obrázku a posune ho svisle
    const s = w / img.width, ih = img.height * s, oy = (ih - h) * scrollT;
    ctx.drawImage(img, 0, oy / s, img.width, Math.min(img.height, h / s), x, y, w, Math.min(h, ih));
  };
  const caR = false ? document.getElementById('ca-r') : null, caB = document.getElementById('ca-b');
  const COLS = ['#FCBC0B', '#E20A17', '#478FFE', '#2FAA52'];
  // Výřez obrazovky ve tvaru symbolu IMPnet: obrys čtyř lístků + vyplněný střed
  const LOGO = new Path2D(); ['y', 'r', 'g', 'b'].forEach(k => P[k] && LOGO.addPath(new Path2D(P[k]))); LOGO.rect(36, 36, 104, 104);
  const logoPath = (x, y, w, h) => { const p = new Path2D(); p.addPath(LOGO, new DOMMatrix().translate(x, y).scale(w / 176, h / 175.4)); return p; };

  function browser(x, y, w, h, img, scrollT, reveal, drawFrame = 1) {
    ctx.save();
    ctx.globalAlpha = drawFrame;
    rr(x, y, w, h, 14); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.shadowColor = 'transparent';
    const bh = Math.max(26, h * .06);
    ctx.fillStyle = '#eef0f2'; ctx.fillRect(x, y + bh - 1, w, 1);
    COLS.slice(0, 3).forEach((c, i) => { ctx.beginPath(); ctx.arc(x + 18 + i * 16, y + bh / 2, 5, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    ctx.save(); rr(x, y + bh, w, h - bh, [0, 0, 14, 14]); ctx.clip();
    // drátěný model
    ctx.fillStyle = '#e7e9ec';
    const pad = w * .06, cy = y + bh + pad;
    ctx.fillRect(x + pad, cy, w * .3, h * .03);
    ctx.fillRect(x + pad, cy + h * .08, w * .55, h * .08);
    ctx.fillRect(x + pad, cy + h * .2, w * .4, h * .025);
    ctx.fillRect(x + pad, cy + h * .3, w - pad * 2, h * .3);
    [0, 1, 2].forEach(i => ctx.fillRect(x + pad + i * ((w - pad * 2) / 3 + 4), cy + h * .64, (w - pad * 2) / 3 - 8, h * .14));
    if (img && reveal > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x, y + bh, w, (h - bh) * reveal); ctx.clip(); cover(img, x, y + bh, w, h - bh, scrollT); ctx.restore(); }
    ctx.restore(); ctx.restore();
  }

  function draw(p) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!ready) return;
    const m = mob();
    const areaX = m ? W * .06 : W * .4, areaW = m ? W * .88 : W * .55, cx = areaX + areaW / 2, cyy = H * (m ? .5 : .54);
    const bw = Math.min(areaW, H * 1.15 * (m ? 1.4 : 1)), bh = bw * .64;
    const bx = cx - bw / 2, by = cyy - bh / 2;
    // fáze: 0–.2 web, .2–.4 e-shop, .4–.6 aplikace, .6–.8 marketing, .8–1 zeď projektů
    const pWeb = seg(p, 0, .2), pShop = seg(p, .2, .4), pApp = seg(p, .4, .6), pMkt = seg(p, .6, .8), pWall = seg(p, .8, 1);
    // stín okna
    const winAlpha = 1 - ease(seg(p, .42, .52));
    if (winAlpha > 0) {
      const appear = ease(seg(p, 0, .06));
      const sc = .9 + .1 * appear;
      ctx.save(); ctx.globalAlpha = appear * winAlpha; ctx.translate(cx, cyy); ctx.scale(sc, sc); ctx.translate(-cx, -cyy);
      // přechod web -> e-shop posunem obsahu do strany
      const slide = ease(seg(p, .2, .27));
      ctx.save(); rr(bx, by, bw, bh, 14); ctx.clip();
      if (slide < 1) { ctx.save(); ctx.translate(-bw * slide, 0); browser(bx, by, bw, bh, imgs.web, ease(seg(p, .08, .2)) * .6, ease(seg(p, .015, .08))); ctx.restore(); }
      if (slide > 0) { ctx.save(); ctx.translate(bw * (1 - slide), 0); browser(bx, by, bw, bh, imgs.shop, ease(seg(p, .27, .4)) * .8, 1); ctx.restore(); }
      ctx.restore(); ctx.restore();
    }
    // aplikace
    const appIn = ease(seg(p, .44, .54)), appOut = ease(seg(p, .6, .66));
    if (imgs.app && appIn > 0 && appOut < 1) {
      const iw = Math.min(areaW * .95, H * .95 * imgs.app.width / imgs.app.height), ih = iw * imgs.app.height / imgs.app.width;
      ctx.save(); ctx.globalAlpha = appIn * (1 - appOut);
      ctx.translate(cx, cyy + (1 - appIn) * 60 - appOut * 40); const s = .85 + .15 * appIn; ctx.scale(s, s);
      ctx.drawImage(imgs.app, -iw / 2, -ih / 2, iw, ih); ctx.restore();
    }
    // marketing
    const mIn = ease(seg(p, .62, .7)), mOut = ease(seg(p, .8, .86));
    if (imgs.mkt && mIn > 0 && mOut < 1) {
      const iw = Math.min(areaW * .95, H * .9 * imgs.mkt.width / imgs.mkt.height), ih = iw * imgs.mkt.height / imgs.mkt.width;
      ctx.save(); ctx.globalAlpha = mIn * (1 - mOut);
      ctx.translate(cx + (1 - mIn) * 80, cyy); const s = 1 - mOut * .3; ctx.scale(s, s);
      rr(-iw / 2, -ih / 2, iw, ih, 14); ctx.clip(); ctx.drawImage(imgs.mkt, -iw / 2, -ih / 2, iw, ih); ctx.restore();
      // štítky kanálů
      ['SEO', 'PPC', 'Sociální sítě', 'Newslettery'].forEach((t, i) => {
        const a = ease(seg(p, .66 + i * .025, .72 + i * .025)) * (1 - mOut);
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${m ? 13 : 16}px ${getComputedStyle(document.body).fontFamily}`;
        const tw = ctx.measureText(t).width + 28, px = cx + (i % 2 ? iw * .38 : -iw * .52), py = cyy - ih * .35 + i * ih * .22 + (1 - a) * 20;
        rr(px, py, tw, m ? 30 : 38, 99); ctx.fillStyle = COLS[i]; ctx.fill();
        ctx.fillStyle = i === 0 ? '#151515' : '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(t, px + 14, py + (m ? 15 : 19)); ctx.restore();
      });
    }
    // zeď referencí
    if (pWall > 0 && imgs.wall.length) {
      const e = ease(pWall), cols = m ? 3 : 5, gap = m ? 8 : 16, tw = (m ? W * .9 : W * .62) / cols, th = tw * .7;
      ctx.save(); ctx.translate(m ? W / 2 : W * .66, H / 2); ctx.rotate(-.12 * e); ctx.globalAlpha = e;
      const total = cols * 4;
      for (let i = 0; i < total; i++) {
        const img = imgs.wall[i % imgs.wall.length], c = i % cols, r = Math.floor(i / cols);
        const gx = (c - (cols - 1) / 2) * (tw + gap), gy = (r - 1.5) * (th + gap) - (pWall * th * .8) * (c % 2 ? 1 : -.4);
        const d = clamp(e * 1.6 - (i / total) * .6), fx = gx * (1 + (1 - d) * 1.4), fy = gy * (1 + (1 - d) * 1.4);
        ctx.save(); ctx.globalAlpha = d; rr(fx - tw / 2, fy - th / 2, tw, th, 8); ctx.clip(); cover(img, fx - tw / 2, fy - th / 2, tw, th, (i * .13) % .6); ctx.restore();
      }
      ctx.restore();
    }
  }

  gsap.ticker.add(() => {
    if (!ready) return;
    cur += (target - cur) * (RM ? 1 : .12);
    if (Math.abs(cur - last) < .0004) return;
    const v = Math.abs(target - cur); last = cur; draw(cur);
    if (caR) { const phase = [.2, .4, .6, .8].reduce((m, t) => Math.max(m, 1 - Math.min(1, Math.abs(cur - t) / .03)), 0);
      const d = Math.min(9, 1.2 + v * 400 + phase * 5).toFixed(2); caR.setAttribute('dx', d); caB.setAttribute('dx', -d); caR.setAttribute('dy', (d * .25).toFixed(2)); caB.setAttribute('dy', (-d * .25).toFixed(2)); }
    const idx = [.215, .43, .63, .83].filter(v => cur >= v).length;
    caps.forEach((c, i) => c.classList.toggle('is-on', i === idx));
    if (bar) bar.style.transform = `scaleX(${cur})`;
  });
}

/* ---------- Reference: horizontální posun připnuté sekce ---------- */
ScrollTrigger.matchMedia({
  '(min-width: 901px) and (prefers-reduced-motion: no-preference)': () => {
    const track = $('.refs__track');
    const dist = () => track.scrollWidth - innerWidth;
    const tw = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.refs', start: 'top top', end: () => '+=' + dist(), pin: '.refs__pin', refreshPriority: 1, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
    // okna se při posunu jemně "nadechnou"
    $$('.ref__win', track).forEach(w => gsap.fromTo(w, { rotate: 2.5, scale: .94 }, { rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: w, containerAnimation: tw, start: 'left right', end: 'center center', scrub: true } }));
    return () => {};
  }
});

/* ---------- Proces: symbol se skládá krok po kroku ---------- */
$$('.step').forEach(st => ScrollTrigger.create({ trigger: st, start: 'top 60%', end: 'bottom 40%',
  onToggle: s => { st.classList.toggle('is-on', s.isActive || s.progress === 1); },
  onUpdate: s => { const k = st.dataset.k; $(`.ps--${k}`).classList.toggle('is-on', s.progress > 0); } }));
$$('.step').forEach(st => ScrollTrigger.create({ trigger: st, start: 'top 80%', onToggle: s => { $(`.ps--${st.dataset.k}`).classList.toggle('is-on', s.isActive || s.progress > 0); } }));
if (RM) { $$('.step').forEach(s => s.classList.add('is-on')); $$('.ps').forEach(s => s.classList.add('is-on')); }

/* ---------- Čísla ---------- */
$$('.count').forEach(el => {
  const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0, suf = el.dataset.suf || '';
  const yr = !!el.dataset.year;
  const fmt = v => (dec ? v.toFixed(dec).replace('.', ',') : yr ? String(Math.round(v)) : Math.round(v).toLocaleString('cs-CZ').replace(/\s/g, '\u00a0')) + suf;
  if (RM) { el.textContent = fmt(to); return; }
  const o = { v: to > 2000 && to < 2100 ? 1990 : 0 }; el.textContent = fmt(o.v);
  gsap.to(o, { v: to, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' }, onUpdate: () => { el.textContent = fmt(o.v); } });
});

/* ---------- Tým: pás fotek se posouvá se scrollem ---------- */
ScrollTrigger.matchMedia({ '(min-width: 901px) and (prefers-reduced-motion: no-preference)': () => {
  const l = $('.team__list');
  gsap.fromTo(l, { x: 0 }, { x: () => -(l.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: '.team', start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } });
} });

/* ---------- Recenze: slova se rozsvěcují podle scrollu ---------- */
if (!RM) $$('.review').forEach(r => gsap.to($$('.w>span', r), { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: r, start: 'top 80%', end: 'bottom 55%', scrub: true } }));
else gsap.set('.w>span', { opacity: 1 });

/* ---------- Blog a loga: jemný nástup jen u obrázků ---------- */
if (!RM) $$('.post__img').forEach(el => gsap.from(el, { clipPath: 'inset(100% 0 0 0)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

addEventListener('load', () => ScrollTrigger.refresh());
}
}

/* ---------- Přepínač písma (varianty návrhu) ---------- */
{
  const root = document.documentElement, btns = [...document.querySelectorAll(".fontsw button[data-font]")];
  const mark = () => btns.forEach(b => b.setAttribute('aria-pressed', String((root.dataset.font || '') === b.dataset.font)));
  mark();
  const sw = document.querySelector('.fontsw'), tg = sw.querySelector('.fontsw__t');
  tg.addEventListener('click', () => { const o = sw.dataset.open !== '1'; sw.dataset.open = o ? '1' : '0'; tg.setAttribute('aria-expanded', o); });
  btns.forEach(b => b.addEventListener('click', () => {
    if (b.dataset.font) root.dataset.font = b.dataset.font; else delete root.dataset.font;
    try { localStorage.setItem('impnet-font', b.dataset.font); } catch (e) {}
    const u = new URL(location.href); if (b.dataset.font) u.searchParams.set('font', b.dataset.font); else u.searchParams.delete('font'); history.replaceState(null, '', u);
    mark(); document.fonts.ready.then(() => { window.ScrollTrigger && ScrollTrigger.refresh(); dispatchEvent(new Event('resize')); });
  }));
}

const RM2 = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- Tým přes celou šířku: parallax + aberace podle rychlosti scrollu a myši ---------- */
{
  const crew = document.querySelector('.crew');
  if (crew && !RM2 && window.gsap && window.ScrollTrigger) {
    const fig = crew.querySelector('.crew__fig'), word = crew.querySelector('.crew__word span');
    gsap.fromTo(fig, { yPercent: 14, scale: 1.08 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: crew, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.fromTo(word, { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: crew, start: 'top bottom', end: 'bottom top', scrub: true } });
    let on = false, mx = 0, cur = 0, cy = 0;
    ScrollTrigger.create({ trigger: crew, start: 'top bottom', end: 'bottom top', onToggle: s => { on = s.isActive; } });
    crew.addEventListener('pointermove', e => { const r = crew.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; });
    crew.addEventListener('pointerleave', () => { mx = 0; });
    gsap.ticker.add(() => {
      if (!on) return;
      const v = Math.min(Math.abs((window.lenis && lenis.velocity) || 0), 60);
      const tx = 2.5 + v * .45 + Math.abs(mx) * 10, ty = v * .12;
      cur += ((mx < 0 ? -tx : tx) - cur) * .12; cy += (ty - cy) * .12;
      fig.style.setProperty('--dx', cur.toFixed(2) + 'px'); fig.style.setProperty('--dy', cy.toFixed(2) + 'px');
    });
  }
}

/* ---------- Blog: náhled článku u kurzoru ---------- */
{
  const peek = document.querySelector('.blist__peek'), list = document.querySelector('.blist');
  if (peek && list && matchMedia('(hover:hover) and (min-width:901px)').matches) {
    let x = 0, y = 0, cx = 0, cy = 0, on = false, raf = 0;
    const tick = () => {
      const dx = x - cx; cx += dx * .16; cy += (y - cy) * .16;
      const rot = RM2 ? 0 : Math.max(-12, Math.min(12, dx * .06));
      peek.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%) rotate(${rot}deg) scale(${on ? 1 : .6})`;
      if (on || Math.abs(dx) > .5) raf = requestAnimationFrame(tick); else raf = 0;
    };
    list.querySelectorAll('.blist__link').forEach(a => {
      const src = a.querySelector('img').getAttribute('src');
      a.addEventListener('pointerenter', e => { peek.style.backgroundImage = `url("${src}")`; if (!on) { cx = e.clientX; cy = e.clientY; } on = true; peek.classList.add('is-on'); if (!raf) raf = requestAnimationFrame(tick); });
    });
    list.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
    list.addEventListener('pointerleave', () => { on = false; peek.classList.remove('is-on'); if (!raf) raf = requestAnimationFrame(tick); });
  }
}
