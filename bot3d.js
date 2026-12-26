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
  #bot-chat-toggle{position:fixed;right:18px;bottom:174px;z-index:7;padding:9px 15px;border:1px solid var(--line,rgba(190,205,230,.15));border-radius:999px;background:var(--surface2,#182233);color:var(--text,#e9eef6);font:600 .82rem 'Space Grotesk',system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 28px rgba(0,0,0,.24);transition:transform .2s,border-color .2s}
  #bot-chat-toggle::before,#bot-chat-toggle::after{content:"";position:absolute;border:1px solid var(--line,rgba(190,205,230,.15));border-radius:50%;background:var(--surface2,#182233);pointer-events:none}
  #bot-chat-toggle::before{right:5px;bottom:-7px;width:9px;height:9px}
  #bot-chat-toggle::after{right:-5px;bottom:-15px;width:5px;height:5px}
  #bot-chat-toggle:hover{transform:translateY(-2px);border-color:var(--accent,#33db30)}
  #bot-chat-toggle[hidden],#bot-chat[hidden]{display:none}
  #bot-chat{position:fixed;right:18px;bottom:174px;z-index:7;display:flex;flex-direction:column;width:min(320px,calc(100vw - 28px));max-height:min(280px,calc(100vh - 190px));overflow:hidden;padding:0;border:1px solid var(--line,rgba(190,205,230,.15));border-radius:18px;background:var(--surface,#121a27);color:var(--text,#e9eef6);font:400 .86rem/1.45 'Space Grotesk',system-ui,sans-serif;box-shadow:0 18px 55px rgba(0,0,0,.35);animation:bot-chat-in .25s ease-out}
  @keyframes bot-chat-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
  .bot-chat-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 12px;border-bottom:1px solid var(--line,rgba(190,205,230,.15))}
  .bot-chat-title{font-weight:700}.bot-chat-subtitle{display:block;font-size:.72rem;color:var(--muted,#97a3b6)}
  .bot-chat-close{width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:1.25rem;cursor:pointer}
  .bot-chat-close:hover{background:var(--surface2,#182233)}
  .bot-chat-log{display:flex;flex:1;flex-direction:column;gap:7px;min-height:52px;max-height:82px;overflow:auto;padding:8px 10px}
  .bot-chat-message{max-width:96%;padding:7px 10px;border:1px solid var(--line,rgba(190,205,230,.12));border-radius:12px;background:var(--surface2,#182233);white-space:pre-wrap;overflow-wrap:anywhere;font-size:.8rem}
  .bot-chat-message.user{align-self:flex-end;border-color:var(--accent,#33db30);background:rgba(51,219,48,.12)}
  .bot-chat-suggestions{padding:0 12px 11px}
  .bot-chat-question-title{margin-bottom:5px;color:var(--muted,#97a3b6);font-size:.7rem;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
  .bot-chat-question-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;max-height:90px;overflow:auto}
  .bot-chat-question-list button{padding:6px 8px;border:1px solid var(--line,rgba(190,205,230,.15));border-radius:9px;background:transparent;color:var(--text,#e9eef6);font:500 .7rem/1.25 'Space Grotesk',system-ui,sans-serif;text-align:left;cursor:pointer}
  .bot-chat-question-list button:hover{border-color:var(--accent,#33db30);background:var(--surface2,#182233)}
  @media(max-width:900px){#bot3d,#bot3d.mini{right:4px;bottom:4px;width:110px;height:110px}#bot-chat-toggle{right:12px;bottom:130px}#bot-chat{right:12px;bottom:130px;max-height:min(250px,calc(100vh - 145px))}}
  @media(prefers-reduced-motion:reduce){#bot3d,#bot-chat-toggle,#bot-chat{transition:none;animation:none}}`;
  document.head.appendChild(css);

  const faqs = [
    {
      question: 'Who is Muhammad Zain?',
      answer: 'Muhammad Zain is a Computer Science master’s student at TU Dresden and a Software Engineering graduate. His experience is in cybersecurity, with a focus on healthcare security and AI/LLM security.',
    },
    {
      question: 'What is his current focus?',
      answer: 'He is pursuing an MSc in Computer Science at TU Dresden and focuses on healthcare security and AI/LLM security.',
    },
    {
      question: 'What is his education?',
      answer: 'He is studying for a Master’s in Computer Science at TU Dresden (since October 2026). He earned a Bachelor’s in Software Engineering from Bahria University (October 2021–July 2025), with a CGPA of 3.74/4.00.',
    },
    {
      question: 'What is his work experience?',
      answer: 'His listed roles are Cyber Security Analyst at Meezan Bank (October 2025–September 2026), Security Consultancy and Forensics Intern at Trillium Information Security Systems (June–October 2025), and .NET Intern at NexinIT (November–December 2023).',
    },
    {
      question: 'What technical skills does he have?',
      answer: 'His programming and data skills include Python, C, Bash, C#, Java, SQL, pandas, scikit-learn, TensorFlow, and OpenCV. His security toolkit includes Suricata IDS, Wireshark, Tcpdump, Qualys, and digital-forensics tools such as Hayabusa.',
    },
    {
      question: 'Which projects has he built?',
      answer: 'His portfolio includes ICADS (DDoS detection), a phishing-email detection system, Don’t Blink, a driver-drowsiness detector, an airport network design, parallel matrix operations, a vehicle trading system, Maze Rush, Space Battle, Color Mania, CUBRO, and Karachi Tour Guide.',
    },
    {
      question: 'Tell me about ICADS.',
      answer: 'ICADS combines a Random Forest anomaly-detection model with Suricata IDS to detect DDoS traffic. It processes live Suricata logs for a Streamlit dashboard and reports 99% accuracy in offline testing and 78–94% in live network environments.',
    },
    {
      question: 'Tell me about the phishing project.',
      answer: 'The phishing-email detector uses TF-IDF features and a Random Forest classifier, reports 95% accuracy, and is designed to scan incoming email over IMAP. It has a Streamlit interface for monitoring results.',
    },
    {
      question: 'What certifications does he have?',
      answer: 'The portfolio lists the TryHackMe AI Security Learning Path, IBM Application Security for Developers and DevOps Professionals, ISC2 Certified in Cybersecurity (CC), Google Cybersecurity Professional Certificate, MathWorks Medical Image Processing, and UNAP x Toyota Japanese 5S Methodology Training.',
    },
    {
      question: 'How can I contact him?',
      answer: 'Email: mzainjed@gmail.com. LinkedIn: linkedin.com/in/mzainxo. GitHub: github.com/mzainxo.',
    }
  ];
  const chatToggle = document.createElement('button');
  chatToggle.id = 'bot-chat-toggle';
  chatToggle.type = 'button';
  chatToggle.textContent = 'Ask the portfolio bot';
  chatToggle.setAttribute('aria-controls', 'bot-chat');
  chatToggle.setAttribute('aria-expanded', 'false');
  chatToggle.hidden = true;
  document.body.appendChild(chatToggle);

  const chat = document.createElement('section');
  chat.id = 'bot-chat';
  chat.setAttribute('aria-label', 'Portfolio Q&A');
  chat.hidden = true;
  chat.innerHTML = `<div class="bot-chat-head">
    <div><span class="bot-chat-title">Portfolio Q&amp;A</span><span class="bot-chat-subtitle">Answers are based on this portfolio</span></div>
    <button class="bot-chat-close" type="button" aria-label="Close chat">&times;</button>
  </div>
  <div class="bot-chat-log" role="log" aria-live="polite"></div>
  <div class="bot-chat-suggestions">
    <div class="bot-chat-question-title">Choose a question</div>
    <div class="bot-chat-question-list" role="group" aria-label="Preset questions"></div>
  </div>`;
  document.body.appendChild(chat);
  const chatLog = chat.querySelector('.bot-chat-log');
  const questionList = chat.querySelector('.bot-chat-question-list');
  let welcomed = false;

  faqs.forEach((faq, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = faq.question;
    button.dataset.faq = String(index);
    questionList.appendChild(button);
  });

  function addMessage(text, sender) {
    const message = document.createElement('div');
    message.className = 'bot-chat-message ' + sender;
    message.textContent = text;
    chatLog.appendChild(message);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function askQuestion(index) {
    const faq = faqs[index];
    if (!faq) return;
    addMessage(faq.question, 'user');
    addMessage(faq.answer, 'bot');
  }

  function setChatOpen(open, focusQuestion) {
    chat.hidden = !open;
    chatToggle.setAttribute('aria-expanded', String(open));
    if (open && !welcomed) {
      welcomed = true;
      addMessage('Hi! Choose a question below to learn more about my portfolio.', 'bot');
    }
    if (focusQuestion && open) questionList.querySelector('button').focus();
  }

  chatToggle.addEventListener('click', () => setChatOpen(chat.hidden, true));
  chat.querySelector('.bot-chat-close').addEventListener('click', () => {
    setChatOpen(false);
    chatToggle.focus();
  });
  questionList.addEventListener('click', event => {
    const button = event.target.closest('button[data-faq]');
    if (button) askQuestion(Number(button.dataset.faq));
  });

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .1, 50);
  cam.position.set(0, .2, 9);
  scene.add(new T.HemisphereLight(0xffffff, 0x223044, .9));
  const sun = new T.DirectionalLight(0xffffff, .8); sun.position.set(3, 4, 5); scene.add(sun);
  const fill = new T.PointLight(0x33db30, .55, 7); fill.position.set(-2, 1, 3); scene.add(fill);

  const shell = new T.MeshStandardMaterial({ color: 0xdfe6f0, roughness: .35, metalness: .3 });
  const dark = new T.MeshStandardMaterial({ color: 0x121a27, roughness: .25, metalness: .6 });
  const trim = new T.MeshStandardMaterial({ color: 0x8bd8f2, roughness: .3, metalness: .45 });
  const blush = new T.MeshBasicMaterial({ color: 0xff91a8 });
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
  const eyes = [-.29, .29].map(x => {
    add(head, new T.TorusGeometry(.145, .025, 8, 24), trim, x, .03, .98);
    const eye = add(head, ball(.095), glow, x, .03, 1);
    eye.scale.z = .55;
    return eye;
  });
  add(head, new T.TorusGeometry(.13, .018, 8, 24, Math.PI), trim, 0, -.25, .98).rotation.z = Math.PI;
  [-1, 1].forEach(s => {
    add(head, ball(.045), blush, s * .49, -.15, .92);
    const ear = new T.Group(); ear.position.set(s * .91, 0, .02); head.add(ear);
    add(ear, new T.CylinderGeometry(.16, .16, .2, 24), dark).rotation.z = Math.PI / 2;
    add(ear, ball(.13), shell, s * .07, 0, .02);
    add(ear, ball(.055), glow, s * .07, 0, .13);
  });
  add(head, box(.42, .035, .025), glow, 0, .43, .95);
  add(head, new T.CylinderGeometry(.045, .065, .28, 20), trim, 0, .98);
  add(head, ball(.11), glow, 0, 1.17);
  add(head, new T.TorusGeometry(.145, .018, 8, 24), trim, 0, 1.17, 0);
  add(bot, new T.CylinderGeometry(.6, .42, .96, 32), shell, 0, -.58);
  add(bot, new T.CylinderGeometry(.45, .4, .08, 32), dark, 0, -1.1);
  const chest = add(bot, ball(.32), dark, 0, -.52, .49);
  chest.scale.set(1.05, .68, .3);
  add(bot, box(.24, .04, .025), glow, 0, -.49, .59);
  add(bot, box(.14, .02, .025), trim, 0, -.56, .59);
  add(bot, box(.19, .025, .025), trim, 0, -.77, .57);
  [-1, 1].forEach(s => {
    add(bot, ball(.045), glow, s * .22, -.31, .54);
    add(bot, ball(.23), trim, s * .59, -.2, .02).scale.set(1.15, .8, 1);
    const leg = add(bot, new T.CylinderGeometry(.1, .12, .24, 20), dark, s * .22, -1.2);
    leg.rotation.z = -s * .08;
    add(bot, ball(.16), shell, s * .22, -1.33, .12).scale.set(1.25, .7, 1.5);
  });
  const arms = [-1, 1].map(s => {
    const a = new T.Group(); a.position.set(s * .78, -.22, 0); bot.add(a);
    add(a, ball(.16), dark);
    add(a, new T.CylinderGeometry(.1, .12, .42, 20), trim, 0, -.3);
    add(a, ball(.12), dark, 0, -.55);
    add(a, new T.CylinderGeometry(.09, .1, .35, 20), shell, 0, -.75);
    add(a, ball(.15), shell, 0, -.98);
    add(a, ball(.07), glow, 0, -.98, .12);
    return a;
  });
  const ring = add(bot, new T.TorusGeometry(.85, .025, 8, 64), glow, 0, -1.48);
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
    if (c) { glow.color.set(c); wire.color.set(c); fill.color.set(c); }
  };
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  paint();

  let mx = 0, my = 0, section = 'header', waveUntil = 2500;
  let welcomedOnMinimize = false;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const onScroll = () => {
    let now = 'header';
    ['about', 'portfolio', 'contact'].forEach(id => {
      const s = document.getElementById(id);
      if (s && s.getBoundingClientRect().top < innerHeight * .5) now = id;
    });
    if (innerHeight + scrollY > document.body.scrollHeight - 80) now = 'contact';
    if (now !== section) { section = now; waveUntil = performance.now() + 1800; }
    const mini = now !== 'header';
    el.classList.toggle('mini', mini);
    chatToggle.hidden = !mini;
    if (mini && !welcomedOnMinimize) {
      welcomedOnMinimize = true;
      setChatOpen(true);
    } else if (!mini) {
      setChatOpen(false);
    }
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