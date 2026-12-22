// 3D analyst-robot companion. Needs three.min.js (r128) loaded first.
(() => {
  if (!window.THREE) return;
  const T = THREE, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true }); } catch (e) { return; }
  const el = renderer.domElement;
  el.id = 'bot3d'; el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  const css = document.createElement('style');
  css.textContent = `#bot3d{position:fixed;right:4vw;bottom:12vh;width:min(40vw,460px);height:min(40vw,460px);z-index:5;pointer-events:none;transition:all .8s cubic-bezier(.2,.8,.2,1)}
  #bot3d.mini{right:8px;bottom:8px;width:150px;height:150px}
  @media(max-width:900px){#bot3d,#bot3d.mini{right:4px;bottom:4px;width:110px;height:110px}}`;
  document.head.appendChild(css);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .1, 50);
  cam.position.set(0, .2, 9);
  scene.add(new T.HemisphereLight(0xffffff, 0x223044, .9));
  const sun = new T.DirectionalLight(0xffffff, .8); sun.position.set(3, 4, 5); scene.add(sun);

  const shell = new T.MeshStandardMaterial({ color: 0xdfe6f0, roughness: .35, metalness: .3 });
  const dark = new T.MeshStandardMaterial({ color: 0x121a27, roughness: .25, metalness: .6 });
  const glow = new T.MeshBasicMaterial({ color: 0x33db30 });
  const wire = new T.MeshBasicMaterial({ color: 0x33db30, wireframe: true, transparent: true, opacity: .35 });
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m;
  };
  const ball = r => new T.SphereGeometry(r, 32, 24);
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);

  const bot = new T.Group(); scene.add(bot);
  const head = new T.Group(); head.position.y = .85; bot.add(head);
  add(head, ball(.85), shell).scale.set(1.15, .95, 1);
  add(head, ball(.7), dark, 0, 0, .27).scale.set(1.15, .75, 1);
  const eyes = [-.27, .27].map(x => add(head, ball(.11), glow, x, .02, .99));
  add(head, new T.CylinderGeometry(.03, .03, .35), shell, 0, .95);
  add(head, ball(.09), glow, 0, 1.17);
  add(bot, new T.CylinderGeometry(.55, .38, 1, 32), shell, 0, -.55);
  add(bot, new T.TorusGeometry(.17, .035, 12, 32), glow, 0, -.45, .52);
  const arms = [-1, 1].map(s => {
    const a = new T.Group(); a.position.set(s * .72, -.2, 0); bot.add(a);
    add(a, ball(.16), dark);
    add(a, new T.CylinderGeometry(.09, .09, .6), shell, 0, -.38);
    add(a, ball(.17), shell, 0, -.75);
    return a;
  });
  const ring = add(bot, new T.TorusGeometry(.85, .025, 8, 64), glow, 0, -1.35);
  ring.rotation.x = Math.PI / 2;

  // One prop per section
  const prop = () => { const g = new T.Group(); g.scale.setScalar(0); scene.add(g); return g; };
  const shield = prop(); add(shield, new T.IcosahedronGeometry(.6, 1), wire); add(shield, new T.OctahedronGeometry(.25), glow);
  shield.position.set(-1.55, .5, .3);
  const laptop = prop(); add(laptop, box(1.1, .07, .7), shell);
  const lid = add(laptop, box(1.1, .7, .05), dark, 0, .34, .38); lid.rotation.x = .2;
  add(lid, box(.2, .2, .02), glow, 0, 0, .04);
  laptop.position.set(0, -.85, 1.05);
  const mail = prop(); add(mail, box(1, .65, .08), shell);
  [-1, 1].forEach(s => { add(mail, box(.6, .04, .02), dark, s * .24, .1, .06).rotation.z = s * .55; });
  add(mail, ball(.08), glow, 0, -.04, .07);
  mail.position.set(0, -.65, 1.1);

  const paint = () => {
    const c = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    if (c) { glow.color.set(c); wire.color.set(c); }
  };
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  paint();

  let mx = 0, my = 0, section = 'header', waveUntil = 2500;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const onScroll = () => {
    let now = 'header';
    ['about', 'portfolio', 'contact'].forEach(id => {
      const s = document.getElementById(id);
      if (s && s.getBoundingClientRect().top < innerHeight * .5) now = id;
    });
    if (innerHeight + scrollY > document.body.scrollHeight - 80) now = 'contact';
    if (now !== section) { section = now; waveUntil = performance.now() + 1800; }
    el.classList.toggle('mini', now !== 'header');
    if (calm) requestAnimationFrame(draw);
  };

  let w = 0;
  function draw(ms = 0) {
    if (el.clientWidth !== w) { w = el.clientWidth; renderer.setSize(w, w, false); }
    const t = calm ? 0 : ms / 1000, k = calm ? 1 : .09;
    const ease = (o, key, to) => { o[key] += (to - o[key]) * k; };
    bot.position.y = Math.sin(t * 1.6) * .08;
    ease(head.rotation, 'y', mx * .9); ease(head.rotation, 'x', section === 'portfolio' ? .3 : my * .5);
    const blink = !calm && t % 4 < .12 ? .15 : 1;
    eyes.forEach(e => { e.scale.y = blink; });
    const typing = section === 'portfolio', holding = section === 'contact';
    const waving = !calm && ms < waveUntil && !typing && !holding;
    arms.forEach((a, i) => {
      const s = i ? 1 : -1;
      ease(a.rotation, 'x', typing || holding ? -1.15 + (typing ? Math.sin(t * 14 + i * 3) * .08 : 0) : 0);
      ease(a.rotation, 'z', waving && i ? 2.5 + Math.sin(t * 9) * .3 : typing || holding ? -s * .25 : s * .2);
    });
    [[shield, 'about'], [laptop, 'portfolio'], [mail, 'contact']].forEach(([g, id]) => {
      g.scale.setScalar(g.scale.x + ((section === id ? 1 : 0) - g.scale.x) * k);
      g.visible = g.scale.x > .01;
    });
    shield.rotation.y = t * .8; ring.scale.setScalar(1 + Math.sin(t * 3) * .05);
    renderer.render(scene, cam);
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  if (calm) requestAnimationFrame(draw);
  else (function loop(ms) { draw(ms); requestAnimationFrame(loop); })(0);
})();