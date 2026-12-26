(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer:fine)').matches;
  const kv = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const root = document.documentElement;

  // Sound: synthesized with Web Audio, so there are no audio files. Off until the visitor opts in.
  let ac, on = kv.get('sound') === '1' && !calm;
  const unlock = () => {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); }
    if (ac.state === 'suspended') ac.resume();
  };
  addEventListener('pointerdown', unlock, { passive: true }); addEventListener('keydown', unlock);
  const tone = (f, d, type = 'sine', g = .04, slide = 0, delay = 0) => {
    if (!on || !ac || ac.state !== 'running') return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + d + .02);
  };
  const sfx = {
    tick: () => tone(2200, .03, 'square', .01),
    click: () => { tone(700, .07, 'square', .025, 500); tone(1400, .09, 'sine', .03, 0, .05); },
    swap: () => tone(300, .3, 'sawtooth', .02, 1300),
    boot: () => [330, 440, 660, 880].forEach((f, i) => tone(f, .14, 'square', .025, 0, i * .09)),
    on: () => [600, 900].forEach((f, i) => tone(f, .1, 'sine', .05, 0, i * .07)),
    key: () => tone(1100 + Math.random() * 500, .025, 'square', .008)
  };
  const sb = $('#sound-toggle');
  const paint = () => {
    if (!sb) return;
    sb.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>${on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;
    sb.setAttribute('aria-pressed', on); sb.setAttribute('aria-label', on ? 'Mute sound effects' : 'Turn on sound effects');
  };
  sb?.addEventListener('click', () => { unlock(); on = !on; kv.set('sound', on ? '1' : '0'); paint(); if (on) sfx.on(); });
  paint();

  // Boot screen, shown once per visit. It also asks for sound, which browsers only allow after a click.
  function boot() {
    return new Promise(done => {
      let seen = false; try { seen = sessionStorage.getItem('booted') === '1'; } catch (e) {}
      if (calm || seen) return done();
      const b = document.createElement('div');
      b.id = 'boot'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Welcome');
      b.innerHTML = '<div class="boot-box"><pre id="boot-log"></pre><div class="boot-bar"><i></i></div><div class="boot-btns" hidden><button class="pill" data-s="1" type="button">Enter with sound</button><button class="pill ghost" data-s="0" type="button">Enter silently</button></div></div>';
      document.body.appendChild(b);
      const log = $('#boot-log', b), btns = $('.boot-btns', b);
      const lines = ['> booting mzainxo.sys', '> loading modules: cybersecurity / ai-security / healthcare', '> threat model ........ OK', '> encryption .......... OK', '> all systems nominal_'];
      requestAnimationFrame(() => { $('.boot-bar i', b).style.width = '100%'; });
      (async () => {
        for (const l of lines) { for (const c of l + '\n') { log.textContent += c; await new Promise(r => setTimeout(r, 9)); } }
        btns.hidden = false; $('button', btns).focus();
      })();
      b.addEventListener('click', e => {
        const s = e.target.closest('[data-s]'); if (!s) return;
        unlock(); on = s.dataset.s === '1'; kv.set('sound', on ? '1' : '0'); paint(); if (on) sfx.boot();
        try { sessionStorage.setItem('booted', '1'); } catch (_) {}
        b.classList.add('out'); setTimeout(() => b.remove(), 700); done();
      });
    });
  }
  boot().then(() => window.__enter && window.__enter());

  // Network background
  let mx = -1e3, my = -1e3, col = '51,219,48', W, H, pts = [];
  const cv = document.createElement('canvas'); cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const g = cv.getContext('2d');
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    pts = Array.from({ length: Math.round(Math.min(70, W * H / 16000)) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 }));
    if (calm) draw();
  };
  const tint = () => { col = getComputedStyle(root).getPropertyValue('--accent-rgb').trim() || col; if (calm) draw(); };
  function draw() {
    g.clearRect(0, 0, W, H);
    for (const p of pts) {
      if (!calm) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
      const dx = p.x - mx, dy = p.y - my; if (dx * dx + dy * dy < 14400) { p.x += dx * .004; p.y += dy * .004; }
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]; g.fillStyle = `rgba(${col},.55)`; g.fillRect(a.x - 1, a.y - 1, 2, 2);
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
        if (d < 17000) { g.strokeStyle = `rgba(${col},${.18 * (1 - d / 17000)})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      }
    }
    if (!calm) requestAnimationFrame(draw);
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
  new MutationObserver(tint).observe(root, { attributeFilter: ['data-theme'] });
  tint(); size(); draw();

  // Cursor ring (mouse only)
  const ring = fine && !calm ? document.body.appendChild(Object.assign(document.createElement('div'), { id: 'cur' })) : null;
  let x = 0, y = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => {
    mx = tx = e.clientX; my = ty = e.clientY;
    if (ring) { ring.style.opacity = 1; ring.classList.toggle('hov', !!e.target.closest('a,button,.tab-links,.card,.cardskill,input,textarea')); }
  }, { passive: true });
  if (ring) (function l() { x += (tx - x) * .2; y += (ty - y) * .2; ring.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; requestAnimationFrame(l); })();

  // Card tilt (mouse only)
  if (fine && !calm) $$('.card,#cert .cardskill').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      el.style.transition = 'transform .1s'; el.style.transform = `perspective(900px) rotateX(${-py * 4}deg) rotateY(${px * 5}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transition = ''; el.style.transform = ''; });
  });

  // Section readout
  const hud = Object.assign(document.createElement('div'), { id: 'hud' }); hud.setAttribute('aria-hidden', 'true'); document.body.appendChild(hud);
  const secs = [['header', 'HOME'], ['about', 'ABOUT'], ['portfolio', 'PORTFOLIO'], ['contact', 'CONTACT']]; let cur = '';
  const upd = () => {
    const max = root.scrollHeight - innerHeight, p = max > 0 ? Math.round(scrollY / max * 100) : 0; let k = 0;
    secs.forEach(([id], i) => { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top < innerHeight * .5) k = i; });
    if (innerHeight + scrollY > root.scrollHeight - 80) k = 3;
    if (secs[k][0] !== cur) { if (cur) sfx.swap(); cur = secs[k][0]; }
    hud.textContent = `SEC 0${k + 1}/04 · ${secs[k][1]} · ${String(p).padStart(3, '0')}%`;
  };
  addEventListener('scroll', upd, { passive: true }); upd();

  // UI sounds
  let last = null;
  document.addEventListener('pointerover', e => {
    const t = e.target.closest('a,button,.tab-links,.card,.cardskill');
    if (t && t !== last) { last = t; if (e.pointerType === 'mouse') sfx.tick(); } else if (!t) last = null;
  });
  document.addEventListener('click', e => { if (e.target.closest('a,button,.tab-links,.tag-sk,.readmore')) sfx.click(); });
  document.addEventListener('input', e => { if (e.target.matches('input,textarea')) sfx.key(); });
})();
