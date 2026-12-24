'use strict';
{
  const $ = s => document.querySelector(s);
  const main = $('#main'), go = $('#go'), back = $('#back'), skip = $('#skip'), stage = $('#stage'), say = $('#say');
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  const STAR = '<svg class="star" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1v14M2 4.5l12 7M14 4.5l-12 7"/></svg>';
  const ICON = {
    photo: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2h6v2h4v10H1V4h4zM6 7v4h4V7z" fill-rule="evenodd"/></svg>',
    voice: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 1h4v8H6zM3 7h2v3h6V7h2v5H9v2h2v1H5v-1h2v-2H3z"/></svg>'
  };
  const rows = (...a) => '<ul class="rows">' + a.map(r => Array.isArray(r) ? `<li style="--d:${r[0]}">${r[1]}</li>` : `<li>${r}</li>`).join('') + '</ul>';
  const table = (cls, a) => `<table class="tab ${cls}">` + a.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('') + '</table>';
  const TONE = [
    'Hi Mike, hope you had a good holiday. When do you think you\'ll be back to finish the bathroom? A rough date is fine.',
    'Hi Mike, the bathroom was due December 4 and I haven\'t heard from you. Please send me a finish date by Friday.',
    'Mike, we have been brushing our teeth in the kitchen for three weeks. Send me a finish date by 5 tomorrow, or I\'m hiring someone else.'
  ];

  const S = [
    { type: 'cover', scene: 'gift' },
    { scene: 'fridge', h: 'Dinner from whatever\'s in the fridge', chip: ['photo', 'Photo of your fridge'], ask: '30 minutes, two of us, one hates mushrooms. What can I make?', busy: 'Peeking in the fridge',
      out: '<h2>One pan lemon chicken</h2>' + rows('Uses the chicken, both peppers and half a lemon', '25 minutes, no mushrooms') + '<p class="note">Also, that milk expired on Sunday.</p>' },
    { scene: 'sleuth', h: 'Is this text a scam?', chip: ['photo', 'Screenshot of the text'], ask: 'It says I owe $2.99 or my parcel goes back. I am waiting for a parcel. Is it real?', busy: 'Checking the link',
      out: '<h2>Very likely a scam. Don\'t tap it.</h2>' + rows('The link isn\'t the post office\'s website', 'The tiny fee is how they get your card number') + '<p class="note">To be sure, go to the post office\'s own site and type in your tracking number.</p>' },
    { scene: 'gym', h: 'A workout that\'s easy on a bad knee', ask: '25 minutes, two 15 lb dumbbells. No lunges, no jumping.', busy: 'Working around the knee',
      out: table('', [['Warm up', '4 min'], ['Glute bridges', '3 x 12'], ['Floor press', '3 x 10'], ['One arm rows', '3 x 10 a side'], ['Seated shoulder press', '3 x 10']]) + '<p class="note">Too easy? Tell it, and next week gets harder.</p>' },
    { scene: 'inbox', h: 'What did I miss in my email?', badge: 'Gmail connected', ask: 'I haven\'t looked since Monday. What actually needs me?', busy: 'Reading 214 emails',
      out: '<h2>Three things.</h2>' + rows(['#F0606F', 'The dentist wants to move you to Thursday'], ['#F6C445', 'Hydro bill, $86, due Friday'], ['#6FCF97', 'Your sister: are you in for the cottage?']) + '<p class="note">The other 211 can wait. Want me to draft the replies?</p>' },
    { scene: 'book', h: 'Get the family stories written down', chip: ['voice', 'Said out loud'], ask: 'I\'m going to tell you how we met. Ask me questions, then write it up.', busy: 'Listening',
      out: '<div class="page"><b>Chapter 1: The wrong bus</b>I was only on it because I\'d missed mine. He was in my seat, and he would not move.</div>' + '<p>Next question: what did you say to him?</p><p class="note">All your own words, ready to print.</p>' },
    { scene: 'balance', h: 'Pizza night while losing weight', ask: 'Trying to lose 10 lbs. Had eggs, then a turkey sandwich. It\'s pizza night.', busy: 'Doing the math',
      out: '<h2>Two slices and a salad fits.</h2><div class="meter" role="img" aria-label="1,590 of 1,800 calories"><i style="--w:17.8%;background:#6FC3B2"></i><i style="--w:28.9%;background:#F6C445"></i><i style="--w:41.6%;background:#E08A6B"></i></div>' + table('', [['Eggs', '320'], ['Sandwich', '520'], ['Pizza and salad', '750'], ['Left for today', '210']]) + '<p class="note">Tell it what you eat and it keeps a rough count.</p>' },
    { scene: 'train', h: 'Plan a trip around your real calendar', badge: 'Calendar connected', ask: 'Find us a free weekend before spring. Under 3 hours from Toronto, not many stairs.', busy: 'Looking for a gap',
      out: '<h2>February 26 to 28 is clear.</h2>' + table('days', [['Fri', 'Drive to Prince Edward County, ground floor room'], ['Sat', 'Two wineries, a long lunch, a nap'], ['Sun', 'Breakfast in Picton, home by 4']]) + '<p class="note">It asks before it books or changes anything.</p>' },
    { scene: 'washer', h: 'The dishwasher died. Where\'s the warranty?', badge: 'Gmail connected', chip: ['photo', 'Photo of the blinking light'], ask: 'It says E24 and it\'s full of water. Did we get a warranty?', busy: 'Digging through receipts',
      out: '<h2>Covered until October 2027.</h2>' + rows('Found the receipt in your email', 'E24 usually means it can\'t drain. Clean the filter first.', 'Still stuck? The email to the store is written. You press send.') },
    { scene: 'letter', h: 'Write the email you\'ve been avoiding', ask: 'The contractor is three weeks late and won\'t call back. Write to him.', busy: 'Choosing words',
      out: '<div class="tone" role="group" aria-label="How should it sound?"><button type="button" data-tone="0" aria-pressed="true">Gentle</button><button type="button" data-tone="1" aria-pressed="false">Firm</button><button type="button" data-tone="2" aria-pressed="false">Fed up</button></div>' + `<div class="page mail" id="mail">${TONE[0]}</div>` },
    { scene: 'morning', h: 'A note for you every morning', badge: 'Runs by itself', ask: 'Every weekday at 7: my plans, anything urgent in email, and do I need boots.', busy: 'Setting it up',
      out: '<h2>Good morning. It\'s 7:00.</h2>' + rows('Dentist at 3:30, leave by 3:00', 'Your sister needs a yes or no about Sunday', 'Snow from noon. Wear the boots.') + '<p class="note">You ask once. It shows up every weekday.</p>' },
    { scene: 'arcade', h: 'It can even make you a game', ask: 'Grandma catches falling meatballs in a pot. The dog tries to steal them.', busy: 'Building the game', game: true,
      out: '<h2 id="score">Drag her left and right.</h2><p class="note">This one really works. Describe a game or a little app, try it, then ask for changes.</p>' },
    { scene: 'show', h: 'Host a family game show', ask: 'Make a Family Feud style game about Christmas. Two teams, big buttons.', busy: 'Surveying 100 elves', feud: true,
      out: '<h2 id="q">Name something people run out of at Christmas.</h2><div class="feud">' + [['Tape', 38], ['Batteries', 27], ['Patience', 19], ['Milk', 9]].map((a, i) => `<button type="button" data-tile="${a[1]}" aria-label="Answer ${i + 1}, hidden"><i>${i + 1}</i><span>${a[0]}<b>${a[1]}</b></span></button>`).join('') + '</div><p class="note">Guess out loud, then tap to check.</p>' },
    { type: 'games', scene: 'show' },
    { type: 'start', scene: 'phone' },
    { type: 'meet', scene: 'meet' },
    { type: 'picks', scene: 'stage' },
    { type: 'book', scene: 'calendar' },
    { type: 'booked', scene: 'fireworks' }
  ];
  const BOOK = S.findIndex(s => s.type === 'book'), START = S.findIndex(s => s.type === 'start');

  const PICK = [
    ['Cooking', 'chef', 'Plan a dinner from turkey leftovers. Ask me what else is in the house and how many are eating.'],
    ['Getting fit', 'band', 'Make me a 20 minute routine I can do at home. Ask about injuries and equipment first.'],
    ['Travel', 'sun', 'I want a weekend away by car. Ask me five questions, then give me three ideas.'],
    ['Family stories', 'specs', 'Interview me about Christmas when I was a kid, one question at a time. When I say stop, write it up in my own words.'],
    ['Bills', 'hard', 'Help me lower my phone bill. Ask what I pay and what I use, then write what I should say when I call.'],
    ['Garden', 'sun', 'Plan a small garden for me this spring. Ask where I live, how much sun I get and what I like to eat.'],
    ['Movies and books', 'beret', 'Ask me for three movies I love, then pick one for all of us to watch tonight.'],
    ['Fixing things', 'hard', 'Something at home is broken. Ask me questions one at a time, then tell me if I can fix it myself.'],
    ['Kids', 'party', 'Write a 4 minute bedtime story about a garbage truck and a dog named Biscuit.'],
    ['Learning', 'grad', 'Teach me ten Italian phrases for a trip. Quiz me one at a time.'],
    ['Settling arguments', 'crown', 'Be a very serious judge. In the dishwasher, forks up or forks down? Hear both sides, then rule.'],
    ['Work', 'cap', 'I have a hard email to write. Ask who it\'s for and what I need, then draft it.']
  ];
  const TOPIC = ['Christmas movies', 'Our family', 'The 1980s', 'Hockey', 'Food'];
  const gamePrompt = t => `Build me an HTML game I can play on my phone or iPad, like Family Feud, all about ${t === 'Our family' ? 'our family' : t === 'The 1980s' ? 'the 1980s' : t.toLowerCase().replace('christmas', 'Christmas')}. Two teams, big buttons, tap to reveal the answers, points and three strikes.` + (t === 'Our family' ? ' First ask me ten questions about us so the answers are real.' : '');
  const MEET = 'Hi Claude, I\'m new here. Get to know me with 12 multiple choice questions, a few at a time, so I can tap instead of type. Let me pick more than one, add my own, or skip. Ask how I spend my days, who\'s in my life, what I\'m into, food, health, travel, and what I wish took less time. Then show me a short profile, fix what\'s wrong, and save it to your memory. Finish with five things you can help me with.';

  /* ---------- state ---------- */
  let store = {}; try { store = JSON.parse(localStorage.getItem('gift') || '{}'); } catch { /* private mode */ }
  const save = () => { try { localStorage.setItem('gift', JSON.stringify(store)); } catch { /* private mode */ } };
  let at = 0, phase = 'ask', timers = [], typing = 0, picks = new Set((store.picks || []).filter(n => n < PICK.length)), topic = 0, score = 0, day = '', time = '', open = null, live = false, sending = false, moving = '';
  const later = (f, ms) => timers.push(setTimeout(f, quick ? 0 : ms));
  const calm = () => { timers.forEach(clearTimeout); timers = []; clearInterval(typing); };

  $('#bars').innerHTML = S.map(() => '<i></i>').join('');
  const dark = hex => { const n = parseInt(hex.trim().slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255) < .22; };
  const button = (label, nudge = false, off = false) => { go.textContent = label; go.classList.toggle('nudge', nudge); go.disabled = off; };

  function show(n, pop) {
    const from = at; calm(); at = Math.max(0, Math.min(S.length - 1, n)); phase = 'ask';
    if (!pop) history[at > from ? 'pushState' : 'replaceState']({ at, pushed: at > from }, '');
    const s = S[at]; PX.show(s.scene); stage.classList.remove('play');
    const root = document.documentElement.style, d = dark(getComputedStyle(document.documentElement).getPropertyValue('--flood'));
    root.setProperty('--ink', d ? '#FFFFFF' : '#1F1E1D'); root.setProperty('--paper', d ? '#1F1E1D' : '#FFFFFF');
    document.querySelectorAll('#bars i').forEach((b, i) => b.classList.toggle('on', i <= at));
    back.hidden = at === 0; skip.hidden = at < 1 || at >= BOOK; skip.firstChild.textContent = at < START ? 'Skip to setup' : 'Book a time'; score = 0; PX.open = 0;
    main.className = ''; void main.offsetWidth; main.className = 'enter' + (s.type === 'cover' || s.type === 'booked' ? ' big' : '');
    (VIEW[s.type] || VIEW.demo)(s); main.scrollTop = 0; main.focus({ preventScroll: true });
  }

  /* ---------- screens ---------- */
  const clip = (t, big = false) => `<div${big ? ' class="big-clip"' : ''}><span>${esc(t)}</span><button type="button" data-copy>${big ? 'Copy this' : 'Copy'}</button></div>`;
  const PASTE = '<p class="hint">Then <a href="https://claude.ai/new" target="_blank" rel="noopener">open Claude</a>, hold your finger in the message box and tap Paste.</p>';
  const VIEW = {
    games() {
      main.innerHTML = '<h1>Make one for tonight</h1><p class="lead">Pick a topic and Claude builds the game. Play it on a phone or pass around an iPad.</p><div class="picks">' + TOPIC.map((t, n) => `<button type="button" data-topic="${n}" aria-pressed="${n === topic}">${t}</button>`).join('') + '</div><div class="try">' + clip(gamePrompt(TOPIC[topic]), true) + '</div>' + PASTE;
      button('Next');
    },
    meet() {
      main.innerHTML = '<h1>First, let it get to know you</h1><p class="lead">Paste this in. It asks questions, you tap the answers, and it remembers them.</p><div class="try">' + clip(MEET, true) + '</div>' + PASTE;
      button('Next');
    },
    cover() {
      main.innerHTML = '<h1>This one\'s for you.</h1><p class="lead">Tap the box.</p>'; button('Open it', true);
    },
    demo(s) {
      const chars = [...s.ask];
      main.innerHTML = `<h1>${s.h}</h1><section class="term" id="term"><div class="bar">You ask${s.badge ? `<b>${s.badge}</b>` : ''}</div>` +
        `<div class="ask"><span aria-hidden="true">&gt;</span><div>${s.chip ? `<div class="chip">${ICON[s.chip[0]]}${s.chip[1]}</div>` : ''}<p aria-label="${esc(s.ask)}"><span class="on"></span><i class="cur"></i><span class="off">${esc(s.ask)}</span></p></div></div>` +
        `<div class="busy">${STAR}${s.busy}...</div><div class="out"><div><div class="res"><div class="by">${STAR}Claude</div>${s.out}</div></div></div></section>`;
      main.querySelectorAll('.res > *').forEach((e, i) => e.style.setProperty('--i', i));
      const out = main.querySelector('.out'); out.inert = true;
      button(at === 1 ? 'Send it' : 'Show the answer');
      const on = main.querySelector('.on'), off = main.querySelector('.off'); let i = 0;
      const put = k => { on.textContent = chars.slice(0, k).join(''); off.textContent = chars.slice(k).join(''); };
      const typed = () => { clearInterval(typing); put(chars.length); if (at === 1) go.classList.add('nudge'); else later(work, 420); };
      if (quick) { put(chars.length); if (at !== 1) work(); return; }
      later(() => { typing = setInterval(() => { i += 1; put(i); if (i >= chars.length) typed(); }, 21); }, 420);
      VIEW.full = () => put(chars.length);
    },
    picks() {
      if (phase === 'done') {
        const list = [...picks]; main.innerHTML = `<h1>Try ${list.length > 1 ? 'these' : 'this'} tonight</h1><div class="try">` + list.map(n => clip(PICK[n][2])).join('') + '</div><p class="hint">' + PASTE.slice(PASTE.indexOf('>') + 1);
        button('Next'); return;
      }
      main.innerHTML = '<h1>What sounds like you?</h1><p class="lead">Pick up to three and I\'ll give you something to try.</p><div class="picks">' + PICK.map((p, n) => `<button type="button" data-pick="${n}" aria-pressed="${picks.has(n)}">${p[0]}</button>`).join('') + '</div>';
      button(picks.size ? 'Show me what to try' : 'Pick at least one', false, !picks.size);
    },
    start() {
      main.innerHTML = '<h1>Get it on your phone</h1><ol class="steps">' +
        '<li><div>Download Claude. The app is free.<div class="stores"><a href="https://apps.apple.com/ca/app/claude-by-anthropic/id6473753684" target="_blank" rel="noopener">iPhone</a><a href="https://play.google.com/store/apps/details?id=com.anthropic.claude" target="_blank" rel="noopener">Android</a></div></div></li>' +
        '<li><div>Sign up with your email and cell number. It\'s for adults, 18 and up.</div></li><li><div>Don\'t tap Upgrade. The paid version is my present, so I\'ll do that part with you.</div></li></ol>' +
        '<p class="fine">It can get things wrong, so double-check anything about health, money or the law. Never give it a password.</p>';
      button('Next');
    },
    book() { drawBooking(); if (!open) loadOpen(); },
    booked() {
      const b = store.booked; if (!b) return show(BOOK);
      const when = `${long(b.day)} at ${clock(b.time)}`;
      main.innerHTML = b.live
        ? `<h1>See you then.</h1><p class="lead"><b>${when}</b>, Toronto time. An invitation with the video link is on its way to ${esc(b.email)}.</p><p class="lead">Until then, play with it. You can't break anything.</p>`
        : `<h1>Text me to confirm.</h1><p class="lead">You picked <b>${when}</b>. Send me the text and I'll put it in my calendar and send you the video link.</p>`;
      main.innerHTML += '<div class="links">' + (b.live ? '' : '<button type="button" data-text>Text it to Hayden</button>') + `<a href="${gcal(b)}" target="_blank" rel="noopener">Add to Google Calendar</a><button type="button" data-change>Pick another time</button></div>`;
      button('Watch it again');
    }
  };

  /* ---------- moving through a demo ---------- */
  function work() {
    if (phase !== 'ask') return; calm(); phase = 'work'; if (VIEW.full) VIEW.full(); const c = main.querySelector('.cur'); if (c) c.remove();
    $('#term').classList.add('work'); PX.phase('work'); go.classList.remove('nudge'); button('Show the answer'); later(finish, 1700);
  }
  function finish() {
    calm(); phase = 'done'; const s = S[at], t = $('#term'); if (VIEW.full) VIEW.full(); const c = main.querySelector('.cur'); if (c) c.remove();
    t.classList.remove('work'); t.classList.add('done'); main.querySelector('.out').inert = false; PX.tone = 0; PX.phase('done'); button('Next');
    say.textContent = main.querySelector('.res').innerText;
    if (s.game) { stage.classList.add('play'); PX.play(n => { const e = $('#score'); if (e) e.textContent = n; }); }
    later(() => { main.scrollTo({ top: main.scrollHeight, behavior: quick ? 'auto' : 'smooth' }); }, 480);
  }
  function next() {
    const s = S[at];
    if (s.type === 'cover') { if (phase === 'ask') return unwrap(); return show(at + 1); }
    if (s.type === 'picks') { if (phase === 'ask' && picks.size) { phase = 'done'; main.className = ''; void main.offsetWidth; main.className = 'enter'; VIEW.picks(); return; } return show(at + 1); }
    if (s.type === 'book') return book();
    if (s.type === 'booked') return show(0);
    if (!s.type && phase === 'ask') return at === 1 ? work() : finish();
    if (!s.type && phase === 'work') return finish();
    show(at + 1);
  }
  function prev() { if (S[at].type === 'picks' && phase === 'done') return show(at); if (at && history.state && history.state.at === at && history.state.pushed) return history.back(); show(at - 1); }
  function unwrap() {
    phase = 'done'; PX.phase('done');
    main.className = 'big'; void main.offsetWidth; main.className = 'big enter';
    main.innerHTML = '<h1>A free year of Claude Pro!</h1><p class="lead">Claude is an AI you talk to like a person. I use it every day, so I\'m paying for your first year, and I\'ll set it up with you on video. Here\'s some of what it can do.</p><p class="sig">Hayden</p>'; button('Show me');
  }

  /* ---------- booking: Toronto time, January and February 2027 ---------- */
  const pad = n => String(n).padStart(2, '0');
  const utc = d => { const [y, m, q] = d.split('-').map(Number); return new Date(Date.UTC(y, m - 1, q)); };
  const fmt = (d, o) => new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC', ...o }).format(utc(d)).replace('.', '');
  const long = d => fmt(d, { weekday: 'long', month: 'long', day: 'numeric' });
  const clock = t => { const h = +t.slice(0, 2); return `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`; };
  const HOURS = { 5: [13, 14, 15, 16], 6: [10, 11, 12, 13, 14, 15, 16], 0: [10, 11, 12, 13, 14, 15, 16], 1: [18, 19, 20] };
  function offered() {
    const out = [], end = Date.UTC(2027, 1, 28), now = Date.now();
    for (let t = Date.UTC(2027, 0, 2); t <= end; t += 864e5) { const d = new Date(t), key = d.toISOString().slice(0, 10); (HOURS[d.getUTCDay()] || []).forEach(h => { if (t + (h + 5) * 36e5 > now + 36e5) out.push(`${key}T${pad(h)}:00`); }); }
    return out;
  }
  async function call(opts) {
    const stop = new AbortController(), k = setTimeout(() => stop.abort(), 20000);
    try { const r = await fetch(window.BOOKING_URL, { redirect: 'follow', signal: stop.signal, ...opts }); return await r.json(); } finally { clearTimeout(k); }
  }
  async function loadOpen() {
    if (!window.BOOKING_URL) { open = offered(); live = false; if (S[at].type === 'book') drawBooking(); return; }
    try { const r = await call({}); if (!r.ok || !Array.isArray(r.slots)) throw 0; open = r.slots; live = true; } catch { open = offered(); live = false; }
    if (S[at].type === 'book') drawBooking();
  }
  function drawBooking(err = '') {
    if (S[at].type !== 'book') return;
    const strip = main.querySelector('.days'), x = strip ? strip.scrollLeft : 0, y = main.scrollTop;
    if (!open) { main.innerHTML = '<h1>Pick a time with me</h1><p class="lead">Checking my calendar...</p>'; button('Book it', false, true); return; }
    const days = [...new Set(open.map(s => s.slice(0, 10)))]; if (day && !days.includes(day)) day = time = ''; if (time && !open.includes(`${day}T${time}`)) time = '';
    PX.month = day ? fmt(day, { month: 'short' }).toUpperCase().slice(0, 3) : ''; PX.day = day ? String(+day.slice(8)) : ''; PX.repaint();
    const away = Intl.DateTimeFormat().resolvedOptions().timeZone !== 'America/Toronto';
    main.innerHTML = '<h1>Pick a time with me</h1><p class="lead">One hour on video. We\'ll set up the things you liked, and connect your Gmail or Outlook if you want.</p>' +
      '<div class="days" role="group" aria-label="Day">' + days.map(d => `<button type="button" data-day="${d}" aria-pressed="${d === day}" aria-label="${long(d)}">${fmt(d, { weekday: 'short' })}<b>${+d.slice(8)}</b>${fmt(d, { month: 'short' })}</button>`).join('') + '</div>' +
      (day ? '<div class="times" role="group" aria-label="Time">' + open.filter(s => s.startsWith(day)).map(s => { const t = s.slice(11); return `<button type="button" data-time="${t}" aria-pressed="${t === time}">${clock(t)}</button>`; }).join('') + '</div>' : '') +
      (time ? `<div class="who${live ? ' two' : ''}"><label>Your name<input id="name" autocomplete="given-name" maxlength="60" value="${esc(store.name || '')}"></label>${live ? `<label>Email<input id="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" maxlength="120" value="${esc(store.email || '')}"></label>` : ''}</div>` : '') +
      `<p class="err" role="alert">${err}</p>` + (away && day ? '<p class="hint">Times are Toronto time.</p>' : '');
    const s2 = main.querySelector('.days'); if (strip) { s2.scrollLeft = x; main.scrollTop = y; } else { const on = s2.querySelector('[aria-pressed=true]'); if (on) s2.scrollLeft = on.offsetLeft - s2.offsetLeft - (s2.clientWidth - on.offsetWidth) / 2; }
    button(!day ? 'Pick a day' : !time ? 'Pick a time' : `${live ? 'Book' : 'Choose'} ${fmt(day, { weekday: 'short', month: 'short', day: 'numeric' })}, ${clock(time)}`, false, !time);
  }
  const fail = m => { const e = main.querySelector('.err'); if (e) { e.textContent = m; e.scrollIntoView({ block: 'nearest' }); } };
  async function book() {
    if (sending || !time) return;
    const name = ($('#name').value || '').trim(), email = live ? $('#email').value.trim() : '';
    if (!name) { fail('Add your name so I know who it is.'); $('#name').focus(); return; }
    if (live && !/^\S+@\S+\.\S{2,}$/.test(email)) { fail('That email doesn\'t look right. I need it to send you the video link.'); $('#email').focus(); return; }
    store.name = name; store.email = email || store.email || ''; save();
    const b = { day, time, name, email, live };
    if (!live) { store.booked = b; save(); show(BOOK + 1); return; }
    sending = true; button('Booking...', false, true);
    try {
      const r = await call({ method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ slot: `${day}T${time}`, name, email, was: moving, likes: [...picks].map(n => PICK[n][0]) }) });
      if (r.ok) { moving = ''; store.booked = b; save(); open = null; show(BOOK + 1); }
      else if (r.error === 'taken') { open = r.slots || open.filter(s => s !== `${day}T${time}`); time = ''; drawBooking('Someone just took that one. Pick another time.'); }
      else { drawBooking(); fail(r.message || 'That didn\'t go through. Try again, or text me the time.'); }
    } catch { drawBooking(); fail('I couldn\'t tell if that went through. Check your email for an invitation before you try again.'); }
    sending = false;
  }
  const stamp = (b, add) => { const [y, m, d] = b.day.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, +b.time.slice(0, 2) + 5 + add)).toISOString().replace(/[-:]|\.\d+/g, ''); };
  const gcal = b => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Claude setup with Hayden') + `&dates=${stamp(b, 0)}/${stamp(b, 1)}`;
  async function textIt() {
    const b = store.booked, likes = [...picks].map(n => PICK[n][0].toLowerCase()).join(', '), msg = `Hi Hayden, it's ${b.name}. Can we do my Claude setup on ${long(b.day)} at ${clock(b.time)}?` + (likes ? ` I picked: ${likes}.` : '');
    if (navigator.share) { try { await navigator.share({ text: msg }); return; } catch (e) { if (e.name === 'AbortError' || e.name === 'InvalidStateError') return; } }
    location.href = 'sms:?&body=' + encodeURIComponent(msg);
  }

  /* ---------- input ---------- */
  let tapped = -1e9; go.addEventListener('click', e => { if (e.timeStamp - tapped < 420) return; tapped = e.timeStamp; next(); }); back.addEventListener('click', prev); skip.addEventListener('click', () => show(at < START ? START : BOOK));
  main.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tone) { PX.tone = +d.tone; PX.phase('done'); main.querySelectorAll('[data-tone]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#mail').textContent = TONE[+d.tone]; }
    else if (d.pick) { const n = +d.pick; if (picks.has(n)) picks.delete(n); else { if (picks.size > 2) picks.delete([...picks][0]); picks.add(n); PX.hat = PICK[n][1]; PX.phase('done'); } store.picks = [...picks]; save(); main.querySelectorAll('[data-pick]').forEach(x => x.setAttribute('aria-pressed', picks.has(+x.dataset.pick))); button(picks.size ? 'Show me what to try' : 'Pick at least one', false, !picks.size); }
    else if (d.topic) { topic = +d.topic; main.querySelectorAll('[data-topic]').forEach(x => x.setAttribute('aria-pressed', x === b)); main.querySelector('.try span').textContent = gamePrompt(TOPIC[topic]); PX.phase('done'); }
    else if (d.tile) { if (b.classList.contains('up')) return; b.classList.add('up'); b.setAttribute('aria-label', b.querySelector('span').firstChild.textContent + ', ' + d.tile); score += +d.tile; PX.open += 1; PX.phase('done'); const all = PX.open === 4; $('#q').textContent = all ? `All four! That's ${score} points.` : `${score} points. Keep guessing.`; }
    else if ('copy' in d) { const t = b.previousElementSibling.textContent, was = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected'; const h = main.querySelector('.hint'); if (h) h.textContent = 'Press and hold the highlighted words, then tap Copy.'; } setTimeout(() => { b.textContent = was === 'Copied' || was === 'Selected' ? 'Copy' : was; }, 1800); }
    else if (d.day) { day = d.day; if (!open.includes(`${day}T${time}`)) time = ''; keep(); drawBooking(); refocus(`[data-day="${day}"]`); }
    else if (d.time) { time = d.time; keep(); drawBooking(); refocus(`[data-time="${time}"]`); later(() => main.scrollTo({ top: main.scrollHeight, behavior: 'smooth' }), 60); }
    else if ('text' in d) textIt();
    else if ('change' in d) { const o = store.booked; moving = o && o.live ? `${o.day}T${o.time}` : ''; open = null; show(BOOK); }
  });
  const keep = () => { if ($('#name')) store.name = $('#name').value; if ($('#email')) store.email = $('#email').value; save(); };
  const refocus = q => { const x = main.querySelector(q); if (x) x.focus({ preventScroll: true }); };
  main.addEventListener('input', () => { const e = main.querySelector('.err'); if (e) e.textContent = ''; });
  main.addEventListener('scroll', () => main.classList.toggle('under', main.scrollTop > 4), { passive: true });
  main.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) book(); });
  addEventListener('keydown', e => { if (e.target.matches('input')) return; if (e.key === 'ArrowRight' && !go.disabled && S[at].type !== 'booked') next(); if (e.key === 'ArrowLeft') { if (at) prev(); } });
  stage.addEventListener('click', () => { if (at === 0 && phase === 'ask') next(); });
  let sx = null, sy = 0;
  addEventListener('touchstart', e => { sx = S[at].game || S[at].feud || e.target.closest('.days, .play, input, header, footer') ? null : e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * .7) return; if (dx < 0 && !go.disabled && S[at].type !== 'book' && S[at].type !== 'booked') next(); if (dx > 0 && at) prev(); }, { passive: true });

  window.GIFT = { show, next, S, get at() { return at; }, get phase() { return phase; } };
  addEventListener('popstate', e => show(e.state ? e.state.at : 0, true));
  show(history.state && history.state.at ? history.state.at : location.hash === '#book' ? BOOK : 0, true);
}
