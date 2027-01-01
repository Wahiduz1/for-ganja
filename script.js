(() => {
  // Edit captions or photo file names here
  const MEMORIES = [
    { src: 'assets/photo1.jpg', caption: 'Evidence of our legendary friendship.' },
    { src: 'assets/photo2.jpg', caption: 'Another episode of our unlimited entertainment.' },
    { src: 'assets/photo3.jpg', caption: 'Proof that ordinary days become special with the right people.' }
  ];
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = innerWidth < 700;
  const stages = $$('.stage'), dots = $$('#progress li');
  let current = 0, photo = 0, timers = [], busy = false;
  let W, H, stars = [], parts = [], gold = false;
  const later = (fn, ms) => timers.push(setTimeout(fn, calm ? Math.min(ms, 50) : ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  /* ---------- navigation ---------- */
  function mark() {
    dots.forEach((d, i) => {
      d.classList.toggle('done', i < current);
      i === current ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current');
    });
  }
  function go(n) {
    if (busy) return;
    busy = true; clearTimers();
    const old = stages[current];
    old.classList.add('leaving');
    setTimeout(() => {
      old.hidden = true; old.classList.remove('leaving', 'active');
      current = n; const s = stages[n];
      s.hidden = false; s.classList.add('active'); mark();
      document.body.classList.toggle('night', n === 4);
      scrollTo(0, 0);
      s.querySelector('h1,h2').focus({ preventScroll: true });
      busy = false;
      if (n === 2) showPhoto(0);
      if (n === 3) typeLetter();
      if (n === 4) bloom();
    }, calm ? 0 : 300);
  }
  $$('[data-next]').forEach(b => b.addEventListener('click', () => {
    if (busy) return;
    burst(b, 24); go(current + 1);
  }));

  /* ---------- question cards ---------- */
  const cards = $$('.card');
  function setCard(card, open) {
    card.classList.toggle('flipped', open);
    card.setAttribute('aria-expanded', open);
    card.querySelector('.front').setAttribute('aria-hidden', open);
    card.querySelector('.back').setAttribute('aria-hidden', !open);
  }
  cards.forEach(card => card.addEventListener('click', () => {
    const open = !card.classList.contains('flipped');
    setCard(card, open);
    $('#answer-live').textContent = open ? card.querySelector('.back').textContent : '';
    if (open) { card.dataset.seen = '1'; burst(card, 16); }
    if (cards.every(c => c.dataset.seen) && $('#unlocked').hidden) {
      $('#unlocked').hidden = false;
      later(() => $('#unlocked').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 700);
    }
  }));

  /* ---------- photos ---------- */
  const img = $('#photo'), fig = $('#polaroid');
  img.addEventListener('error', () => { img.alt = 'Photo not found: add ' + MEMORIES[photo].src; });
  function showPhoto(i) {
    photo = i;
    img.alt = 'Memory ' + (i + 1) + ' of Saniya and Wahiduz';
    img.src = MEMORIES[i].src;
    $('#caption').textContent = MEMORIES[i].caption;
    $('#count').textContent = `Memory ${i + 1} of ${MEMORIES.length}`;
    fig.className = ''; void fig.offsetWidth; fig.className = 'reveal' + (i % 3);
    const last = i === MEMORIES.length - 1;
    $('#next-memory').hidden = last;
    $('#memories-done').hidden = !last;
    if (!last) new Image().src = MEMORIES[i + 1].src;
  }
  let lastTap = 0;
  $('#next-memory').addEventListener('click', () => {
    if (Date.now() - lastTap < 500 || photo >= MEMORIES.length - 1) return; // no accidental skips
    lastTap = Date.now();
    showPhoto(photo + 1);
    if (photo === MEMORIES.length - 1) $('#memories-done button').focus({ preventScroll: true });
  });

  /* ---------- letter ---------- */
  function typeLetter() {
    const lines = $$('#letter p');
    lines.forEach(p => p.classList.remove('show'));
    const io = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach((e, i) => {
        later(() => e.target.classList.add('show'), i * 250);
        io.unobserve(e.target);
      });
    });
    lines.forEach(p => io.observe(p));
  }

  /* ---------- sunflower ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const make = (parent, tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return parent.appendChild(el);
  };
  const petals = $('#petals');
  [[18, 128, 'petalA', 0], [18, 104, 'petalB', 10]].forEach(([count, len, fill, offset], ring) => {
    for (let i = 0; i < count; i++) {
      const g = make(petals, 'g', { transform: `rotate(${i * 360 / count + offset})` });
      const p = make(g, 'path', { class: 'petal', fill: `url(#${fill})`, d: `M0-30C30-55 22-${len - 25} 0-${len}C-22-${len - 25}-30-55 0-30Z` });
      p.style.transitionDelay = (ring * 1.5 + i * .08) + 's';
    }
  });
  for (let i = 1; i < 90; i++) {
    const r = 4.4 * Math.sqrt(i), a = i * 2.39996;
    make($('#seeds'), 'circle', { cx: r * Math.cos(a), cy: r * Math.sin(a), r: 2.2, fill: i % 3 ? '#d89a3c' : '#f3d99b' });
  }
  const flower = $('#flower');
  function bloom() {
    flower.setAttribute('class', '');
    $('#finale').hidden = true;
    gold = false; parts = [];
    later(() => flower.classList.add('grow'), 900);
    later(() => flower.classList.add('leaves'), 3300);
    later(() => flower.classList.add('budding'), 4600);
    later(() => flower.classList.add('opening'), 6000);
    later(() => { flower.classList.add('bloomed'); gold = true; }, 9600);
    later(() => { $('#finale').hidden = false; }, 10800);
    later(() => confetti(), 12000);
  }
  $('#replay').addEventListener('click', () => {
    clearTimers(); gold = false; parts = [];
    cards.forEach(c => { setCard(c, false); delete c.dataset.seen; });
    $('#unlocked').hidden = true;
    go(0);
  });

  /* ---------- stars, sparkles, confetti ---------- */
  const sky = $('#sky'), fx = $('#fx'), sc = sky.getContext('2d'), fc = fx.getContext('2d');
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    const widthChanged = W !== innerWidth;
    W = innerWidth; H = innerHeight;
    [sky, fx].forEach(c => { c.width = W * d; c.height = H * d; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); });
    if (widthChanged) stars = Array.from({ length: small ? 70 : 140 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + .3, p: Math.random() * 6.3 }));
    if (calm) drawStars(0);
  }
  function drawStars(t) {
    sc.clearRect(0, 0, W, H); sc.fillStyle = '#fff';
    for (const s of stars) {
      sc.globalAlpha = .35 + .6 * Math.abs(Math.sin(t / 900 + s.p));
      sc.beginPath(); sc.arc(s.x * W, s.y * H, s.r, 0, 6.3); sc.fill();
    }
  }
  const COLORS = ['#f3d99b', '#f7a8c9', '#c9b6ff', '#fff', '#ffd83d'];
  function add(x, y, vx, vy, g, life, size, color, square) {
    if (parts.length < (small ? 260 : 450)) parts.push({ x, y, vx, vy, g, life, size, color, square, a: Math.random() * 6 });
  }
  function burst(el, n) {
    if (calm) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) add(r.x + r.width / 2, r.y + r.height / 2, (Math.random() - .5) * 7, (Math.random() - .7) * 6, .12, 50, 2.5, COLORS[i % 5]);
  }
  function confetti() {
    if (calm) return;
    for (let i = 0; i < (small ? 160 : 300); i++) add(Math.random() * W, -Math.random() * H * .6, (Math.random() - .5) * 2, Math.random() * 2 + 2, .015, 260, 7, COLORS[i % 5], true);
  }
  function frame(t) {
    drawStars(t);
    fc.clearRect(0, 0, W, H);
    if (gold && Math.random() < .35) {
      const r = flower.getBoundingClientRect();
      add(r.x + r.width / 2 + (Math.random() - .5) * r.height * .7, r.y + r.height * (.05 + Math.random() * .55), (Math.random() - .5) * .4, -.5, 0, 90, 2.2, '#ffe08a');
    }
    parts = parts.filter(p => p.life-- > 0 && p.y < H + 20);
    for (const p of parts) {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.a += .12;
      fc.globalAlpha = Math.min(1, p.life / 40); fc.fillStyle = p.color;
      if (p.square) fc.fillRect(p.x, p.y, p.size * Math.abs(Math.cos(p.a)) + 1, p.size);
      else { fc.beginPath(); fc.arc(p.x, p.y, p.size, 0, 6.3); fc.fill(); }
    }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', resize); resize();
  if (!calm) {
    requestAnimationFrame(frame);
    const E = ['💬', '✨', '🤫', '😂', '💜', '🌸', '📸', '⭐'];
    for (let i = 0; i < (small ? 9 : 18); i++) {
      const s = document.createElement('span');
      s.textContent = E[i % E.length];
      s.style.cssText = `left:${Math.random() * 95}%;font-size:${1 + Math.random()}rem;animation-duration:${14 + Math.random() * 14}s;animation-delay:-${Math.random() * 20}s`;
      $('#floaties').appendChild(s);
    }
  }

  /* ---------- music (only starts on tap) ---------- */
  const audio = $('#audio'), music = $('#music');
  const state = on => {
    music.setAttribute('aria-pressed', on);
    music.setAttribute('aria-label', (on ? 'Pause' : 'Play') + ' background music');
    music.textContent = on ? '❚❚' : '♫';
  };
  audio.volume = .5;
  audio.addEventListener('play', () => state(true));
  audio.addEventListener('pause', () => state(false));
  music.addEventListener('click', () => {
    if (!audio.paused) return audio.pause();
    audio.play().catch(() => {
      $('#toast').textContent = 'Music could not play. Check assets/music.mp3.';
      setTimeout(() => $('#toast').textContent = '', 3000);
    });
  });
  mark();
})();
