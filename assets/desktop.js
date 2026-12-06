/* Interactive retro desktop for the homepage hero. Everything here is built on demand the first time the computer is powered on. */
(function () {
  'use strict';
  var root = document.getElementById('dsk');
  if (!root) return;
  var screen = root.querySelector('.dsk-screen');
    var bootEl = root.querySelector('.dsk-boot');
  var powerBtn = root.querySelector('.dsk-pwr');
  var liveEl = root.querySelector('.dsk-live');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var state = 'off', os = null, desk, winLayer, taskTasks, startBtn, menu, clockEl, iconBox;
  var wins = {}, zTop = 10, bootTimers = [], clockTimer = 0;
  var PHONE = '561-866-3035';

  /* ---------- helpers ---------- */
  function h(tag, props, kids) {
    var e = document.createElement(tag);
    if (props) {
      for (var k in props) {
        var v = props[k];
        if (v === false || v == null) continue;
        if (k === 'class') e.className = v;
        else if (k === 'text') e.textContent = v;
        else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      }
    }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function svgEl(inner, cls) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    if (cls) s.setAttribute('class', cls);
    s.innerHTML = inner;
    return s;
  }
  function say(msg) { liveEl.textContent = ''; setTimeout(function () { liveEl.textContent = msg; }, 30); }
  function rand(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rand(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem('lcz-' + key); localStorage.setItem('lcz-' + key, String(val)); } catch (e) { return null; }
  }
  var ICON = {
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/>',
    pad: '<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="2"/>',
    term: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mon: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    bug: '<rect x="8" y="7" width="8" height="12" rx="4"/><path d="M9 7a3 3 0 0 1 6 0M4 10l4 2M20 10l-4 2M4 16l4-2M20 16l-4-2M4 21l4-3M20 21l-4-3M12 11v8"/>'
  };

  /* ---------- content ---------- */
  var SERVICES = [
    ['Website Design', 'Modern, easy-to-navigate websites for businesses.', 'websitedesign/'],
    ['Data Recovery', 'Get your lost or deleted files back. Stop using the drive first.', 'data-recovery-company/'],
    ['Digital Marketing', 'Keywords, campaigns and clear reporting.', 'digital-marketing-company/'],
    ['Remote Computer Support', 'Get help from a technician without leaving your chair.', 'remote-computer-support/'],
    ['Computer Repair', 'Fixes for home and business computers.'],
    ['Printer Setup', 'Install and set up printers and copiers.'],
    ['Network Installation', 'Wired and wireless networks done right.'],
    ['Managed Backup', 'Automatic backups so your files are safe.'],
    ['Virus Removal', 'Clean up and protect infected computers.'],
    ['VoIP Phones', 'Business phone systems over the internet.'],
    ['Security Cameras', 'Camera installation and setup.'],
    ['I.T. Audits', 'A review of your technology and risks.']
  ];
  var TIPS = [
    ['Follow the 3-2-1 backup rule', 'Keep 3 copies of your files, on 2 different kinds of storage, with 1 copy somewhere else.'],
    ['Cloud storage is not a backup', 'Sync services copy your mistakes too. Delete a file and it can disappear everywhere.'],
    ['Turn on multi-factor authentication', 'Add it to your email, bank and business accounts. A stolen password is not enough to get in.'],
    ['Install updates', 'Updates fix security holes. Do not put them off for weeks.'],
    ['Lost files? Stop using the drive', 'Do not write over lost or deleted data. Every new file you save can make recovery harder.'],
    ['Use guest Wi-Fi for visitors and smart devices', 'Keep guests and gadgets off the network your work computers use.'],
    ['Be careful with links and attachments', 'If an email feels urgent or odd, call the sender before you click.']
  ];
  var JOKES = [
    'Why did the computer go to the doctor? It had a virus.',
    'There are 10 kinds of people: those who understand binary and those who do not.',
    'Have you tried turning it off and on again?',
    'A SQL query walks into a bar, walks up to two tables and asks: can I join you?',
    'Why do programmers prefer dark mode? Because light attracts bugs.',
    'I would tell you a UDP joke, but you might not get it.'
  ];

  /* ---------- apps ---------- */
  var APPS = {
    services: { title: 'Our Services', build: function (b) {
      b.appendChild(h('p', { class: 'os-p', text: 'Scroll through everything we do.' }));
      var ul = h('ul', { class: 'os-list' });
      SERVICES.forEach(function (s) {
        ul.appendChild(h('li', null, [
          h('span', { class: 'os-li-name', text: s[0] }),
          h('span', { class: 'os-li-desc', text: s[1] }),
          s[2] ? h('a', { href: s[2], 'aria-label': 'Learn more about ' + s[0] }, ['Learn more']) : null
        ]));
      });
      b.appendChild(ul);
      b.appendChild(h('div', { class: 'os-btns' }, [h('a', { class: 'os-btn solid', href: 'contact/#contact-form' }, ['Contact us'])]));
    } },
    tips: { title: 'Tech Tips', build: function (b) {
      b.appendChild(h('p', { class: 'os-p', text: 'Quick tips from our technicians.' }));
      var ul = h('ul', { class: 'os-list' });
      TIPS.forEach(function (t) { ul.appendChild(h('li', null, [h('span', { class: 'os-li-name', text: t[0] }), h('span', { class: 'os-li-desc', text: t[1] })])); });
      b.appendChild(ul);
      b.appendChild(h('div', { class: 'os-btns' }, [h('a', { class: 'os-btn', href: 'tech-news-wpb/' }, ['Read more on Tech News'])]));
    } },
    contact: { title: 'Contact', build: function (b) {
      b.appendChild(h('p', { class: 'os-p', text: 'Call to schedule a remote support session:' }));
      b.appendChild(h('a', { class: 'os-phone', href: 'tel:+15618663035' }, [PHONE]));
      b.appendChild(h('p', { class: 'os-p', text: 'Open 24/7, Monday through Sunday.' }));
      b.appendChild(h('p', { class: 'os-p', text: 'Service areas: Palm Beach and Broward County, plus select locations across the United States.' }));
      b.appendChild(h('div', { class: 'os-btns' }, [
        h('a', { class: 'os-btn solid', href: 'contact/#contact-form' }, ['Send a message']),
        h('a', { class: 'os-btn', href: 'remote-computer-support/' }, ['Remote support'])
      ]));
    } },
    games: { title: 'Game Room', build: gamesApp },
    terminal: { title: 'Terminal', build: terminalApp }
  };

  var DESK_ICONS = [
    { id: 'services', label: 'Services', icon: 'wrench' },
    { id: 'tips', label: 'Tech Tips', icon: 'bulb' },
    { id: 'games', label: 'Games', icon: 'pad' },
    { id: 'terminal', label: 'Terminal', icon: 'term' },
    { id: 'contact', label: 'Contact', icon: 'phone' },
    { href: 'remote-computer-support/', label: 'Remote Support', icon: 'mon' }
  ];

  /* ---------- window manager ---------- */
  function bringFront(w) {
    Object.keys(wins).forEach(function (k) { wins[k].el.classList.remove('active'); wins[k].task.classList.remove('active'); });
    w.el.style.zIndex = ++zTop; w.el.classList.add('active'); w.task.classList.add('active');
  }
  function openApp(id, opener) {
    if (wins[id]) { bringFront(wins[id]); wins[id].el.focus({ preventScroll: true }); return; }
    var app = APPS[id], n = Object.keys(wins).length % 4;
    var tid = 'osw-' + id;
    var closeBtn = h('button', { type: 'button', class: 'os-close', 'aria-label': 'Close ' + app.title }, ['X']);
    var titleBar = h('div', { class: 'os-wtitle' }, [h('h2', { class: 'os-wh2', id: tid, text: app.title }), closeBtn]);
    var body = h('div', { class: 'os-wbody', tabindex: '0', role: 'region', 'aria-label': app.title + ' contents' });
    var el = h('div', { class: 'os-win', role: 'dialog', 'aria-labelledby': tid, tabindex: '-1' }, [titleBar, body]);
    el.style.width = '86%'; el.style.height = '84%'; el.style.left = (6 + n * 3) + '%'; el.style.top = (4 + n * 4) + '%';
    var task = h('button', { type: 'button', class: 'os-tbtn', text: app.title });
    var w = { id: id, el: el, task: task, cleanup: [], opener: opener || null };
    wins[id] = w;
    app.build(body, w);
    winLayer.appendChild(el); taskTasks.appendChild(task);
    bringFront(w); el.focus({ preventScroll: true });
    closeBtn.addEventListener('click', function () { closeApp(id); });
    task.addEventListener('click', function () { bringFront(w); el.focus({ preventScroll: true }); });
    el.addEventListener('pointerdown', function () { if (!el.classList.contains('active')) bringFront(w); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeApp(id); } });
    enableDrag(w, titleBar);
  }
  function closeApp(id) {
    var w = wins[id]; if (!w) return;
    w.cleanup.forEach(function (f) { try { f(); } catch (e) {} });
    w.el.remove(); w.task.remove(); delete wins[id];
    var rest = Object.keys(wins);
    if (rest.length) { var top = wins[rest[rest.length - 1]]; bringFront(top); top.el.focus({ preventScroll: true }); }
    else if (w.opener && w.opener.isConnected) w.opener.focus({ preventScroll: true });
    else if (iconBox) { var f = iconBox.querySelector('button, a'); if (f) f.focus({ preventScroll: true }); }
  }
  function enableDrag(w, bar) {
    bar.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var d = desk.getBoundingClientRect(), r = w.el.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
      bar.setPointerCapture(e.pointerId);
      function move(ev) {
        var x = Math.max(0, Math.min(d.width - r.width, ev.clientX - d.left - ox));
        var y = Math.max(0, Math.min(d.height - r.height, ev.clientY - d.top - oy));
        w.el.style.left = (x / d.width * 100) + '%'; w.el.style.top = (y / d.height * 100) + '%';
      }
      function up() { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); }
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
    });
  }

  /* ---------- the desktop shell ---------- */
  function buildOS() {
    iconBox = h('div', { class: 'os-icons', role: 'group', 'aria-label': 'Desktop icons' });
    DESK_ICONS.forEach(function (d) {
      var inner = [svgEl(ICON[d.icon]), d.label];
      var node;
      if (d.href) node = h('a', { class: 'os-icon', href: d.href }, inner);
      else node = h('button', { type: 'button', class: 'os-icon', onclick: function () { openApp(d.id, node); } }, inner);
      iconBox.appendChild(node);
    });
    winLayer = h('div', { class: 'os-wins' });
    desk = h('div', { class: 'os-desk' }, [iconBox, winLayer]);

    menu = h('ul', { class: 'os-menu', id: 'os-menu', hidden: true });
    DESK_ICONS.forEach(function (d) {
      var item;
      if (d.href) item = h('a', { href: d.href }, [d.label]);
      else item = h('button', { type: 'button', onclick: function () { closeMenu(); openApp(d.id, startBtn); } }, [d.label]);
      menu.appendChild(h('li', null, [item]));
    });
    var off = h('button', { type: 'button', onclick: function () { closeMenu(); powerOff(); } }, ['Shut down']);
    menu.appendChild(h('li', { class: 'sep' }, [off]));

    startBtn = h('button', { type: 'button', class: 'os-start', 'aria-expanded': 'false', 'aria-controls': 'os-menu' }, ['Start']);
    startBtn.addEventListener('click', function () { menu.hidden ? openMenu() : closeMenu(); });
    taskTasks = h('div', { class: 'os-tasks' });
    clockEl = h('span', { class: 'os-clock', 'aria-hidden': 'true' });
    var bar = h('div', { class: 'os-task' }, [startBtn, taskTasks, clockEl, menu]);
    os = h('div', { class: 'os', hidden: true }, [desk, bar]);
    screen.appendChild(os);
    document.addEventListener('click', function (e) { if (!menu.hidden && !e.target.closest('.os-task')) closeMenu(); });
    os.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { closeMenu(); startBtn.focus(); } });
  }
  function openMenu() { menu.hidden = false; startBtn.setAttribute('aria-expanded', 'true'); var f = menu.querySelector('button, a'); if (f) f.focus(); }
  function closeMenu() { menu.hidden = true; startBtn.setAttribute('aria-expanded', 'false'); }
  function tickClock() {
    if (!clockEl) return;
    var d = new Date(), hr = d.getHours() % 12 || 12, m = d.getMinutes();
    clockEl.textContent = hr + ':' + (m < 10 ? '0' : '') + m + (d.getHours() < 12 ? ' AM' : ' PM');
  }

  /* ---------- power ---------- */
  function powerOn() {
    if (state !== 'off') return;
    state = 'booting'; root.setAttribute('data-state', 'booting');
    powerBtn.setAttribute('aria-pressed', 'true');
    say('Computer starting.');
    if (reduce) { finishBoot(); return; }
    bootTimers.push(setTimeout(finishBoot, 3300));
  }
  function finishBoot() {
    if (state !== 'booting') return;
    bootTimers.forEach(clearTimeout); bootTimers = [];
    if (!os) buildOS();
    os.hidden = false; os.classList.remove('os-off');
    state = 'on'; root.setAttribute('data-state', 'on');
    tickClock(); clockTimer = setInterval(tickClock, 30000);
    say('Desktop ready. Icons: Services, Tech Tips, Games, Terminal, Contact and Remote Support. Press Escape to close any window.');
    var first = iconBox.querySelector('button, a'); if (first) first.focus({ preventScroll: true });
  }
  function powerOff() {
    if (state === 'off') return;
    if (state === 'booting') { bootTimers.forEach(clearTimeout); bootTimers = []; state = 'off'; root.setAttribute('data-state', 'off'); powerBtn.setAttribute('aria-pressed', 'false'); return; }
    state = 'off'; say('Computer shutting down.');
    Object.keys(wins).forEach(closeApp);
    clearInterval(clockTimer);
    function done() { os.hidden = true; root.setAttribute('data-state', 'off'); powerBtn.setAttribute('aria-pressed', 'false'); powerBtn.focus({ preventScroll: true }); }
    if (reduce) { done(); return; }
    os.classList.add('os-off'); setTimeout(done, 450);
  }
  powerBtn.addEventListener('click', function () { state === 'off' ? powerOn() : powerOff(); });
  bootEl.addEventListener('click', finishBoot);
  document.addEventListener('keydown', function (e) { if (state === 'booting' && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) { e.preventDefault(); finishBoot(); } });

  /* ---------- Terminal ---------- */
  function terminalApp(body, win) {
    var out = h('div', { class: 't-out', role: 'log', 'aria-live': 'polite', 'aria-label': 'Terminal output' });
    var input = h('input', { class: 't-input', id: 't-in', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    var form = h('form', { class: 't-form' }, [h('label', { for: 't-in' }, ['C:\\>', h('span', { class: 'sr-only' }, [' Type a command'])]), input]);
    body.appendChild(out); body.appendChild(form);
    function line(t, cls) { out.appendChild(h('div', { class: cls || '', text: t })); body.scrollTop = body.scrollHeight; }
    line('LiquidOS Terminal. Type help for a list of commands.');
    var COMMANDS = {
      help: function () { ['help      show this list', 'services  what we do', 'contact   how to reach us', 'hours     when we are open', 'tips      a tech tip', 'joke      a tech joke', 'games     open the game room', 'about     about LiquidComputerz', 'ping      test the connection', 'clear     clear the screen'].forEach(function (l) { line(l); }); },
      services: function () { SERVICES.forEach(function (s) { line('- ' + s[0]); }); },
      contact: function () { line('Phone: ' + PHONE); line('Message: contact/ page on this site'); },
      hours: function () { line('Open 24/7, Monday through Sunday.'); },
      tips: function () { var t = TIPS[rand(TIPS.length)]; line(t[0] + ': ' + t[1]); },
      joke: function () { line(JOKES[rand(JOKES.length)]); },
      games: function () { line('Opening the game room...'); openApp('games'); },
      about: function () { line('LiquidComputerz LLC is an I.T. solutions company serving Palm Beach and Broward County.'); },
      ping: function () { line('Reply from liquidcomputerz.com: time<1ms. We are here.'); },
      whoami: function () { line('A valued customer.'); },
      sudo: function () { line('Nice try.'); },
      clear: function () { out.textContent = ''; }
    };
    COMMANDS.open = COMMANDS.games;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = input.value.trim(); input.value = '';
      if (!raw) return;
      line('C:\\> ' + raw, 'cmd');
      var c = raw.toLowerCase().split(/\s+/)[0];
      if (Object.prototype.hasOwnProperty.call(COMMANDS, c)) COMMANDS[c](); else line("'" + raw.slice(0, 30) + "' is not recognized. Type help.");
    });
    setTimeout(function () { input.focus({ preventScroll: true }); }, 0);
  }

  /* ---------- Games ---------- */
  function gamesApp(body, win) {
    var menuView = h('div', { class: 'g-menu' });
    var GAMES = [
      ['Snake', 'Steer, eat, grow. Go through the edges, but do not bite yourself.', snakeGame],
      ['Virus Buster', 'Squash the viruses before time runs out.', virusGame],
      ['Memory Match', 'Match the pairs in the fewest moves.', memoryGame]
    ];
    function showMenu() {
      stopGame(); body.textContent = '';
      body.appendChild(h('p', { class: 'os-p', text: 'Pick a game.' }));
      var m = h('div', { class: 'g-menu' });
      GAMES.forEach(function (g) {
        var b = h('button', { type: 'button', class: 'g-pick', onclick: function () { start(g, b); } }, [h('span', { class: 'os-li-name', text: g[0] }), h('span', { class: 'os-li-desc', text: g[1] })]);
        m.appendChild(b);
      });
      body.appendChild(m);
    }
    var stop = null;
    function stopGame() { if (stop) { stop(); stop = null; } }
    function start(g, opener) {
      body.textContent = '';
      var back = h('button', { type: 'button', class: 'g-back', onclick: function () { showMenu(); var f = body.querySelector('.g-pick'); if (f) f.focus(); } }, ['Back to games']);
      var bar = h('div', { class: 'g-bar' }, [back]); body.appendChild(bar);
      var wrap = h('div'); body.appendChild(wrap);
      win.el.style.width = '96%'; win.el.style.height = '94%'; win.el.style.left = '2%'; win.el.style.top = '2%';
      stop = g[2](wrap, bar) || null;
      body.scrollTop = 0;
    }
    win.cleanup.push(stopGame);
    showMenu();
  }

  function snakeGame(wrap, bar) {
    var C = 18, R = 12, S = 20;
    var cv = h('canvas', { class: 'g-canvas g-snake', width: C * S, height: R * S, tabindex: '0', role: 'img', 'aria-label': 'Snake game board. Press Start, then steer with the arrow keys or W A S D, or use the buttons below.' });
    var ctx = cv.getContext('2d');
    var status = h('p', { class: 'dsk-live', role: 'status' });
    var over_ = false;
    var scoreEl = h('p', { class: 'g-score' });
    var snake, dir, next, food, timer = null, alive = false, paused = false, score = 0, best = parseInt(store('snake-best') || '0', 10) || 0;
    function speed() { return Math.max(65, 135 - score * 3); }
    function schedule() { clearInterval(timer); timer = setInterval(step, speed()); }
    function reset() { snake = [{ x: 5, y: 6 }, { x: 4, y: 6 }, { x: 3, y: 6 }]; dir = next = { x: 1, y: 0 }; score = 0; placeFood(); draw(); info(); }
    function placeFood() { do { food = { x: rand(C), y: rand(R) }; } while (snake.some(function (s) { return s.x === food.x && s.y === food.y; })); }
    function info() { scoreEl.textContent = 'Score: ' + score + '   Best: ' + best; }
    function step() {
      dir = next;
      var hd = { x: (snake[0].x + dir.x + C) % C, y: (snake[0].y + dir.y + R) % R };
      if (snake.some(function (s) { return s.x === hd.x && s.y === hd.y; })) { return over(); }
      snake.unshift(hd);
      if (hd.x === food.x && hd.y === food.y) { score++; placeFood(); info(); schedule(); } else snake.pop();
      draw();
    }
    function over() {
      clearInterval(timer); alive = false; over_ = true; flash(); 
      if (score > best) { best = score; store('snake-best', best); }
      info(); startBtn.textContent = 'Play again'; startBtn.disabled = false;
      status.textContent = 'Game over. You scored ' + score + '.';
      draw();
    }
    function flash() { cv.style.borderColor = '#f2a93b'; setTimeout(function () { cv.style.borderColor = ''; }, 600); }
    function draw() {
      ctx.fillStyle = '#0b0805'; ctx.fillRect(0, 0, C * S, R * S);
      ctx.fillStyle = 'rgba(230,178,90,.18)';
      for (var i = 0; i < C; i++) for (var j = 0; j < R; j++) ctx.fillRect(i * S + S / 2 - 1, j * S + S / 2 - 1, 2, 2);
      ctx.fillStyle = '#f2a93b'; ctx.fillRect(food.x * S + 4, food.y * S + 4, S - 8, S - 8);
      snake.forEach(function (s, k) { ctx.fillStyle = k === 0 ? '#f1e4c9' : '#e6b25a'; ctx.fillRect(s.x * S + 1, s.y * S + 1, S - 2, S - 2); });
      if (over_) { ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(0, 0, C * S, R * S); ctx.textAlign = 'center'; ctx.fillStyle = '#f2a93b'; ctx.font = '600 34px sans-serif'; ctx.fillText('GAME OVER', C * S / 2, R * S / 2 - 4); ctx.fillStyle = '#f1e4c9'; ctx.font = '18px sans-serif'; ctx.fillText('Score: ' + score, C * S / 2, R * S / 2 + 26); }
    }
    function turn(dx, dy) { if (snake.length > 1 && dx === -dir.x && dy === -dir.y) return; next = { x: dx, y: dy }; }
    function begin() { if (alive) return; over_ = false; reset(); alive = true; paused = false; pauseBtn.textContent = 'Pause'; startBtn.disabled = true; status.textContent = 'Go!'; schedule(); cv.focus({ preventScroll: true }); }
    function togglePause() { if (!alive) return; paused = !paused; if (paused) { clearInterval(timer); status.textContent = 'Paused.'; } else { schedule(); status.textContent = 'Go!'; } pauseBtn.textContent = paused ? 'Resume' : 'Pause'; }
    var KEYS = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };
    cv.addEventListener('keydown', function (e) {
      if (KEYS[e.key]) { e.preventDefault(); if (alive && !paused) turn(KEYS[e.key][0], KEYS[e.key][1]); else if (!alive && !over_) begin(); }
      else if (e.key === ' ' || e.key === 'p' || e.key === 'P' || e.key === 'Enter') { e.preventDefault(); alive ? togglePause() : begin(); }
    });
    var sx = 0, sy = 0;
    cv.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    cv.addEventListener('pointerup', function (e) {
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      if (!alive) { if (!over_) begin(); return; }
      if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0); else turn(0, dy > 0 ? 1 : -1);
    });
    var startBtn = h('button', { type: 'button', class: 'os-btn solid', onclick: begin }, ['Start']);
    var pauseBtn = h('button', { type: 'button', class: 'os-btn', onclick: togglePause }, ['Pause']);
    function pad(label, text, dx, dy) { return h('button', { type: 'button', 'aria-label': label, onclick: function () { if (alive && !paused) turn(dx, dy); else if (!alive && !over_) begin(); } }, [text]); }
    var padEl = h('div', { class: 'g-pad' }, [pad('Left', '\u2190', -1, 0), pad('Up', '\u2191', 0, -1), pad('Down', '\u2193', 0, 1), pad('Right', '\u2192', 1, 0)]);
    bar.appendChild(scoreEl); wrap.appendChild(cv);
    wrap.appendChild(h('div', { class: 'os-btns g-row' }, [startBtn, pauseBtn, padEl])); wrap.appendChild(status);
    reset();
    function vis() { if (document.hidden && alive && !paused) togglePause(); }
    document.addEventListener('visibilitychange', vis);
    return function () { clearInterval(timer); alive = false; document.removeEventListener('visibilitychange', vis); };
  }

  function virusGame(wrap) {
    var N = 12, cells = [], live = -1, score = 0, time = 30, running = false, spawnT = 0, hideT = 0, tickT = 0;
    var best = parseInt(store('virus-best') || '0', 10) || 0;
    var info = h('p', { class: 'g-score' });
    var status = h('p', { class: 'g-status', 'aria-live': 'polite' });
    var grid = h('div', { class: 'vb-grid' });
    for (var i = 0; i < N; i++) (function (i) {
      var b = h('button', { type: 'button', class: 'vb-cell', 'aria-label': 'Empty slot ' + (i + 1) }, [svgEl(ICON.bug)]);
      b.addEventListener('click', function () { hit(i); });
      cells.push(b); grid.appendChild(b);
    })(i);
    function show() { info.textContent = 'Time: ' + time + '   Squashed: ' + score + '   Best: ' + best; }
    function hide() { if (live >= 0) { cells[live].classList.remove('on'); cells[live].setAttribute('aria-label', 'Empty slot ' + (live + 1)); live = -1; } }
    function spawn() {
      if (!running) return;
      hide();
      var idx; do { idx = rand(N); } while (idx === live);
      live = idx; cells[idx].classList.add('on'); cells[idx].setAttribute('aria-label', 'Virus! Slot ' + (idx + 1) + '. Squash it.');
      var life = Math.max(500, 1000 - score * 18);
      hideT = setTimeout(hide, life);
      spawnT = setTimeout(spawn, life * 0.8 + 150 + rand(250));
    }
    function hit(i) {
      if (!running || i !== live) return;
      score++; var c = cells[i]; hide(); c.classList.add('hit'); setTimeout(function () { c.classList.remove('hit'); }, 120); show();
    }
    function end() {
      running = false; clearTimeout(spawnT); clearTimeout(hideT); clearInterval(tickT); hide();
      if (score > best) { best = score; store('virus-best', best); }
      show(); startBtn.disabled = false; startBtn.textContent = 'Play again';
      status.textContent = "Time's up! You squashed " + score + (score === 1 ? ' virus.' : ' viruses.');
    }
    function begin() {
      if (running) return; score = 0; time = 30; running = true; startBtn.disabled = true; status.textContent = 'Go!'; show();
      spawnT = setTimeout(spawn, 300);
      tickT = setInterval(function () { time--; show(); if (time <= 0) end(); }, 1000);
    }
    var startBtn = h('button', { type: 'button', class: 'os-btn solid', onclick: begin }, ['Start']);
    wrap.appendChild(info); wrap.appendChild(grid); wrap.appendChild(h('div', { class: 'os-btns' }, [startBtn])); wrap.appendChild(status);
    show();
    return function () { running = false; clearTimeout(spawnT); clearTimeout(hideT); clearInterval(tickT); };
  }

  function memoryGame(wrap) {
    var WORDS = ['Wi-Fi', 'Backup', 'Server', 'Printer', 'Laptop', 'Phone'];
    var best = parseInt(store('memory-best') || '0', 10) || 0, deck, cards, first = null, lock = false, moves = 0, matched = 0, t = 0;
    var info = h('p', { class: 'g-score' }), status = h('p', { class: 'g-status', 'aria-live': 'polite' }), grid = h('div', { class: 'mm-grid' });
    function show() { info.textContent = 'Moves: ' + moves + '   Best: ' + (best || '-'); }
    function label(i) { var c = cards[i]; return 'Card ' + (i + 1) + ', ' + (c.up || c.done ? deck[i] + (c.done ? ', matched' : '') : 'face down'); }
    function paint(i) { var c = cards[i]; c.el.textContent = (c.up || c.done) ? deck[i] : '?'; c.el.className = 'mm-card' + (c.done ? ' done' : c.up ? ' up' : ''); c.el.setAttribute('aria-label', label(i)); }
    function flip(i) {
      var c = cards[i]; if (lock || c.up || c.done) return;
      c.up = true; paint(i);
      if (first === null) { first = i; return; }
      moves++; show();
      var a = first; first = null;
      if (deck[a] === deck[i]) {
        cards[a].done = cards[i].done = true; cards[a].up = cards[i].up = false; paint(a); paint(i); matched++;
        if (matched === WORDS.length) {
          if (!best || moves < best) { best = moves; store('memory-best', best); }
          show(); status.textContent = 'You matched every pair in ' + moves + ' moves!';
        } else status.textContent = 'Match!';
      } else {
        lock = true; status.textContent = 'No match.';
        t = setTimeout(function () { cards[a].up = cards[i].up = false; paint(a); paint(i); lock = false; }, 800);
      }
    }
    function deal() {
      clearTimeout(t); lock = false; first = null; moves = 0; matched = 0; grid.textContent = ''; cards = [];
      deck = shuffle(WORDS.concat(WORDS));
      deck.forEach(function (w, i) { var b = h('button', { type: 'button', class: 'mm-card' }, ['?']); b.addEventListener('click', function () { flip(i); }); cards.push({ el: b, up: false, done: false }); grid.appendChild(b); paint(i); });
      status.textContent = 'Find the matching pairs.'; show();
    }
    wrap.appendChild(info); wrap.appendChild(grid); wrap.appendChild(h('div', { class: 'os-btns' }, [h('button', { type: 'button', class: 'os-btn', onclick: deal }, ['Shuffle again'])])); wrap.appendChild(status);
    deal();
    return function () { clearTimeout(t); };
  }
})();
