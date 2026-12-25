'use strict';
/* Pixel scenes. Everything is drawn from rectangles on a small canvas that is scaled up.
   PX.show(name) switches scene, PX.phase('ask' | 'work' | 'done') moves it along. */
const PX = (() => {
  const cv = document.getElementById('px');
  const c = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 98, H = 70, S = 4, T = 0, G = 60, M = 49;
  let cur = 'gift', ph = 'ask', t0 = 0, last = 0;
  let wipe = null, wipeT = 0;
  const api = { open: 0, tone: 0, hat: '', day: '', month: '' };

  const K = '#1F1E1D', CO = '#D97757', CD = '#B9583A', CR = '#F7F1E5', WH = '#FFFFFF';
  const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const pt = () => T - t0;
  const ease = v => { v = Math.max(0, Math.min(1, v)); return 1 - Math.pow(1 - v, 3); };

  /* 3 x 5 pixel lettering, one octal digit per row */
  const F = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717', '!': '22202', '?': '71202', ':': '02020', '+': '02720', '-': '00700' };
  const text = (s, x, y, f, k = 1) => { for (const ch of String(s)) { const g = F[ch]; if (g) for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (g[r] & (4 >> b)) R(x + b * k, y + r * k, k, k, f); x += 4 * k; } };
  const wide = (s, k = 1) => String(s).length * 4 * k - k;

  const sky = cols => { const h = Math.ceil(G / cols.length); cols.forEach((f, i) => { R(0, i * h, W, h, f); if (i) for (let x = i % 2; x < W; x += 2) R(x, i * h - 1, 1, 1, f); }); };
  const floor = (f, edge) => { R(0, G, W, H - G, f); if (edge) R(0, G, W, 1, edge); };
  const stars = (n, f = '#FFF6D8') => { for (let i = 0; i < n; i++) if (Math.sin(T * 2 + i * 3) > -.55) R(rnd(i) * W, rnd(i + 50) * G * .75, 1, 1, f); };
  const snow = (n, f = WH) => { for (let i = 0; i < n; i++) { const y = (rnd(i + 9) * H + T * (6 + rnd(i) * 9)) % H; R((rnd(i + 3) * W + Math.sin(T + i) * 3 + W) % W, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, f); } };
  const PARTY = ['#D97757', '#F6C445', '#6FC3B2', '#F28BA8', '#FFFFFF', '#7FA8F5'];
  const confetti = (n, a) => { for (let i = 0; i < n; i++) { const v = 26 + rnd(i) * 34, dx = (rnd(i + 20) - .5) * 86, y = G - 18 - v * a + 27 * a * a; if (y < H) R(M + dx * Math.min(1.7, a), y, 2, (i + Math.floor(T * 8)) % 2 ? 2 : 1, PARTY[i % 6]); } };
  const spark = (x, y, f = '#FFF3B0') => { const s = Math.floor(T * 5) % 3; R(x, y, 1, 1, f); if (s) { R(x - 1, y, 3, 1, f); R(x, y - 1, 1, 3, f); } if (s > 1) { R(x - 2, y, 5, 1, f); R(x, y - 2, 1, 5, f); } };
  const cloud = (x, y, f = WH) => { x = ((x % (W + 30)) + W + 30) % (W + 30) - 20; R(x, y + 2, 18, 3, f); R(x + 3, y, 8, 3, f); R(x + 9, y + 1, 6, 3, f); };
  const tree = (x, y, n, a = '#2F7A53', b = '#256143') => { R(x - 1, y - 3, 3, 3, '#6B4327'); for (let i = 0; i < n; i++) { const w = 4 + (n - i) * 3; R(x - w / 2, y - 6 - i * 3, w, 3, i % 2 ? a : b); } };

  const HAT = {
    santa(x, t) { R(x - 10, t - 5, 19, 3, '#D8344A'); R(x - 8, t - 7, 17, 2, '#D8344A'); R(x - 5, t - 9, 15, 2, '#D8344A'); R(x - 1, t - 11, 12, 2, '#BF2A3F'); R(x - 12, t - 2, 24, 3, WH); R(x + 10, t - 11, 4, 4, WH); },
    chef(x, t) { R(x - 8, t - 5, 16, 5, WH); R(x - 11, t - 11, 22, 6, WH); R(x - 8, t - 2, 16, 1, '#D9DDE3'); R(x - 4, t - 10, 1, 5, '#E4E7EC'); R(x + 3, t - 10, 1, 5, '#E4E7EC'); },
    band(x, t) { R(x - 13, t + 1, 26, 2, WH); R(x + 13, t + 1, 3, 1, WH); R(x + 13, t + 3, 2, 2, WH); },
    sleuth(x, t) { R(x - 15, t - 2, 30, 2, '#6B4A2B'); R(x - 9, t - 7, 18, 5, '#96683B'); R(x - 9, t - 5, 18, 1, '#6B4A2B'); R(x - 1, t - 9, 3, 2, '#6B4A2B'); },
    hard(x, t) { R(x - 14, t - 2, 28, 2, '#F2B51D'); R(x - 10, t - 7, 20, 5, '#FFC93C'); R(x - 2, t - 9, 4, 7, '#FFE28A'); },
    phones(x, t) { R(x - 11, t - 3, 22, 2, K); R(x - 13, t - 2, 3, 3, K); R(x + 10, t - 2, 3, 3, K); R(x - 16, t + 1, 4, 7, K); R(x + 12, t + 1, 4, 7, K); R(x + 9, t + 10, 5, 1, K); },
    party(x, t) { R(x - 6, t - 3, 12, 3, '#6FC3B2'); R(x - 4, t - 6, 8, 3, '#F6C445'); R(x - 2, t - 9, 4, 3, '#6FC3B2'); R(x - 1, t - 12, 3, 3, '#F28BA8'); },
    cap(x, t) { R(x - 10, t - 5, 20, 5, '#3E6FD1'); R(x - 7, t - 7, 14, 2, '#3E6FD1'); R(x + 8, t - 2, 9, 2, '#2D56A8'); },
    sun(x, t) { R(x - 17, t - 2, 34, 2, '#E9C46A'); R(x - 8, t - 8, 16, 6, '#F4D98B'); R(x - 8, t - 4, 16, 2, '#D8344A'); },
    grad(x, t) { R(x - 7, t - 4, 14, 4, '#2B2B40'); R(x - 14, t - 6, 28, 2, K); R(x + 11, t - 5, 1, 7, '#F6C445'); R(x + 10, t + 2, 3, 2, '#F6C445'); },
    crown(x, t) { R(x - 9, t - 4, 18, 4, '#F6C445'); [-9, -2, 6].forEach(d => R(x + d, t - 8, 3, 4, '#F6C445')); R(x - 1, t - 3, 2, 2, '#D8344A'); },
    gran(x, t) { R(x - 5, t - 9, 10, 5, '#DAD7E0'); R(x - 13, t - 4, 26, 5, '#DAD7E0'); R(x - 14, t - 1, 3, 6, '#DAD7E0'); R(x + 11, t - 1, 3, 6, '#DAD7E0'); HAT.specs(x, t); },
    specs(x, t) { [-9, 2].forEach(d => { R(x + d, t + 3, 7, 1, K); R(x + d, t + 9, 7, 1, K); R(x + d, t + 3, 1, 7, K); R(x + d + 6, t + 3, 1, 7, K); }); R(x - 2, t + 5, 4, 1, K); }
  };

  /* The critter: feet at y, centred on x */
  function bot(x, y, o = {}) {
    const f = o.c || CO, d = o.d || CD;
    const bh = 15 - (still ? 0 : Math.sin(T * 2.6) > 0 ? 1 : 0) - (o.sq || 0);
    const top = y - 5 - bh;
    [-10, -5, 2, 7].forEach((l, i) => R(x + l, y - 5, 3, 5 - (o.walk && (Math.floor(T * 9) + i) % 2 ? 2 : 0), d));
    R(x - 13, top, 26, bh, f); R(x - 13, top + bh - 2, 26, 2, d);
    const arm = o.arms || 'down', w = Math.floor(T * 6) % 2;
    const L = arm === 'up' || arm === 'left', Q = arm === 'up' || arm === 'right' || arm === 'wave';
    if (arm === 'none') { /* tucked in */ } else if (L) { R(x - 16, top + 5, 3, 3, f); R(x - 19, top - 3, 3, 11, f); } else R(x - 16, top + 6, 3, 5, f);
    if (arm === 'none') { /* tucked in */ } else if (Q) { R(x + 13, top + 5, 3, 3, f); R(x + 16 + (arm === 'wave' ? w * 2 : 0), top - 3 + (arm === 'wave' ? w : 0), 3, 11, f); if (arm === 'wave' && w) R(x + 16, top + 5, 3, 3, f); } else R(x + 13, top + 6, 3, 5, f);
    const l = o.look || 0, e = top + 4, shut = (T % 3.7) < .13;
    [-7, 4].forEach((q, i) => {
      if (o.eyes === 'joy') { R(x + q + l, e + 1, 1, 2, K); R(x + q + 1 + l, e, 1, 1, K); R(x + q + 2 + l, e + 1, 1, 2, K); }
      else if (o.eyes === 'cross') { R(x + q + l, e + 1, 3, 3, K); R(x + q + (i ? 0 : 1) + l, e - 1, 2, 1, K); R(x + q + (i ? 1 : 0) + l, e - 2 + (i ? 0 : 0), 1, 1, K); }
      else R(x + q + l, e + (shut ? 2 : 0), 3, shut ? 1 : 4, K);
    });
    if (o.hat && HAT[o.hat]) HAT[o.hat](x, top);
    return top;
  }

  const envelope = (x, y, seal) => { R(x, y, 12, 8, WH); R(x, y, 12, 1, '#C9D6E6'); R(x, y + 7, 12, 1, '#C9D6E6'); for (let i = 0; i < 5; i++) { R(x + 1 + i, y + 1 + i * .8, 1, 1, '#9FB4CC'); R(x + 10 - i, y + 1 + i * .8, 1, 1, '#9FB4CC'); } if (seal) R(x + 5, y + 4, 2, 2, seal); };
  const FOOD = [
    (x, y) => { R(x, y + 1, 5, 4, '#D8344A'); R(x + 2, y - 1, 1, 2, '#2F7A53'); },
    (x, y) => { R(x, y + 1, 6, 3, '#F6C445'); R(x + 1, y, 4, 1, '#FFE28A'); },
    (x, y) => { R(x, y, 5, 3, '#4FA36B'); R(x + 2, y + 3, 1, 3, '#CFE8B9'); },
    (x, y) => { R(x, y, 7, 2, '#F28B45'); R(x + 7, y, 2, 1, '#4FA36B'); }
  ];

  /* The meatball game on the last idea slide */
  let game = null;
  function dogAt(x, y, dir) { const f = '#C98343', d = '#8A5A2B', q = Math.floor(T * 10) % 2; R(x - 7, y - 8, 13, 5, f); R(x + (dir > 0 ? 4 : -9), y - 12, 6, 6, f); R(x + (dir > 0 ? 3 : -4), y - 12, 2, 5, d); R(x + (dir > 0 ? 9 : -10), y - 9, 2, 2, K); R(x + (dir > 0 ? 7 : -7), y - 11, 1, 1, K); R(x + (dir > 0 ? -9 : 6), y - 11, 2, 4, f); [-6, -3, 1, 4].forEach((l, i) => R(x + l, y - 3, 2, (i + q) % 2 ? 3 : 2, d)); }
  function playGame() {
    const g = game, dt = Math.max(0, Math.min(.05, T - g.t)); g.t = T; floor('#2A1470', '#7B4DE0');
    if (g.x === null) { g.x = g.tx = M; g.dx = W + 12; }
    g.x += (g.tx - g.x) * Math.min(1, dt * 14); const top = G - 19, left = 20 - g.n;
    if (left > 0 && T > g.next) { const lane = Math.min(W, 150) / 2 - 12; g.balls.push({ x: M + (Math.random() * 2 - 1) * lane, y: -5, v: 24 + g.n * 1.7 }); g.n++; g.next = T + Math.max(.55, 1.25 - g.n * .035); }
    const loose = g.balls.find(b => b.y > G * .45) || g.balls[0], aim = loose ? loose.x : g.dx > M ? W + 12 : -12, dir = Math.sign(aim - g.dx) || 1; if (Math.abs(aim - g.dx) > 2) g.dx += dir * dt * 26;
    const tell = () => { g.say(`Caught ${g.got}. The dog got ${g.lost}.`); return false; };
    g.balls = g.balls.filter(b => { b.y += b.v * dt; if (b.y > top - 13 && b.y < top - 2 && Math.abs(b.x - g.x) < 14) { g.got++; g.pop = T; return tell(); } if (b.y > G - 6) { g.lost++; g.woof = T; return tell(); } return true; });
    dogAt(g.dx, G + 5, dir);
    bot(g.x, G, { hat: 'gran', arms: 'up', eyes: T - g.pop < .4 ? 'joy' : '' }); R(g.x - 13, top - 14, 26, 9, '#7E909E'); R(g.x - 15, top - 14, 30, 2, '#B9C6D0'); R(g.x - 11, top - 5, 22, 2, '#5F717F'); if (g.got) R(g.x - 9, top - 16, Math.min(18, 3 + g.got * 2), 2, '#8A4B2F');
    g.balls.forEach(b => { R(b.x - 2, b.y - 3, 5, 5, '#8A4B2F'); R(b.x - 3, b.y - 2, 7, 3, '#8A4B2F'); R(b.x - 1, b.y - 2, 2, 1, '#C47A52'); });
    if (T - g.pop < .5) text('+1', g.x - 3, top - 24 - (T - g.pop) * 10, '#F6C445'); if (T - g.woof < .6) text('YUM', Math.max(2, Math.min(W - 14, g.dx - 5)), G - 16, WH);
    if (left <= 0 && !g.balls.length && !g.over) { g.over = T; g.say((g.got === g.lost ? `A tie, ${g.got} each.` : g.got > g.lost ? `You win, ${g.got} to ${g.lost}.` : `The dog wins, ${g.lost} to ${g.got}.`) + ' Tap her to go again.'); }
    if (g.over) { const w = g.got === g.lost ? 'TIE' : g.got > g.lost ? 'YOU WIN' : 'DOG WINS'; text(w, M - wide(w, 2) / 2, Math.max(8, G * .22), '#F6C445', 2); }
  }
  const fresh = say => ({ x: null, tx: 0, dx: 0, balls: [], got: 0, lost: 0, n: 0, next: T + .4, t: T, pop: -9, woof: -9, over: 0, say });
  const steer = e => { if (!game) return; const r = cv.getBoundingClientRect(); game.tx = Math.max(12, Math.min(W - 12, (e.clientX - r.left) / S)); };
  cv.parentElement.addEventListener('pointermove', steer);
  cv.parentElement.addEventListener('pointerdown', e => { if (game && game.over && T - game.over > .5) game = fresh(game.say); steer(e); });

  const SC = {
    gift: {
      flood: '#E9F0FA', draw() {
        sky(['#141A40', '#1A2252', '#232E68', '#33417F']); stars(26);
        for (let i = 0; i < Math.ceil(W / 26) + 1; i++) tree(i * 26 + 3, G + 1, 4 + Math.floor(rnd(i + 2) * 4), '#234D5C', '#1C4150');
        floor('#E9F0FA', '#FFFFFF');
        const tx = M - 32; tree(tx, G + 2, 9);
        for (let i = 0; i < 9; i++) { const on = Math.sin(T * 4 + i * 2) > -.2; R(tx - 9 + rnd(i + 5) * 17 * (1 - (i % 5) / 7), G - 6 - (i % 5) * 5, 2, 2, on ? PARTY[i % 6] : '#1C4A35'); }
        spark(tx, G - 33, '#FFE28A');
        const open = ph !== 'ask', a = pt(), x = M + 4, sh = !open && !still && (T % 2.4) < .5 ? Math.round(Math.sin(T * 45)) : 0;
        const pop = () => bot(x, G - 1 - (a < .9 ? ease(a / .5) * 14 - Math.max(0, a - .5) * 14 : 8), { hat: 'santa', arms: a < 3 ? 'up' : 'wave', eyes: 'joy' });
        if (open) pop();
        R(x - 17 + sh, G - 14, 34, 16, CO); R(x - 17 + sh, G, 34, 2, CD); R(x - 3 + sh, G - 14, 6, 16, CR);
        if (!open) { R(x - 19 + sh, G - 19, 38, 6, '#E58A6B'); R(x - 3 + sh, G - 19, 6, 6, CR); R(x - 10 + sh, G - 25, 8, 6, CR); R(x + 2 + sh, G - 25, 8, 6, CR); R(x - 8 + sh, G - 23, 4, 2, CO); R(x + 4 + sh, G - 23, 4, 2, CO); R(x - 2 + sh, G - 22, 4, 4, '#E8DDC6'); }
        else { const k = Math.min(a * 60, 90), ly = G - 19 - k + a * a * 26; if (ly < G - 2 && a < 3 && !api.still) { R(x + 8 + a * 22, ly, 38, 6, '#E58A6B'); R(x + 24 + a * 22, ly, 6, 6, CR); } }
        const box = () => { R(x - 17, G - 14, 34, 16, CO); R(x - 17, G, 34, 2, CD); R(x - 3, G - 14, 6, 16, CR); };
        snow(38); if (open && a < 4) confetti(60, a * 1.1); if (open) { pop(); box(); }
      }
    },
    fridge: {
      flood: '#F4B740', draw() {
        R(0, 0, W, G, '#FBDC8A'); for (let y = 2; y < G - 14; y += 9) for (let x = (y / 9 | 0) % 2 * 7 - 7; x < W; x += 14) R(x, y, 13, 8, '#FFE7A8');
        floor('#F4B740', '#D9962A');
        const fx = M + 18; R(fx, G - 48, 26, 48, '#DDE8EE'); R(fx + 2, G - 46, 22, 44, '#FFFBE6'); [G - 34, G - 22, G - 12].forEach(y => R(fx + 2, y, 22, 1, '#B9CBD6'));
        R(fx + 26, G - 48, 5, 48, '#B9CBD6'); R(fx + 31, G - 48, 2, 48, '#9DB3C1');
        FOOD[0](fx + 4, G - 40); FOOD[1](fx + 14, G - 39); FOOD[2](fx + 5, G - 29); FOOD[3](fx + 12, G - 25); R(fx + 5, G - 19, 5, 7, WH); R(fx + 5, G - 17, 5, 2, '#6FA8E8'); FOOD[0](fx + 14, G - 17); FOOD[2](fx + 8, G - 8);
        const x = M - 16, top = bot(x, G, { hat: 'chef', look: ph === 'ask' ? 2 : 0, arms: ph === 'ask' ? 'down' : 'right', eyes: ph === 'done' ? 'joy' : '' });
        if (ph === 'work') for (let i = 0; i < 4; i++) { const a = (T * .9 + i / 4) % 1; FOOD[i](x + 25 + Math.sin(i * 2) * 3, top - 8 - Math.sin(a * Math.PI) * 24); }
        if (ph !== 'ask') { R(x + 13, top - 5, 7, 2, '#6B4327'); R(x + 20, top - 6, 17, 3, K); }
        if (ph === 'done') { R(x + 22, top - 9, 13, 3, '#F6C445'); R(x + 24, top - 10, 3, 2, '#4FA36B'); R(x + 29, top - 10, 3, 2, '#D8344A'); for (let i = 0; i < 3; i++) R(x + 24 + i * 4 + Math.round(Math.sin(T * 4 + i)), top - 14 - (T * 5 + i * 2) % 6, 1, 3, WH); }
      }
    },
    apps: {
      flood: '#D3A0E6', draw() {
        R(0, 0, W, G, '#F0DCF8'); for (let i = 0; i < W; i += 16) for (let y = (i / 16 % 2) * 8; y < G; y += 16) { R(i + 3, y + 5, 7, 1, '#E3C4F0'); R(i + 6, y + 2, 1, 7, '#E3C4F0'); }
        floor('#D3A0E6', '#B67FCB');
        const icon = [
          (x, y) => { R(x, y, 12, 12, WH); R(x, y, 12, 4, '#D8344A'); R(x + 3, y + 6, 2, 2, K); R(x + 7, y + 6, 2, 2, K); R(x + 3, y + 9, 2, 1, K); },
          (x, y) => { R(x, y, 12, 12, '#3DB565'); R(x + 2, y + 3, 8, 5, WH); R(x + 3, y + 8, 2, 2, WH); },
          (x, y) => { R(x, y, 12, 12, '#F6C445'); R(x + 4, y + 2, 4, 5, K); R(x + 3, y + 7, 6, 1, K); R(x + 5, y + 9, 2, 1, K); },
          (x, y) => { R(x, y, 12, 12, '#3E6FE0'); R(x + 4, y + 2, 4, 4, WH); R(x + 5, y + 6, 2, 3, WH); R(x + 5, y + 3, 2, 2, '#3E6FE0'); }
        ];
        const work = ph === 'work', done = ph === 'done', top = bot(M, G, { arms: work ? (Math.floor(T * 6) % 2 ? 'left' : 'right') : done ? 'up' : 'down', look: work ? Math.round(Math.sin(T * 6) * 2) : 0, eyes: done ? 'joy' : '' });
        icon.forEach((f, i) => {
          if (work) { const k = (T * .75 + i / 4) % 1; return f(M - 6 + Math.cos(k * Math.PI) * 27, top - 1 - Math.sin(k * Math.PI) * 21); }
          const s = i < 2 ? -1 : 1, x = M - 6 + s * (i % 2 ? 41 : 28), b = done && !still ? Math.round(Math.sin(T * 3 + i * 1.6) * 2) : 0; f(x, G - 12 - (done ? 5 + b : 0));
          if (done) { R(x + 9, G - 20 - b, 6, 6, '#2F9E63'); R(x + 10, G - 17 - b, 1, 1, WH); R(x + 11, G - 16 - b, 1, 1, WH); R(x + 12, G - 18 - b, 1, 2, WH); }
        });
      }
    },
    bill: {
      flood: '#2C9C93', draw() {
        R(0, 0, W, G, '#BDEBE1'); for (let x = 0; x < W; x += 14) R(x, 0, 7, G, '#CBF2E9');
        floor('#2C9C93', '#24857D');
        const x = M + 6, a = pt(), done = ph === 'done', o = still ? 0 : ph === 'work' ? T * 38 : ph === 'ask' ? T * 7 : 0;
        R(x + 2, 0, 28, G - 3, '#8FCFC3'); R(x, 0, 28, G - 4, WH); R(x - 5, G - 5, 38, 5, WH); R(x - 5, G - 1, 38, 1, '#A9C9C4'); R(x + 31, G - 7, 5, 6, '#DCE9E6');
        for (let i = -1; i < G / 6; i++) { const n = i - Math.floor(o / 6), y = i * 6 + o % 6 + 3; if (y > G - 9) continue; R(x + 3, y, 9 + rnd(n + 60) * 6, 2, '#9FB4B0'); R(x + 20, y, 5, 2, '#5F7F7A'); }
        if (done) [0, 1, 2].forEach(i => { const k = ease((a - .15 - i * .22) / .2), y = G - 41 + i * 12; if (y < 3) return; if (k > 0) { R(x - 2, y - 2, 32, 7, '#FFE1DA'); R(x + 3, y, 11, 2, '#C98A7C'); R(x + 20, y, 5, 2, '#D8344A'); R(x, y + .5, 28 * k, 2, '#D8344A'); } });
        const b = M - 19, top = bot(b, G, { hat: 'specs', look: 2, arms: done ? 'up' : 'right', eyes: done ? 'joy' : '' });
        if (!done) { const s = ph === 'work' ? Math.floor(T * 9) % 2 : 0, sx = b + 17, sy = top - 5; R(sx, sy + 3 - s, 9, 2, '#7E909E'); R(sx, sy + 5 + s, 9, 2, '#7E909E'); R(sx - 3, sy + 1 - s, 4, 4, '#D8344A'); R(sx - 3, sy + 6 + s, 4, 4, '#D8344A'); }
        const c1 = done ? Math.min(7, Math.floor(a * 7)) : 0; for (let i = 0; i < c1; i++) { R(b - 32, G - 2 - i * 3, 11, 3, '#F6C445'); R(b - 32, G - i * 3, 11, 1, '#C98F1E'); }
        if (c1) spark(b - 27, G - 7 - c1 * 3);
      }
    },
    widgets: {
      flood: '#A9CF46', draw() {
        R(0, 0, W, G, '#DCEFA9'); for (let y = 3; y < G - 4; y += 13) for (let x = M % 13 - 13; x < W; x += 13) R(x, y, 9, 9, '#CDE58E');
        floor('#A9CF46', '#86AB2C');
        const a = pt(), done = ph === 'done', p = ph === 'ask' ? 0 : done ? 1 : Math.min(1, a / 1.5), F0 = ['#14284F', '#0A5F78', '#C2304F'];
        for (let i = 0; i < 3; i++) {
          const x = M - 11 + i * 20, k = done ? 1 : Math.max(0, Math.min(1, p * 3 - i)), pick = done && api.tone === i, y0 = G - 23 - (pick ? 3 : 0), y = y0 - (1 - ease(k)) * 34;
          if (k < 1) { [0, 5, 10, 15].forEach(d => { R(x + d, G - 23, 3, 1, '#86AB2C'); R(x + d, G - 4, 3, 1, '#86AB2C'); }); [0, 5, 10, 15].forEach(d => { R(x, G - 23 + d, 1, 3, '#86AB2C'); R(x + 17, G - 23 + d, 1, 3, '#86AB2C'); }); }
          if (!k) continue;
          R(x + 1, y, 16, 20, F0[i]); R(x, y + 1, 18, 18, F0[i]);
          if (i === 0) for (let b = 0; b < 5; b++) { const h = 3 + rnd(b + 4) * 7 + (still ? 0 : Math.sin(T * 3 + b) * 1.2); R(x + 2 + b * 3, y + 16 - h, 2, h, b < 4 ? '#FF9A4D' : '#3A5488'); }
          if (i === 1) { R(x + 5, y + 4, 8, 12, '#2B7C94'); const h = 7 + (still ? 0 : Math.sin(T * 2) * 1.5); R(x + 5, y + 16 - h, 8, h, '#5CCBE0'); R(x + 5, y + 16 - h, 4 + (Math.floor(T * 3) % 2) * 2, 1, WH); }
          if (i === 2) { const b = !still && Math.floor(T * 2.5) % 2 ? 1 : 0; R(x + 3, y + 5 - b, 5, 4, WH); R(x + 10, y + 5 - b, 5, 4, WH); R(x + 3, y + 8 - b, 12, 3, WH); R(x + 5, y + 11 - b, 8, 2, WH); R(x + 7, y + 13 - b, 4, 2, WH); }
          if (pick) spark(x + 17, y - 3);
        }
        const x = M - 31, hit = ph === 'work' && Math.floor(T * 7) % 2, top = bot(x, G, { hat: 'hard', look: 2, arms: done ? 'up' : 'right', eyes: done ? 'joy' : '' });
        if (!done) { const hx = x + 17, hy = top - 3; if (hit) { R(hx, hy + 1, 9, 2, '#8A5A2B'); R(hx + 8, hy - 1, 4, 8, '#5F717F'); spark(hx + 13, hy + 8); } else { R(hx, hy - 7, 2, 9, '#8A5A2B'); R(hx - 3, hy - 10, 8, 4, '#5F717F'); } }
      }
    },
    gym: {
      flood: '#2447B8', draw() {
        R(0, 0, W, G, '#3E6FE0'); for (let x = 3; x < W; x += 24) { R(x, 4, 18, G - 22, '#5C8AF0'); R(x + 2, 6, 5, G - 26, '#7BA2F7'); }
        floor('#2447B8', '#1B3690'); R(0, G - 10, W, 1, '#2F59C4');
        const fast = ph === 'work' ? 5 : 2.4, u = still ? 1 : (Math.sin(T * fast) + 1) / 2, up = u > .5;
        const top = bot(M, G, { hat: 'band', arms: up ? 'up' : 'down', sq: up ? 0 : 2, eyes: ph === 'done' ? 'joy' : '' });
        const by = up ? top - 5 : top + 10;
        R(M - 30, by, 60, 2, '#D9DDE3'); [[-34, 4, 14], [-30, 3, 10], [27, 3, 10], [30, 4, 14]].forEach(([d, w, h]) => R(M + d, by + 1 - h / 2, w, h, K));
        if (ph === 'work') for (let i = 0; i < 4; i++) { const a = (T * 1.4 + i / 4) % 1; R(M + (i % 2 ? 1 : -1) * (15 + a * 9), top - 2 - Math.sin(a * 3.1) * 7, 1, 2, '#BFE3FF'); }
        const n = ph === 'ask' ? 0 : ph === 'work' ? Math.min(8, Math.floor(pt() * 7)) : 12; text(n, M - wide(n, 2) / 2, Math.max(3, top - 25), WH, 2);
      }
    },
    sleuth: {
      flood: '#43265E', draw() {
        sky(['#251338', '#321B4A', '#3B2154']); stars(14, '#8E6BB0');
        for (let x = -3; x < W; x += 17) { const h = 14 + rnd(x + 4) * 18; R(x, G - h, 14, h, '#2A1640'); for (let y = G - h + 3; y < G - 3; y += 5) if (rnd(x + y) > .5) R(x + 3 + (y % 2) * 5, y, 2, 2, '#F6C445'); }
        floor('#43265E', '#54326F');
        const sx = M + 14, sy = G - 40; R(sx, sy, 28, 42, K); R(sx + 2, sy + 3, 24, 35, '#EAF1FA'); R(sx + 11, sy + 39, 6, 1, '#5A5650');
        R(sx + 4, sy + 7, 19, 13, '#C9D6E6'); [9, 12, 15].forEach((d, i) => R(sx + 6, sy + d, [15, 12, 9][i], 1, '#5B6F88')); R(sx + 6, sy + 17, 13, 1, '#3E6FE0');
        const sw = ph === 'work' ? Math.sin(T * 5) * 7 : 0, x = M - 20, top = bot(x, G, { hat: 'sleuth', look: 2, arms: 'right' });
        const gx = x + 22 + (ph === 'ask' ? 0 : 12 + sw), gy = top - 2 + (ph === 'work' ? Math.cos(T * 4) * 5 : 0);
        R(x + 14, top + 3, gx - x - 14, 2, '#6B4A2B');
        R(gx - 1, gy - 5, 11, 1, '#F6C445'); R(gx - 1, gy + 5, 11, 1, '#F6C445'); R(gx - 2, gy - 4, 1, 9, '#F6C445'); R(gx + 10, gy - 4, 1, 9, '#F6C445'); c.globalAlpha = .45; R(gx - 1, gy - 4, 11, 9, '#FFF3B0'); c.globalAlpha = 1;
        if (ph === 'done') { const k = pt() < .15 ? 3 : 2, w = wide('SCAM', k); R(sx + 14 - w / 2 - 3, sy + 22, w + 6, 5 * k + 5, '#D8344A'); text('SCAM', sx + 14 - w / 2, sy + 24.5, WH, k); }
      }
    },
    inbox: {
      flood: '#3F8FD6', draw() {
        sky(['#8CCBF7', '#A5D8FA', '#BFE4FC']); cloud(T * 2, 5); cloud(T * 3 + 50, 13);
        const a = pt(), n = ph === 'ask' ? 46 : ph === 'work' ? Math.max(6, 46 - a * 38) : 0;
        floor('#3F8FD6', '#357DBE');
        if (ph !== 'done') { for (let i = 0; i < 9; i++) envelope(rnd(i + 2) * W - 6, ((rnd(i) * H + T * 24) % (H + 10)) - 10); }
        const x = M, top = bot(x, G, { arms: ph === 'ask' ? 'down' : 'up', look: Math.round(Math.sin(T * 3) * 2), eyes: ph === 'done' ? 'joy' : '' });
        for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, ox = rnd(i + 40) * W * .5; envelope(M + s * (8 + ox) - 6, G - 5 - Math.max(0, (1 - ox / (W * .5)) * 13 * rnd(i + 70)) + 2); }
        if (ph === 'work') for (let i = 0; i < 6; i++) { const b = (T * 1.8 + i / 6) % 1; envelope(M - 6 + (i % 2 ? 1 : -1) * b * 60, top - 6 - Math.sin(b * 3.1) * 22); }
        if (ph === 'done') ['#D8344A', '#F6C445', '#4FA36B'].forEach((f, i) => { const y = top - 13 - (still ? 0 : Math.round(Math.sin(T * 3 + i))); envelope(M - 24 + i * 18, a < .4 ? y - (1 - a / .4) * 30 : y, f); });
      }
    },
    train: {
      flood: '#5A2A5E', draw() {
        sky(['#4A2C6E', '#8C3F7C', '#D95F7E', '#F58F6C', '#FDBE72']); R(M + 14, G - 32, 14, 14, '#FFE9A8'); R(M + 12, G - 30, 18, 10, '#FFE9A8');
        const sp = still ? 0 : ph === 'work' ? 34 : 13, o = T * sp;
        for (let i = -1; i < W / 30 + 2; i++) { const x = i * 30 - (o * .18) % 30; for (let j = 0; j < 9; j++) R(x + j * 1.8, G - 9 - j * 1.8, 34 - j * 3.6, 2, j > 6 ? '#F3D9EA' : '#6E3672'); }
        for (let i = -1; i < W / 14 + 2; i++) tree(i * 14 - (o * .6) % 14, G - 2, 3 + Math.abs((i * 7 + Math.floor(o * .6 / 14) * 7) % 3), '#4B2456', '#3E1D49');
        floor('#5A2A5E'); R(0, G - 3, W, 1, '#C98A8A'); for (let x = -(o * 1.4) % 8; x < W; x += 8) R(x, G - 2, 4, 2, '#3E1D49');
        const j = still ? 0 : Math.floor(T * 8) % 2, y = G - 4 - j;
        for (let k = 0; k < Math.ceil(W / 50); k++) { const x = M - 74 - k * 48; R(x, y - 17, 45, 17, '#D8344A'); R(x, y - 6, 45, 2, CR); R(x + 45, y - 3, 3, 2, K); for (let w = 0; w < 4; w++) R(x + 4 + w * 10, y - 14, 7, 6, '#FFE9A8'); }
        bot(M + 2, y - 9, { hat: 'cap', look: 2, arms: ph === 'done' ? 'up' : 'down', eyes: ph === 'done' ? 'joy' : '' });
        const sx = M - 16, w = still ? 3 : 3 + Math.floor(T * 7) % 3; R(sx - 6, y - 20, 8 + w, 2, '#6FC3B2');
        R(M - 26, y - 17, 50, 17, '#D8344A'); R(M + 24, y - 11, 9, 11, '#D8344A'); R(M - 26, y - 6, 59, 2, CR); R(M + 33, y - 4, 3, 4, K); for (let q = 0; q < 4; q++) R(M - 21 + q * 11, y - 14, 7, 6, '#FFE9A8'); R(M + 30, y - 9, 3, 2, '#FFF3B0');
        [-22, -8, 8, 24].forEach(d => { R(M + d, G - 6, 5, 4, K); }); snow(16);
      }
    },
    washer: {
      flood: '#4DAA7F', draw() {
        R(0, 0, W, G, '#BFEBD4'); for (let y = 1; y < G - 18; y += 8) for (let x = 0; x < W; x += 8) R(x, y, 7, 7, '#D3F4E3');
        floor('#4DAA7F', '#3F926C');
        const x = M + 4, bad = ph !== 'done', on = Math.floor(T * 2.5) % 2; R(x - 3, G - 39, 46, 4, WH); R(x, G - 35, 40, 35, '#DDE6EC'); R(x, G - 35, 40, 9, '#8FA0AD'); R(x + 5, G - 24, 30, 2, '#A9B8C4'); R(x + 2, G - 20, 36, 17, '#C7D3DB'); R(x + 2, G - 2, 36, 2, '#8FA0AD');
        R(x + 12, G - 34, 17, 7, K); if (bad && on) text('E24', x + 15, G - 33, '#FF6B5E'); if (!bad) text('OK', x + 17, G - 33, '#6FCF97');
        R(x + 26, G - 48, 3, 9, '#7E909E'); R(x + 18, G - 48, 9, 3, '#7E909E'); R(x + 5, G - 44, 8, 5, '#F28BA8'); R(x + 5, G - 46, 8, 2, WH);
        if (bad) { const n = 22 + Math.sin(T * 2) * 3; R(x + 10 - n / 2, G - 1, n + 16, 4, '#6FC0F5'); R(x + 14 - n / 2, G, 6, 1, WH); for (let i = 0; i < 3; i++) { const k = (T * .9 + i / 3) % 1; R(x + 6 + i * 13, G - 7 - k * 9, 3, 3, '#EAF7FF'); } }
        const a = ph === 'work', top = bot(M - 22, G, { hat: 'hard', look: 2, arms: 'right', eyes: ph === 'done' ? 'joy' : '' });
        if (ph === 'done') { const y = top - 14; R(M - 12, y, 14, 17, WH); [3, 6, 9].forEach((d, i) => R(M - 10, y + d, [10, 7, 9][i], 1, '#9FB4CC')); R(M - 5, y + 11, 4, 4, '#D8344A'); spark(x + 6, G - 52); spark(x + 36, G - 45); }
        else { const wx = M - 8, wy = top - 6 + (a ? Math.round(Math.sin(T * 12) * 2) : 0); R(wx, wy, 11, 3, '#5F717F'); R(wx + 10, wy - 3, 3, 9, '#5F717F'); R(wx + 13, wy - 3, 3, 3, '#5F717F'); R(wx + 13, wy + 3, 3, 3, '#5F717F'); }
      }
    },
    book: {
      flood: '#1C4A3A', draw() {
        R(0, 0, W, G, '#2C6B54'); for (let x = 0; x < W; x += 12) R(x, 0, 5, G, '#2F725A');
        const fr = (x, y, w, h, i) => { R(x, y, w, h, '#C99A4B'); R(x + 1, y + 1, w - 2, h - 2, '#E9DDC2'); if (i === 0) { R(x + 3, y + h - 6, w - 6, 4, '#8A7A5C'); R(x + 5, y + h - 9, 4, 3, '#8A7A5C'); } else if (i === 1) { R(x + 4, y + 3, 3, 3, '#6E604A'); R(x + 3, y + 6, 5, 5, '#8A7A5C'); R(x + w - 8, y + 4, 3, 3, '#6E604A'); R(x + w - 9, y + 7, 5, 4, '#A89674'); } else { R(x + 2, y + h - 5, w - 4, 3, '#8A7A5C'); R(x + w - 7, y + 3, 3, 3, '#C9B78E'); } };
        fr(M - 44, G - 48, 18, 14, 1); fr(M - 20, G - 52, 15, 12, 0); fr(M + 24, G - 50, 20, 14, 2);
        floor('#1C4A3A', '#143629');
        const x = M - 18, top = bot(x, G, { hat: 'specs', look: 1, arms: ph === 'work' ? (Math.floor(T * 7) % 2 ? 'right' : 'down') : 'down', eyes: '' });
        const bx = M + 2, by = G - 13; R(bx - 2, by + 11, 42, 2, '#8A3B2A'); R(bx, by, 18, 11, CR); R(bx + 20, by, 18, 11, CR); R(bx + 18, by + 1, 2, 11, '#D8CBAA');
        const n = ph === 'ask' ? 0 : ph === 'work' ? Math.floor(pt() * 9) : 10; for (let i = 0; i < Math.min(10, n); i++) R(bx + 2 + (i > 4 ? 20 : 0), by + 1 + (i % 5) * 2, 9 + rnd(i) * 5, 1, '#8A7A5C');
        if (ph === 'work') { const a = (T * 2) % 1; R(bx + 19 + Math.cos(a * 3.1) * 16, by - Math.sin(a * 3.1) * 10, 2, 12, WH); }
        R(M + 42, G - 32, 2, 32, '#C99A4B'); R(M + 36, G - 38, 14, 7, '#FFE28A'); c.globalAlpha = .16; for (let i = 0; i < 6; i++) R(M + 34 - i * 5, G - 31 + i * 5, 18 + i * 10, 5, '#FFE28A'); c.globalAlpha = 1;
        if (ph === 'done') { spark(bx + 10, by - 7); spark(bx + 28, by - 10); } void top;
      }
    },
    letter: {
      flood: '#E2674A', draw() {
        const v = api.tone, bg = [['#F9C6B5', '#FBD8CB'], ['#F7AC94', '#F9BDA9'], ['#EF8263', '#F2957A']][v]; R(0, 0, W, G, bg[0]); for (let i = 0; i < W; i += 10) R(i, 0, 5, G, bg[1]);
        floor('#E2674A', '#C95338');
        const sh = v === 2 && !still ? Math.round(Math.sin(T * 40)) : 0, x = M - 8 + sh, top = bot(x, G, { c: v === 2 ? '#C8402C' : CO, d: v === 2 ? '#8F2718' : CD, eyes: ph === 'ask' ? '' : ['joy', '', 'cross'][v], arms: v === 2 ? 'up' : 'right' });
        if (ph !== 'ask') {
          if (v === 0) { R(x + 17, top - 9, 1, 7, '#2F7A53'); R(x + 15, top - 14, 5, 5, '#F28BA8'); R(x + 16, top - 13, 3, 3, '#F6C445'); R(x + 18, top - 7, 3, 2, '#4FA36B'); }
          if (v === 1) { R(x + 12, top - 12, 14, 11, WH); [2, 4, 6].forEach(d => R(x + 14, top - 12 + d, 10 - d, 1, '#9FB4CC')); R(x + 20, top - 5, 3, 2, '#D8344A'); }
          if (v === 2) for (let i = 0; i < 6; i++) { const a = (T * 1.6 + i / 6) % 1; R(x + (i % 2 ? 1 : -1) * (14 + a * 10) - 1, top - a * 16, 3, 3, i % 3 ? WH : '#F7D7CC'); }
        }
        R(M + 26, G - 20, 20, 2, '#8A3B2A'); R(M + 28, G - 18, 2, 18, '#8A3B2A'); R(M + 42, G - 18, 2, 18, '#8A3B2A'); R(M + 30, G - 23, 10, 3, WH); R(M + 41, G - 25, 3, 5, '#2B2B40');
      }
    },
    arcade: {
      flood: '#2A1470', draw() {
        sky(['#120A3D', '#1D1057', '#33187A', '#56249A']); stars(18, '#B79BFF');
        if (game && ph === 'done') return playGame();
        const q = Math.min(G * .28, 13), o = still ? 0 : T * (ph === 'work' ? 46 : 30); for (let i = 0; i < 7; i++) R(M + 18 - q + i, G - 30 + i * 3 - 6, (q - i) * 2, 2, i < 3 ? '#F6C445' : '#F2706B');
        floor('#2A1470', '#7B4DE0'); for (let i = 1; i < 4; i++) R(0, G + i * 3, W, 1, '#3E2193');
        for (let x = -(o % 16); x < W; x += 16) R(x, G, 1, H, '#4B2AA8');
        const lane = 62, bx = M - 14; let jump = 0;
        for (let i = -1; i < W / lane + 2; i++) { const x = i * lane - (o % lane) + 20, d = x - bx; if (Math.abs(d + 1) < 22) jump = Math.max(jump, Math.cos((d + 1) / 22 * Math.PI / 2)); R(x - 5, G - 9, 11, 9, '#2F9E63'); R(x - 6, G - 11, 13, 3, '#46C27F'); for (let k = 0; k < 3; k++) { const cx = x + 22 + k * 9; if (cx > bx + 14) { R(cx, G - 20, 4, 5, '#F6C445'); R(cx + 1, G - 19, 1, 3, '#FFF3B0'); } } }
        bot(bx, G - Math.round(jump * 21), { walk: jump < .1, look: 1, arms: jump > .3 ? 'up' : 'down', eyes: ph === 'done' ? 'joy' : '' });
        const sc = String(Math.floor(o / lane) * 30 + 10).slice(-4); text(sc, W - wide(sc) - 4, 4, WH);
      }
    },
    morning: {
      flood: '#55692B', draw() {
        const a = ph === 'ask' ? 0 : ph === 'work' ? ease(pt() / 1.4) : 1;
        sky(a < .35 ? ['#27315F', '#4A4A80', '#8A6494'] : a < .8 ? ['#6E7FB8', '#C98FA0', '#F6B07C'] : ['#8FCBF2', '#C9E4EE', '#FDE2A6']); if (a < .35) stars(12);
        const sy = G - 4 - a * 28; R(M - 34, sy, 14, 14, '#FFD45E'); R(M - 36, sy + 2, 18, 10, '#FFD45E');
        R(0, G - 7, W, 7, '#8DA04B'); floor('#55692B', '#485A23');
        const h = M + 12; R(h, G - 26, 34, 26, '#F7F1E5'); for (let i = 0; i < 8; i++) R(h - 4 + i * 2.5, G - 28 - i * 2, 42 - i * 5, 2, '#B9583A'); R(h + 14, G - 15, 8, 15, '#3E6FD1'); R(h + 20, G - 8, 1, 2, '#F6C445'); const lit = a > .5 ? '#BFE3FF' : '#FFD45E'; R(h + 4, G - 19, 6, 6, lit); R(h + 26, G - 19, 5, 6, lit); R(h + 12, G - 1, 12, 2, '#D8CBAA');
        const x = ph === 'work' ? M - 36 + ease(pt() / 1.2) * 18 : ph === 'done' ? M - 18 : M - 36, top = bot(x, G, { hat: 'cap', walk: ph === 'work', look: 2, arms: ph === 'done' ? 'wave' : 'down', eyes: ph === 'done' ? 'joy' : '' });
        if (ph === 'done') { const b = Math.min(1, pt() / .6), nx = x + 16 + b * 14, ny = top + 4 - Math.sin(b * 3.1) * 14 + b * 11; R(nx, ny, 9, 4, WH); R(nx + 2, ny, 1, 4, '#C9D6E6'); R(nx + 5, ny, 1, 4, '#C9D6E6'); } else { R(x + 7, top + 9, 8, 6, WH); R(x + 8, top + 10, 5, 1, '#9FB4CC'); }
      }
    },
    show: {
      flood: '#0E5F73', draw() {
        sky(['#0B2A4A', '#0E3A5E', '#125073']); for (let i = 0; i < 5; i++) { const x = M + (i - 2) * 24, a = Math.sin(T * 1.3 + i) * 7; c.globalAlpha = .1; for (let y = 0; y < G; y += 2) R(x + a * y / 20 - y * .14 - 2, y, 4 + y * .28, 2, '#FFE28A'); c.globalAlpha = 1; }
        floor('#0E5F73', '#F6C445'); for (let x = 2; x < W; x += 9) R(x, G + 3, 2, 1, '#2F8AA0');
        const lg = G < 46 ? 2 : 7, bw = 56, bh = 32, bx = M - 12, by = G - bh - lg; R(bx + 8, G - lg, 3, lg, '#8A5A2B'); R(bx + bw - 11, G - lg, 3, lg, '#8A5A2B'); R(bx, by, bw, bh, '#D9962A'); R(bx + 3, by + 3, bw - 6, bh - 6, '#0B1F3A');
        for (let i = 0; i < 14; i++) { const on = (i + Math.floor(T * 5)) % 2; R(bx + 1 + i * 4, by + 1, 1, 1, on ? '#FFF6D8' : '#8A5A2B'); R(bx + 1 + i * 4, by + bh - 2, 1, 1, on ? '#8A5A2B' : '#FFF6D8'); }
        for (let i = 0; i < 4; i++) { const x = bx + 5 + (i % 2) * 24, y = by + 5 + (i >> 1) * 12, up = i < api.open; R(x, y, 22, 10, up ? '#F6C445' : '#2F6BE0'); if (up) { R(x + 3, y + 4, 10, 2, K); R(x + 16, y + 3, 3, 4, K); } else text(i + 1, x + 9, y + 3, WH); }
        const x = M - 31, joy = ph === 'done', top = bot(x, G, { arms: joy && pt() < 1.2 ? 'up' : 'right', eyes: joy ? 'joy' : '', look: 1, hat: api.hat || 'party' });
        R(x - 4, top + 11, 3, 4, '#D8344A'); R(x + 1, top + 11, 3, 4, '#D8344A'); R(x - 1, top + 12, 2, 2, '#8E2140'); R(x + 17, top - 5, 2, 5, K); R(x + 16, top - 9, 4, 4, '#D9DDE3');
        if (joy && pt() < 1.6 && api.open) confetti(26, pt() * 1.2);
      }
    },
    teach: {
      flood: '#4B3B8F', draw() {
        R(0, 0, W, G, '#B9A9EC'); for (let x = 0; x < W; x += 12) R(x, 0, 6, G, '#C3B5F0'); floor('#4B3B8F', '#3A2D73');
        const lg = G < 46 ? 2 : 7, bw = 56, bh = 32, bx = M - 12, by = G - bh - lg, x0 = bx + 3, y0 = by + (G < 46 ? 7 : 5), CH = '#E8F1EA'; R(bx + 8, G - lg, 3, lg, '#8A5A2B'); R(bx + bw - 11, G - lg, 3, lg, '#8A5A2B'); R(bx, by, bw, bh, '#A8713A'); R(x0, by + 3, bw - 6, bh - 6, '#23423A'); R(bx + 6, by + bh - 1, 8, 2, WH); R(bx + 17, by + bh - 1, 4, 2, '#F6C445');
        const v = api.tone, a = ph === 'ask' ? 0 : ph === 'work' ? ease(pt() / 1) : 1;
        if (ph === 'ask' || v === 2) text('?', x0 + 20, y0 + 6 - (still || ph === 'ask' ? 0 : Math.floor(T * 3) % 2), v === 2 && ph !== 'ask' ? '#F6C445' : CH, 3);
        else if (v === 1) { [['JUN', 15, '#F6C445'], ['DEC', 9, '#7FA8F5']].forEach((r, i) => { const y = y0 + 5 + i * 11; text(r[0], x0 + 2, y, CH); R(x0 + 16, y - 1, r[1] * 1.5 * ease(pt() / .7), 7, r[2]); text(r[1], x0 + 41, y, CH); }); }
        else {
          const sx = x0 + 4, sy = y0 + 8, ex = x0 + 34, ey = y0 + 9; R(sx + 1, sy, 8, 10, '#F6C445'); R(sx, sy + 1, 10, 8, '#F6C445'); [0, 1, 2].forEach(i => { for (let d = 0; d < 15 * a; d += 3) R(sx + 13 + d, sy + 1 + i * 4, 2, 1, '#FFE28A'); });
          if (a > .4) { R(ex + 1, ey - 1, 7, 10, '#5C9BE8'); R(ex, ey, 9, 8, '#5C9BE8'); R(ex + 2, ey + 1, 3, 3, '#4FA36B'); R(ex + 5, ey + 5, 3, 2, '#4FA36B'); R(ex + 5, ey - 1, 3, 10, 'rgba(20,26,64,.45)'); [[7, -4], [6, -3], [1, 9], [0, 10]].forEach(q => R(ex + q[0], ey + q[1], 2, 1, CH)); }
        }
        const x = M - 31, joy = ph === 'done', top = bot(x, G, { hat: 'grad', arms: 'right', look: 1, eyes: joy ? 'joy' : '' }), w = still || ph !== 'work' ? 0 : Math.floor(T * 7) % 2; R(x + 17, top - 7 + w, 2, 6, WH);
      }
    },
    meet: {
      flood: '#F28BA8', draw() {
        R(0, 0, W, G, '#FBC4D2'); const o = still ? 0 : T * 4; for (let i = -2; i < W / 14 + 2; i++) for (let j = -1; j < G / 12 + 1; j++) if ((i + j) % 2 === 0) { const x = i * 14 + o % 28 - 14, y = j * 12 + 3; R(x, y, 2, 2, '#F9A9BE'); R(x + 3, y, 2, 2, '#F9A9BE'); R(x, y + 1, 5, 2, '#F9A9BE'); R(x + 1, y + 3, 3, 1, '#F9A9BE'); R(x + 2, y + 4, 1, 1, '#F9A9BE'); }
        floor('#F28BA8', '#D96F8E');
        const h = Math.min(42, G - 5), x = M + 4, y = G - h, n = still ? 3 : Math.floor(T * 1.4) % 5; R(x + 2, y + 2, 38, h - 2, '#D96F8E'); R(x, y, 38, h, WH); R(x, y, 38, 6, '#3E6FE0'); R(x + 3, y + 2, 16, 2, WH);
        const rowsN = h < 36 ? 2 : 3; for (let i = 0; i < rowsN; i++) { const ry = y + 9 + i * Math.floor((h - 10) / rowsN), on = i < n; R(x + 4, ry, 7, 7, on ? '#4FA36B' : '#C9D6E6'); if (!on) R(x + 5, ry + 1, 5, 5, WH); else { R(x + 5, ry + 3, 2, 2, WH); R(x + 6, ry + 4, 2, 2, WH); R(x + 8, ry + 2, 2, 2, WH); } R(x + 14, ry + 2, [18, 14, 20][i], 2, '#8FA0AD'); }
        const top = bot(M - 22, G, { arms: 'right', look: 2, eyes: n > 2 ? 'joy' : '' }), w = still ? 0 : Math.floor(T * 5) % 2; R(M - 5, top - 6 + w, 2, 9, '#F6C445'); R(M - 5, top - 8 + w, 2, 2, '#D8344A'); R(M - 5, top + 3 + w, 2, 1, K);
      }
    },
    phone: {
      flood: '#B4461F', draw() {
        R(0, 0, W, G, '#F2A07F'); const o = T * 5; for (let i = -2; i < W / 12 + 2; i++) for (let j = -1; j < G / 12 + 1; j++) if ((i + j) % 2 === 0) R(i * 12 + o % 24 - 12, j * 12, 5, 5, '#F5B197');
        floor('#B4461F', '#96370F');
        const x = M + 6; R(x, G - 48, 38, 48, K); R(x + 2, G - 45, 34, 40, CR); R(x + 16, G - 3, 6, 1, '#5A5650'); bot(x + 19, G - 14, { eyes: 'joy', arms: 'none' }); R(x + 7, G - 11, 24, 4, CO);
        bot(M - 22, G, { arms: 'wave', look: 2 });
      }
    },
    calendar: {
      flood: '#34507F', draw() {
        sky(['#5C7FB8', '#6F93C9', '#86A9D8']); floor('#34507F', '#2A426B'); snow(12, '#DCE9FA');
        const sm = G < 58, k = sm ? 3 : 4, sh = sm ? 27 : 36, x = M + 6, y = sm ? G - 29 : G - 44; R(x + 16, G - 8, 4, 8, '#8A5A2B'); R(x, y, 36, sh, WH); R(x, y, 36, sm ? 8 : 10, '#D8344A'); R(x + 7, y - 3, 3, 6, K); R(x + 26, y - 3, 3, 6, K); R(x + 1, y + sh, 34, 1, '#C9D6E6');
        const m = api.month || 'JAN', d = api.day || '?'; text(m, x + 18 - wide(m) / 2, y + (sm ? 2 : 4), WH); text(d, x + 18 - wide(d, k) / 2, y + (sm ? 10 : 13), K, k);
        bot(M - 20, G, { hat: 'phones', look: 2, arms: api.day ? 'right' : 'wave', eyes: api.day ? 'joy' : '' });
      }
    },
    fireworks: {
      flood: '#E9F0FA', draw() {
        sky(['#141A40', '#1A2252', '#232E68', '#33417F']); stars(26);
        for (let i = 0; i < 4; i++) { const p = (T * .55 + i * .27) % 1, id = Math.floor(T * .55 + i * .27) * 7 + i, x = 10 + rnd(id) * (W - 20), y = 5 + rnd(id + 3) * G * .4, f = PARTY[id % 6]; if (p < .35) R(x, G - (G - y) * (p / .35), 1, 3, '#FFE28A'); else { const r = (p - .35) * 24; c.globalAlpha = Math.max(0, 1 - (p - .35) * 1.4); for (let k = 0; k < 12; k++) R(x + Math.cos(k * .524) * r, y + Math.sin(k * .524) * r + (p - .35) * 6, 2, 2, f); c.globalAlpha = 1; } }
        for (let i = 0; i < Math.ceil(W / 26) + 1; i++) tree(i * 26 + 3, G + 1, 4 + Math.floor(rnd(i + 2) * 4), '#234D5C', '#1C4150');
        floor('#E9F0FA', WH); bot(M, G - (still ? 0 : Math.abs(Math.sin(T * 5)) * 5), { hat: 'santa', arms: 'up', eyes: 'joy' }); snow(20); if (pt() < 4) confetti(60, pt() * 1.1);
      }
    }
  };

  function fit() {
    const r = cv.parentElement.getBoundingClientRect(); S = r.width > 700 ? 6 : r.height < 112 ? 2 : r.height < 160 ? 3 : 4;
    const w = Math.max(60, Math.ceil(r.width / S)), h = Math.max(20, Math.ceil(r.height / S));
    if (w !== W || h !== H || cv.width !== w) { W = cv.width = w; H = cv.height = h; cv.style.width = w * S + 'px'; cv.style.height = h * S + 'px'; }
    G = H - 7; M = Math.floor(W / 2);
  }
  function paint() {
    fit(); c.globalAlpha = 1; (SC[cur] || SC.gift).draw();
    if (wipe) { const p = (T - wipeT) / .5; if (p >= 1) wipe = null; else for (let y = 0, i = 0; y < H; y += 6) for (let x = 0; x < W; x += 6, i++) if (rnd(i + 5) * .75 + (y / H) * .25 > p) c.drawImage(wipe, x, y + wipe.height - H, 6, 6, x, y, 6, 6); }
  }
  function loop(ms) { const n = ms / 1000; T += Math.min(.05, n - last || 0); last = n; paint(); if (!still || game) requestAnimationFrame(loop); }
  api.show = name => { if (!still && cv.width && name !== cur) { wipe = document.createElement('canvas'); wipe.width = cv.width; wipe.height = cv.height; wipe.getContext('2d').drawImage(cv, 0, 0); wipeT = T; } game = null; cur = name; ph = 'ask'; t0 = T; document.documentElement.style.setProperty('--flood', SC[name].flood); if (still) { T = 1; t0 = 0; paint(); } };
  api.play = say => { game = fresh(say); if (still) requestAnimationFrame(loop); };
  api.phase = p => { ph = p; t0 = still ? T - 5 : T; if (still) paint(); };
  api.repaint = () => still && paint();
  api.draw = (name, phase, time, w, h, canvasT0 = 0) => { cur = name; ph = phase; T = time; t0 = canvasT0; paint(); };
  addEventListener('resize', () => paint());
  if (still) { new ResizeObserver(paint).observe(cv.parentElement); T = 1; paint(); } else requestAnimationFrame(loop);
  return api;
})();
