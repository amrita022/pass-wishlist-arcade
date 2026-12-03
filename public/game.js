// Mini Arcade: a games menu plus seven tiny pixel games in #gameModal.
// Best scores are kept in localStorage.
//  - GIFT CATCH: catch falling gifts and hearts, dodge the coal (canvas).
//  - MEMORY MATCH: flip cards to find 8 pixel pairs in as few moves as you can (DOM).
//  - BOX POP: tap the cats popping out of gift boxes before time runs out (DOM).
//  - HEART BEATS: repeat a growing sequence of lit-up, musical pads (DOM).
//  - CAKE STACK: drop sliding cake layers onto the stack; overhang gets trimmed (canvas).
//  - PARTY PANIC: top-down levels; fetch party stuff for the birthday bestie, dodge clouds + coal (canvas).
//  - BESTIE RUN: pick a friend's avatar and run; jump coal, grab gifts, high-five the others (canvas).
(() => {
  const BEST_KEY = 'pass_game_best';
  const W = 160; // logical pixel resolution, scaled up crisply by CSS
  const H = 200;
  const LIVES = 3;

  const modal = document.getElementById('gameModal');
  const canvas = document.getElementById('gameCanvas');
  const openBtn = document.getElementById('openGameBtn');
  const closeBtn = document.getElementById('closeGameBtn');
  const scoreEl = document.getElementById('gameScore');
  const bestEl = document.getElementById('gameBest');
  const livesEl = document.getElementById('gameLives');
  if (!modal || !canvas || !openBtn) return;

  const ctx = canvas.getContext('2d');
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const sound = (name) => window.PassSound && window.PassSound.play(name);

  // ---- Pixel sprites: each row is a string, each char a palette key ----
  const PAL = {
    r: '#c9272d', R: '#8e161b', p: '#ff8f9c', P: '#ffb3be', c: '#fff8ee', y: '#ffd66b',
    k: '#2a1112', g: '#4a3a3a', G: '#7a6a6a', b: '#b98b5e', B: '#7a5233', w: '#ffffff', v: '#3f8f4a',
    q: '#9aa3b5', Q: '#6b7385', u: '#7fa7d9',
  };
  const SPRITES = {
    gift: ['..y..y..', '...yy...', 'rrryyrrr', 'rrryyrrr', 'RRRyyRRR', 'rrryyrrr', 'rrryyrrr', 'RRRyyRRR'],
    heart: ['.pp.pp..', 'pPpppppp', 'pppppppp', 'pppppppp', '.pppppp.', '..pppp..', '...pp...'],
    star: ['...y....', '...y....', '.yyyyy..', 'yyyyyyy.', '.yyyyy..', '.yy.yy..', 'y.....y.'],
    coal: ['..gggg..', '.gGgggg.', 'ggGggkgg', 'gggggggg', 'ggkggGgg', '.gggggg.', '..gggg..'],
    basket: [
      'B..............B',
      'bB............Bb',
      'bbbbbbbbbbbbbbbb',
      'bBbBbBbBbBbBbBbB',
      'bbbbbbbbbbbbbbbb',
      '.bBbBbBbBbBbBbb.',
      '..bbbbbbbbbbbb..',
    ],
  };
  // Extra sprites used only as Memory Match card faces
  const CARD_SPRITES = {
    cake: ['..y..y..', '..r..r..', '.cccccc.', '.pPpPpP.', '.cccccc.', '.rrrrrr.', '.RRRRRR.'],
    mushroom: ['..rrrr..', '.rcrrcr.', 'rrrrrrrr', 'rcrrrrcr', '..cccc..', '..ckkc..', '..cccc..'],
    crown: ['y..y..y.', 'yy.y.yy.', 'yyyyyyy.', 'yrycyry.', 'yyyyyyy.'],
    flower: ['..P.P...', '.PPyPP..', '..PPP...', '...v....', '.vvv....', '...v....'],
    cherry: ['.....v..', '....v.v.', '...v...v', '.rr...rr.', 'rcrr.rcrr', 'rrRr.rrRr', '.RR...RR.'],
  };
  Object.assign(SPRITES, CARD_SPRITES);

  // Box Pop critters
  SPRITES.cat = ['c......c', 'cc....cc', 'cPc..cPc', 'cccccccc', 'ckcccckc', 'cccppccc', '.cccccc.'];
  SPRITES.goldcat = SPRITES.cat.map((r) => r.replace(/c/g, 'y'));

  // Party Panic
  SPRITES.balloon = ['.pppp.', 'pPpppp', 'pPpppp', 'pppppp', '.pppp.', '..pp..', '...k..', '..k...', '...k..'];
  SPRITES.cloud = ['...qqqq...', '.qqqqqqqq.', 'qqqqqqqqqq', 'qkkqqqqkkq', 'qqkqqqqkqq', 'qqqqkkqqqq', '.QQQQQQQQ.'];
  SPRITES.shoes = ['........', '.yy.....', '.yyy....', '.yyyyyy.', 'kkkkkkkk'];
  SPRITES.clock = ['..uuuu..', '.ucckccu', 'ucckccu.', 'ucckkkcu', 'ucccccu.', '.ucccu..', '..uuu...'];

  const ITEMS = {
    gift: { points: 10, weight: 6 },
    heart: { points: 5, weight: 5 },
    star: { points: 25, weight: 1 },
    coal: { points: 0, weight: 3, bad: true },
  };

  function drawSprite(name, x, y, scale = 1) {
    const rows = SPRITES[name];
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const col = PAL[rows[j][i]];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(x + i * scale), Math.round(y + j * scale), scale, scale);
      }
    }
  }

  // ---- Game state ----
  let state = 'ready'; // ready | playing | over
  let raf = 0;
  let last = 0;
  let score = 0;
  let lives = LIVES;
  let best = Number(localStorage.getItem(BEST_KEY)) || 0;
  let basketX = W / 2 - 8;
  let items = [];
  let pops = []; // floating "+10" text
  let spawnTimer = 0;
  let elapsed = 0;
  let shake = 0;
  const keys = { left: false, right: false };

  function pickItem() {
    const entries = Object.entries(ITEMS);
    // Coal gets a little more common as time goes on
    const total = entries.reduce((s, [k, v]) => s + v.weight + (v.bad ? elapsed / 20 : 0), 0);
    let roll = Math.random() * total;
    for (const [k, v] of entries) {
      roll -= v.weight + (v.bad ? elapsed / 20 : 0);
      if (roll <= 0) return k;
    }
    return 'gift';
  }

  function reset() {
    score = 0;
    lives = LIVES;
    items = [];
    pops = [];
    spawnTimer = 0;
    elapsed = 0;
    basketX = W / 2 - 8;
    updateHud();
  }

  function updateHud() {
    scoreEl.textContent = String(score).padStart(5, '0');
    bestEl.textContent = String(best).padStart(5, '0');
    livesEl.textContent = '♥'.repeat(lives) + '♡'.repeat(LIVES - lives);
  }

  function start() {
    reset();
    state = 'playing';
    sound('select');
  }

  function gameOver() {
    state = 'over';
    const newBest = score > best;
    if (newBest) {
      best = score;
      localStorage.setItem(BEST_KEY, String(best));
    }
    updateHud();
    sound(newBest && score > 0 ? 'birthday' : 'delete');
  }

  function update(dt) {
    if (state !== 'playing') return;
    elapsed += dt;
    const speedUp = 1 + elapsed / 30;

    const move = 110 * dt;
    if (keys.left) basketX -= move;
    if (keys.right) basketX += move;
    basketX = Math.max(0, Math.min(W - 16, basketX));

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const kind = pickItem();
      items.push({ kind, x: 4 + Math.random() * (W - 16), y: -10, vy: (34 + Math.random() * 22) * speedUp });
      spawnTimer = Math.max(0.35, 1.0 - elapsed / 60) * (0.7 + Math.random() * 0.6);
    }

    const by = H - 18;
    for (const it of items) {
      it.y += it.vy * dt;
      const caught = it.y + 7 >= by && it.y <= by + 4 && it.x + 7 >= basketX && it.x <= basketX + 15;
      if (caught) {
        it.dead = true;
        const def = ITEMS[it.kind];
        if (def.bad) {
          lives -= 1;
          shake = 0.25;
          sound('delete');
          pops.push({ x: it.x, y: by - 6, text: 'OUCH', t: 0.8, color: '#2a1112' });
          if (lives <= 0) return gameOver();
        } else {
          score += def.points;
          sound(it.kind === 'star' ? 'claim' : 'click');
          pops.push({ x: it.x, y: by - 6, text: '+' + def.points, t: 0.7, color: '#8e161b' });
        }
        updateHud();
      } else if (it.y > H) {
        it.dead = true;
        // Dropping a good item costs a life too; dropping coal is fine
        if (!ITEMS[it.kind].bad) {
          lives -= 1;
          shake = 0.2;
          sound('delete');
          updateHud();
          if (lives <= 0) return gameOver();
        }
      }
    }
    items = items.filter((it) => !it.dead);

    for (const p of pops) {
      p.t -= dt;
      p.y -= 18 * dt;
    }
    pops = pops.filter((p) => p.t > 0);
    shake = Math.max(0, shake - dt);
  }

  function text(str, x, y, size, color, align = 'center') {
    ctx.font = `${size}px "Press Start 2P", monospace`;
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * 4), 0);

    // Background: cream with a soft grid, like the page
    ctx.fillStyle = '#faf2e6';
    ctx.fillRect(-4, 0, W + 8, H);
    ctx.fillStyle = '#ebd6c2';
    for (let x = 0; x < W; x += 16) ctx.fillRect(x, 0, 1, H);
    for (let y = 0; y < H; y += 16) ctx.fillRect(0, y, W, 1);
    // Floor
    ctx.fillStyle = '#b12025';
    ctx.fillRect(0, H - 10, W, 10);
    ctx.fillStyle = '#8e161b';
    for (let x = 0; x < W; x += 4) ctx.fillRect(x, H - 10, 2, 2);

    for (const it of items) drawSprite(it.kind, it.x, it.y);
    drawSprite('basket', basketX, H - 18);

    for (const p of pops) text(p.text, p.x + 4, p.y, 6, p.color);
    ctx.restore();

    if (state !== 'playing') {
      ctx.fillStyle = 'rgba(107, 17, 21, 0.78)';
      ctx.fillRect(0, 0, W, H);
      if (state === 'ready') {
        text('GIFT CATCH', W / 2, 62, 10, '#fff8ee');
        drawSprite('gift', 38, 80, 2);
        drawSprite('heart', 66, 82, 2);
        drawSprite('star', 94, 80, 2);
        text('catch gifts + hearts', W / 2, 118, 5, '#ffb3be');
        text('dodge the coal!', W / 2, 128, 5, '#ffb3be');
        text('TAP / SPACE TO START', W / 2, 156, 5, '#ffd66b');
      } else {
        text('GAME OVER', W / 2, 70, 10, '#fff8ee');
        text('SCORE ' + score, W / 2, 96, 7, '#ffd66b');
        if (score > 0 && score >= best) text('NEW BEST!', W / 2, 112, 6, '#ffb3be');
        text('TAP / SPACE TO RETRY', W / 2, 150, 5, '#ffd66b');
      }
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    update(dt);
    draw();
    raf = requestAnimationFrame(loop);
  }

  // ---- Catch loop start / stop ----
  function startCatch() {
    state = 'ready';
    reset();
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function stopCatch() {
    cancelAnimationFrame(raf);
    keys.left = keys.right = false;
    if (state === 'playing') state = 'ready';
  }

  // ---- Open / close / games menu ----
  const menuEl = document.getElementById('gameMenu');
  const menuList = document.getElementById('gameMenuList');
  const backBtn = document.getElementById('gameBackBtn');
  const panes = {
    catch: document.getElementById('catchPane'),
    memory: document.getElementById('memoryPane'),
    pop: document.getElementById('popPane'),
    beats: document.getElementById('beatsPane'),
    stack: document.getElementById('stackPane'),
    run: document.getElementById('runPane'),
    party: document.getElementById('partyPane'),
  };
  const GAMES = [
    { id: 'party', title: 'Party Panic', icon: 'balloon', blurb: 'save the birthday party, room by room', best: () => (party.best ? `best ${party.best}` : '') },
    {
      id: 'run',
      title: 'Bestie Run',
      icon: 'heart',
      iconSvg: () => (getAvatars()[0] || {}).svg,
      blurb: 'run as your avatar, high-five the gang',
      best: () => (run.best ? `best ${run.best}` : ''),
    },
    { id: 'stack', title: 'Cake Stack', icon: 'cake', blurb: 'drop the layers, build it tall', best: () => (stack.best ? `best ${stack.best}` : '') },
    { id: 'catch', title: 'Gift Catch', icon: 'gift', blurb: 'catch the gifts, dodge the coal', best: () => (best ? `best ${best}` : '') },
    { id: 'memory', title: 'Memory Match', icon: 'heart', blurb: 'flip cards, find all 8 pairs', best: () => (memory.best ? `best ${memory.best} moves` : '') },
    { id: 'pop', title: 'Box Pop', icon: 'cat', blurb: 'tap the cats before they hide', best: () => (pop.best ? `best ${pop.best}` : '') },
    { id: 'beats', title: 'Heart Beats', icon: 'star', blurb: 'repeat the tune, it keeps growing', best: () => (beats.best ? `best ${beats.best}` : '') },
  ];
  let currentGame = null; // null = menu

  const gameIcon = (g) => (g.iconSvg && g.iconSvg()) || spriteSvg(g.icon);

  function renderMenu() {
    menuList.innerHTML = GAMES.map(
      (g) => `<button type="button" class="game-menu-item" data-game="${g.id}">
        <span class="game-menu-icon">${gameIcon(g)}</span>
        <span class="game-menu-text"><span class="game-menu-title">${g.title}</span><span class="game-menu-blurb">${g.blurb}</span></span>
        <span class="game-menu-best">${g.best() || 'new!'}</span>
      </button>`
    ).join('');
  }

  function leaveCurrent() {
    if (currentGame === 'catch') stopCatch();
    if (currentGame === 'pop') pop.stop();
    if (currentGame === 'beats') beats.stop();
    if (currentGame === 'stack') stack.stop();
    if (currentGame === 'run') run.stop();
    if (currentGame === 'party') party.stop();
  }

  function showMenu() {
    leaveCurrent();
    currentGame = null;
    Object.values(panes).forEach((el) => el.classList.add('hidden'));
    backBtn.classList.add('hidden');
    menuEl.classList.remove('hidden');
    renderMenu();
  }

  function showGame(name) {
    leaveCurrent();
    currentGame = name;
    menuEl.classList.add('hidden');
    backBtn.classList.remove('hidden');
    Object.entries(panes).forEach(([k, el]) => el.classList.toggle('hidden', k !== name));
    if (name === 'catch') startCatch();
    else if (name === 'memory') memory.newGame();
    else if (name === 'pop') pop.ready();
    else if (name === 'beats') beats.ready();
    else if (name === 'stack') stack.start();
    else if (name === 'run') run.ready();
    else if (name === 'party') party.ready();
  }

  // Tiles on the page itself, so the games are easy to spot
  const stripEl = document.getElementById('gamesStrip');
  function renderStrip() {
    if (!stripEl) return;
    stripEl.innerHTML = GAMES.map(
      (g, i) => `<button type="button" class="games-tile" data-game="${g.id}" style="--i:${i}">
        <span class="games-tile-icon">${gameIcon(g)}</span>
        <span class="games-tile-title">${g.title}</span>
        <span class="games-tile-blurb">${g.blurb}</span>
        <span class="games-tile-best">${g.best() || '▶ play'}</span>
      </button>`
    ).join('');
    updateCarousel();
  }

  // ---- Carousel: arrows + page dots for the tile strip ----
  const prevBtn = document.getElementById('gamesPrev');
  const nextBtn = document.getElementById('gamesNext');
  const dotsEl = document.getElementById('gamesDots');

  function carouselPage() {
    const tile = stripEl.querySelector('.games-tile');
    if (!tile) return { step: stripEl.clientWidth, perView: 1, pages: 1 };
    const gap = parseFloat(getComputedStyle(stripEl).columnGap) || 0;
    const step = tile.offsetWidth + gap;
    const perView = Math.max(1, Math.round((stripEl.clientWidth + gap) / step));
    return { step: step * perView, perView, pages: Math.ceil(stripEl.children.length / perView) };
  }

  function updateCarousel() {
    if (!stripEl || !dotsEl) return;
    const { step, pages } = carouselPage();
    const max = stripEl.scrollWidth - stripEl.clientWidth;
    const atEnd = stripEl.scrollLeft >= max - 2;
    const current = atEnd ? pages - 1 : Math.min(pages - 1, Math.round(stripEl.scrollLeft / step));
    prevBtn.disabled = stripEl.scrollLeft <= 2;
    nextBtn.disabled = atEnd;
    dotsEl.classList.toggle('hidden', pages < 2);
    if (dotsEl.children.length !== pages) {
      dotsEl.innerHTML = Array.from(
        { length: pages },
        (_, i) => `<button type="button" class="games-strip-dot" data-page="${i}" aria-label="Games page ${i + 1}"></button>`
      ).join('');
    }
    Array.from(dotsEl.children).forEach((d, i) => {
      d.classList.toggle('active', i === current);
      d.setAttribute('aria-current', i === current ? 'true' : 'false');
    });
  }

  function scrollStrip(toLeft) {
    stripEl.scrollTo({ left: Math.max(0, Math.min(toLeft, stripEl.scrollWidth - stripEl.clientWidth)) });
  }

  if (stripEl && prevBtn && nextBtn && dotsEl) {
    prevBtn.addEventListener('click', () => {
      sound('click');
      scrollStrip(stripEl.scrollLeft - carouselPage().step);
    });
    nextBtn.addEventListener('click', () => {
      sound('click');
      scrollStrip(stripEl.scrollLeft + carouselPage().step);
    });
    dotsEl.addEventListener('click', (e) => {
      const dot = e.target.closest('.games-strip-dot');
      if (!dot) return;
      sound('click');
      scrollStrip(Number(dot.dataset.page) * carouselPage().step);
    });
    stripEl.addEventListener('scroll', () => requestAnimationFrame(updateCarousel), { passive: true });
    window.addEventListener('resize', updateCarousel);
  }

  function open(gameId) {
    modal.classList.remove('hidden');
    if (gameId && panes[gameId]) showGame(gameId);
    else showMenu();
    sound('toggle');
  }

  function close() {
    leaveCurrent();
    modal.classList.add('hidden');
    renderStrip(); // refresh best scores on the tiles
  }

  if (stripEl) {
    stripEl.addEventListener('click', (e) => {
      const tile = e.target.closest('.games-tile');
      if (tile) open(tile.dataset.game);
    });
  }

  const isOpen = () => !modal.classList.contains('hidden');

  openBtn.addEventListener('click', () => open());
  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  menuList.addEventListener('click', (e) => {
    const item = e.target.closest('.game-menu-item');
    if (!item) return;
    sound('select');
    showGame(item.dataset.game);
  });
  backBtn.addEventListener('click', () => {
    sound('click');
    showMenu();
  });

  // ---- Controls: keyboard ----
  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') return close();
    if (currentGame === 'beats' && /^[1-4]$/.test(e.key)) return beats.press(Number(e.key) - 1);
    if (currentGame === 'stack' && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      return stack.drop();
    }
    if (currentGame === 'party') {
      if (e.target.closest && e.target.closest('#partyPickList')) return; // let the bestie buttons work
      if (PARTY_KEYS[e.key]) {
        e.preventDefault();
        party.keys[PARTY_KEYS[e.key]] = true;
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        party.blast();
      }
      return;
    }
    if (currentGame === 'run' && [' ', 'Enter', 'ArrowUp', 'w', 'W'].includes(e.key)) {
      if (e.target.closest && e.target.closest('#runPickList')) return; // let the bestie buttons work
      e.preventDefault();
      return run.jump();
    }
    if (currentGame !== 'catch') return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    else if ((e.key === ' ' || e.key === 'Enter') && state !== 'playing') start();
    else return;
    e.preventDefault();
  });
  document.addEventListener('keyup', (e) => {
    if (PARTY_KEYS[e.key]) party.keys[PARTY_KEYS[e.key]] = false;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  });

  // ---- Controls: mouse / touch (basket follows the pointer) ----
  function pointerToX(e) {
    const rect = canvas.getBoundingClientRect();
    return ((e.clientX - rect.left) / rect.width) * W - 8;
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'playing') return start();
    basketX = Math.max(0, Math.min(W - 16, pointerToX(e)));
  });
  canvas.addEventListener('pointermove', (e) => {
    if (state !== 'playing') return;
    if (e.pointerType === 'mouse' || e.buttons) basketX = Math.max(0, Math.min(W - 16, pointerToX(e)));
  });

  // ======================= MEMORY MATCH =======================
  const MEM_BEST_KEY = 'pass_memory_best';
  const MEM_FACES = ['gift', 'heart', 'star', 'cake', 'mushroom', 'crown', 'flower', 'cherry'];
  const memGrid = document.getElementById('memGrid');
  const memMovesEl = document.getElementById('memMoves');
  const memPairsEl = document.getElementById('memPairs');
  const memBestEl = document.getElementById('memBest');
  const memWinEl = document.getElementById('memWin');

  // Turn a sprite into a crisp inline SVG for a card face
  function spriteSvg(name) {
    const rows = SPRITES[name];
    const w = Math.max(...rows.map((r) => r.length));
    let rects = '';
    rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (PAL[ch]) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${PAL[ch]}"/>`;
      })
    );
    return `<svg viewBox="-1 -1 ${w + 2} ${rows.length + 2}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  }

  const memory = {
    started: false,
    cards: [],
    flipped: [],
    moves: 0,
    pairs: 0,
    locked: false,
    best: Number(localStorage.getItem(MEM_BEST_KEY)) || 0,

    newGame() {
      this.started = true;
      this.moves = 0;
      this.pairs = 0;
      this.flipped = [];
      this.locked = false;
      const deck = [...MEM_FACES, ...MEM_FACES];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      memGrid.innerHTML = deck
        .map(
          (face, i) => `<button type="button" class="mem-card" data-i="${i}" aria-label="Hidden card">
            <span class="mem-inner"><span class="mem-back" aria-hidden="true">♥</span><span class="mem-front">${spriteSvg(face)}</span></span>
          </button>`
        )
        .join('');
      this.cards = deck.map((face, i) => ({ face, el: memGrid.children[i], matched: false }));
      memWinEl.classList.add('hidden');
      this.hud();
    },

    hud() {
      memMovesEl.textContent = String(this.moves).padStart(2, '0');
      memPairsEl.textContent = `${this.pairs}/${MEM_FACES.length}`;
      memBestEl.textContent = this.best ? String(this.best) : '--';
    },

    flip(i) {
      const card = this.cards[i];
      if (this.locked || !card || card.matched || this.flipped.includes(card)) return;
      card.el.classList.add('flipped');
      card.el.setAttribute('aria-label', card.face);
      this.flipped.push(card);
      if (this.flipped.length < 2) return sound('click');

      this.moves += 1;
      const [a, b] = this.flipped;
      if (a.face === b.face) {
        a.matched = b.matched = true;
        a.el.classList.add('matched');
        b.el.classList.add('matched');
        this.flipped = [];
        this.pairs += 1;
        sound('claim');
        if (this.pairs === MEM_FACES.length) this.win();
      } else {
        this.locked = true;
        sound('delete');
        setTimeout(() => {
          for (const c of [a, b]) {
            c.el.classList.remove('flipped');
            c.el.setAttribute('aria-label', 'Hidden card');
          }
          this.flipped = [];
          this.locked = false;
        }, 750);
      }
      this.hud();
    },

    win() {
      const newBest = !this.best || this.moves < this.best;
      if (newBest) {
        this.best = this.moves;
        localStorage.setItem(MEM_BEST_KEY, String(this.best));
      }
      memWinEl.textContent = newBest
        ? `NEW BEST! all pairs in ${this.moves} moves ♥`
        : `cleared in ${this.moves} moves ♥ best is ${this.best}`;
      memWinEl.classList.remove('hidden');
      setTimeout(() => sound('birthday'), 300);
    },
  };

  memGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.mem-card');
    if (btn) memory.flip(Number(btn.dataset.i));
  });
  document.getElementById('memRestart').addEventListener('click', () => {
    sound('select');
    memory.newGame();
  });

  // ======================= BOX POP =======================
  const POP_BEST_KEY = 'pass_pop_best';
  const POP_SECONDS = 30;
  const POP_HOLES = 9;
  const popGrid = document.getElementById('popGrid');
  const popOverlay = document.getElementById('popOverlay');
  const popMsg = document.getElementById('popMsg');
  const popScoreEl = document.getElementById('popScore');
  const popTimeEl = document.getElementById('popTime');
  const popBestEl = document.getElementById('popBest');

  popGrid.innerHTML = Array.from(
    { length: POP_HOLES },
    (_, i) => `<button type="button" class="pop-hole" data-i="${i}" aria-label="Gift box">
      <span class="pop-mouth"><span class="pop-critter"></span></span><span class="pop-box" aria-hidden="true"></span>
    </button>`
  ).join('');
  const holes = Array.from(popGrid.children).map((el) => ({ el, critter: el.querySelector('.pop-critter'), kind: null, timer: 0 }));
  const POP_KINDS = {
    cat: { points: 1, sprite: 'cat', label: 'Cat' },
    goldcat: { points: 3, sprite: 'goldcat', label: 'Gold cat' },
    coal: { points: -2, sprite: 'coal', label: 'Coal' },
  };

  const pop = {
    best: Number(localStorage.getItem(POP_BEST_KEY)) || 0,
    score: 0,
    timeLeft: POP_SECONDS,
    playing: false,
    spawnTimer: 0,
    clockTimer: 0,

    hud() {
      popScoreEl.textContent = String(this.score).padStart(3, '0');
      popTimeEl.textContent = String(this.timeLeft).padStart(2, '0');
      popBestEl.textContent = String(this.best).padStart(3, '0');
    },

    clearHoles() {
      for (const h of holes) {
        clearTimeout(h.timer);
        h.kind = null;
        h.el.classList.remove('up', 'hit');
        h.el.setAttribute('aria-label', 'Gift box');
      }
    },

    ready() {
      this.stop();
      this.score = 0;
      this.timeLeft = POP_SECONDS;
      popMsg.textContent = 'tap the cats before they hide!';
      popOverlay.classList.remove('hidden');
      this.hud();
    },

    start() {
      this.ready();
      popOverlay.classList.add('hidden');
      this.playing = true;
      sound('select');
      this.clockTimer = setInterval(() => {
        this.timeLeft -= 1;
        this.hud();
        if (this.timeLeft <= 0) this.end();
      }, 1000);
      this.spawn();
    },

    spawn() {
      if (!this.playing) return;
      const progress = 1 - this.timeLeft / POP_SECONDS; // 0 → 1, gets faster
      const free = holes.filter((h) => !h.kind);
      if (free.length) {
        const h = free[Math.floor(Math.random() * free.length)];
        const roll = Math.random();
        h.kind = roll < 0.1 ? 'goldcat' : roll < 0.32 ? 'coal' : 'cat';
        h.critter.innerHTML = spriteSvg(POP_KINDS[h.kind].sprite);
        h.el.setAttribute('aria-label', POP_KINDS[h.kind].label);
        h.el.classList.remove('hit');
        h.el.classList.add('up');
        const stay = (h.kind === 'goldcat' ? 650 : 1000) - progress * 400;
        h.timer = setTimeout(() => this.hide(h), stay);
      }
      this.spawnTimer = setTimeout(() => this.spawn(), 700 - progress * 380 + Math.random() * 200);
    },

    hide(h) {
      clearTimeout(h.timer);
      h.kind = null;
      h.el.classList.remove('up');
      h.el.setAttribute('aria-label', 'Gift box');
    },

    whack(i) {
      const h = holes[i];
      if (!this.playing || !h || !h.kind) return;
      const pts = POP_KINDS[h.kind].points;
      this.score = Math.max(0, this.score + pts);
      sound(pts < 0 ? 'delete' : h.kind === 'goldcat' ? 'claim' : 'click');
      h.el.classList.add('hit');
      this.hide(h);
      this.hud();
    },

    end() {
      this.stop();
      const newBest = this.score > this.best;
      if (newBest) {
        this.best = this.score;
        localStorage.setItem(POP_BEST_KEY, String(this.best));
      }
      popMsg.textContent = newBest && this.score > 0 ? `NEW BEST! ${this.score} points ♥` : `time! you scored ${this.score}`;
      popOverlay.classList.remove('hidden');
      this.hud();
      sound(newBest && this.score > 0 ? 'birthday' : 'toggle');
    },

    stop() {
      this.playing = false;
      clearTimeout(this.spawnTimer);
      clearInterval(this.clockTimer);
      this.clearHoles();
    },
  };

  // pointerdown so fast taps on phones register immediately
  popGrid.addEventListener('pointerdown', (e) => {
    const hole = e.target.closest('.pop-hole');
    if (hole) pop.whack(Number(hole.dataset.i));
  });
  // keyboard: Enter/Space on a focused box
  popGrid.addEventListener('keydown', (e) => {
    const hole = e.target.closest('.pop-hole');
    if (hole && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      pop.whack(Number(hole.dataset.i));
    }
  });
  document.getElementById('popStart').addEventListener('click', () => pop.start());

  // ======================= HEART BEATS =======================
  const BEATS_BEST_KEY = 'pass_beats_best';
  const PADS = [
    { sprite: 'heart', cls: 'pad-crimson', freq: 392, label: 'Heart pad' },
    { sprite: 'star', cls: 'pad-gold', freq: 523, label: 'Star pad' },
    { sprite: 'gift', cls: 'pad-pink', freq: 659, label: 'Gift pad' },
    { sprite: 'cat', cls: 'pad-cream', freq: 784, label: 'Cat pad' },
  ];
  const beatsPadsEl = document.getElementById('beatsPads');
  const beatsOverlay = document.getElementById('beatsOverlay');
  const beatsMsg = document.getElementById('beatsMsg');
  const beatsRoundEl = document.getElementById('beatsRound');
  const beatsStatusEl = document.getElementById('beatsStatus');
  const beatsBestEl = document.getElementById('beatsBest');

  beatsPadsEl.innerHTML = PADS.map(
    (p, i) => `<button type="button" class="beats-pad ${p.cls}" data-i="${i}" aria-label="${p.label} (key ${i + 1})">
      ${spriteSvg(p.sprite)}<span class="beats-key" aria-hidden="true">${i + 1}</span>
    </button>`
  ).join('');
  const padEls = Array.from(beatsPadsEl.children);

  const beats = {
    best: Number(localStorage.getItem(BEATS_BEST_KEY)) || 0,
    seq: [],
    idx: 0,
    accepting: false,
    timers: [],

    later(fn, ms) {
      this.timers.push(setTimeout(fn, ms));
    },

    hud(status) {
      beatsRoundEl.textContent = String(this.seq.length).padStart(2, '0');
      beatsBestEl.textContent = String(this.best).padStart(2, '0');
      if (status !== undefined) beatsStatusEl.textContent = status;
    },

    stop() {
      this.timers.forEach(clearTimeout);
      this.timers = [];
      this.accepting = false;
      padEls.forEach((el) => el.classList.remove('lit'));
    },

    ready() {
      this.stop();
      this.seq = [];
      beatsMsg.textContent = 'watch the pads light up, then play them back!';
      beatsOverlay.classList.remove('hidden');
      this.hud('ready?');
    },

    start() {
      this.ready();
      beatsOverlay.classList.add('hidden');
      sound('select');
      this.next();
    },

    next() {
      this.seq.push(Math.floor(Math.random() * PADS.length));
      this.idx = 0;
      this.accepting = false;
      this.hud('watch…');
      const gap = Math.max(280, 620 - this.seq.length * 25);
      this.seq.forEach((pad, i) => this.later(() => this.light(pad, gap * 0.6), 600 + i * gap));
      this.later(() => {
        this.accepting = true;
        this.hud('your turn');
      }, 600 + this.seq.length * gap);
    },

    light(i, ms) {
      const el = padEls[i];
      el.classList.add('lit');
      if (window.PassSound) window.PassSound.tone(PADS[i].freq, Math.min(0.35, ms / 1000));
      this.later(() => el.classList.remove('lit'), ms);
    },

    press(i) {
      if (!this.accepting) return;
      this.light(i, 180);
      if (this.seq[this.idx] !== i) return this.fail();
      this.idx += 1;
      if (this.idx === this.seq.length) {
        this.accepting = false;
        this.hud('nice!');
        this.later(() => this.next(), 800);
      }
    },

    fail() {
      this.accepting = false;
      const score = this.seq.length - 1; // rounds fully repeated
      const newBest = score > this.best;
      if (newBest) {
        this.best = score;
        localStorage.setItem(BEATS_BEST_KEY, String(this.best));
      }
      this.hud('oops!');
      sound('delete');
      this.later(() => {
        beatsMsg.textContent = newBest && score > 0 ? `NEW BEST! ${score} rounds ♥` : `wrong pad! you made it ${score} rounds`;
        beatsOverlay.classList.remove('hidden');
        if (newBest && score > 0) sound('birthday');
      }, 500);
    },
  };

  beatsPadsEl.addEventListener('pointerdown', (e) => {
    const pad = e.target.closest('.beats-pad');
    if (pad) beats.press(Number(pad.dataset.i));
  });
  beatsPadsEl.addEventListener('keydown', (e) => {
    const pad = e.target.closest('.beats-pad');
    if (pad && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      beats.press(Number(pad.dataset.i));
    }
  });
  document.getElementById('beatsStart').addEventListener('click', () => beats.start());

  // ======================= CAKE STACK =======================
  const STACK_BEST_KEY = 'pass_stack_best';
  const stackCanvas = document.getElementById('stackCanvas');
  const sctx = stackCanvas.getContext('2d');
  stackCanvas.width = W;
  stackCanvas.height = H;
  sctx.imageSmoothingEnabled = false;
  const stackScoreEl = document.getElementById('stackScore');
  const stackBestEl = document.getElementById('stackBest');
  const stackComboEl = document.getElementById('stackCombo');
  const LH = 10; // layer height
  const BASE_Y = H - 16; // top of the plate
  const SPONGE = [
    { body: '#ffb3be', top: '#ff8f9c' },
    { body: '#fff8ee', top: '#ebd6c2' },
    { body: '#c9272d', top: '#8e161b' },
    { body: '#b98b5e', top: '#7a5233' },
  ];

  const stack = {
    best: Number(localStorage.getItem(STACK_BEST_KEY)) || 0,
    state: 'ready', // ready | playing | over
    layers: [],
    cur: null,
    chunks: [],
    combo: 0,
    camY: 0,
    raf: 0,
    last: 0,

    score() {
      return Math.max(0, this.layers.length - 1);
    },

    hud() {
      stackScoreEl.textContent = String(this.score()).padStart(2, '0');
      stackBestEl.textContent = String(this.best).padStart(2, '0');
      stackComboEl.textContent = this.combo > 1 ? `perfect x${this.combo}` : '';
    },

    reset() {
      this.layers = [{ x: 40, w: 80, color: SPONGE[0] }];
      this.chunks = [];
      this.combo = 0;
      this.camY = 0;
      this.spawn();
      this.hud();
    },

    spawn() {
      const top = this.layers[this.layers.length - 1];
      const n = this.layers.length;
      const fromLeft = n % 2 === 1;
      this.cur = {
        x: fromLeft ? -top.w : W,
        w: top.w,
        dir: fromLeft ? 1 : -1,
        speed: Math.min(150, 55 + n * 5),
        color: SPONGE[n % SPONGE.length],
      };
    },

    start() {
      this.state = 'ready';
      this.reset();
      this.last = performance.now();
      cancelAnimationFrame(this.raf);
      const loop = (now) => {
        const dt = Math.min(0.05, (now - this.last) / 1000 || 0);
        this.last = now;
        this.update(dt);
        this.draw();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    },

    stop() {
      cancelAnimationFrame(this.raf);
      if (this.state === 'playing') this.state = 'ready';
    },

    drop() {
      if (this.state !== 'playing') {
        this.reset();
        this.state = 'playing';
        sound('select');
        return;
      }
      const prev = this.layers[this.layers.length - 1];
      const c = this.cur;
      const y = BASE_Y - this.layers.length * LH;
      const left = Math.max(c.x, prev.x);
      const right = Math.min(c.x + c.w, prev.x + prev.w);
      const overlap = right - left;

      if (overlap <= 0) {
        this.chunks.push({ x: c.x, y, w: c.w, vy: 0, color: c.color });
        this.cur = null;
        return this.gameOver();
      }
      if (Math.abs(c.x - prev.x) <= 2) {
        // Perfect drop: snap into place and keep the full width
        this.layers.push({ x: prev.x, w: prev.w, color: c.color });
        this.combo += 1;
        sound('claim');
      } else {
        const cutX = c.x < prev.x ? c.x : right;
        this.chunks.push({ x: cutX, y, w: c.w - overlap, vy: 0, color: c.color });
        this.layers.push({ x: left, w: overlap, color: c.color });
        this.combo = 0;
        sound('click');
      }
      this.spawn();
      this.hud();
    },

    gameOver() {
      this.state = 'over';
      const score = this.score();
      this.newBest = score > this.best;
      if (this.newBest) {
        this.best = score;
        localStorage.setItem(STACK_BEST_KEY, String(this.best));
      }
      this.combo = 0;
      this.hud();
      sound(this.newBest && score > 0 ? 'birthday' : 'delete');
    },

    update(dt) {
      if (this.state === 'playing' && this.cur) {
        const c = this.cur;
        c.x += c.dir * c.speed * dt;
        // bounce a little past each edge
        if (c.x > W - c.w + 12) c.dir = -1;
        if (c.x < -12) c.dir = 1;
      }
      for (const ch of this.chunks) {
        ch.vy += 260 * dt;
        ch.y += ch.vy * dt;
      }
      this.chunks = this.chunks.filter((ch) => ch.y - this.camY < H + 20);
      // camera keeps the top of the stack in view
      const target = Math.max(0, (this.layers.length - 11) * LH);
      this.camY += (target - this.camY) * Math.min(1, dt * 6);
    },

    drawLayer(x, y, w, color) {
      const sy = Math.round(y + this.camY);
      sctx.fillStyle = color.body;
      sctx.fillRect(Math.round(x), sy, Math.round(w), LH);
      sctx.fillStyle = color.top;
      sctx.fillRect(Math.round(x), sy, Math.round(w), 2);
      sctx.fillStyle = '#38181a';
      sctx.fillRect(Math.round(x), sy + LH - 1, Math.round(w), 1);
    },

    draw() {
      sctx.fillStyle = '#faf2e6';
      sctx.fillRect(0, 0, W, H);
      sctx.fillStyle = '#ebd6c2';
      const gridOff = Math.round(this.camY) % 16;
      for (let x = 0; x < W; x += 16) sctx.fillRect(x, 0, 1, H);
      for (let y = gridOff; y < H; y += 16) sctx.fillRect(0, y, W, 1);

      // plate
      const plateY = Math.round(BASE_Y + LH + this.camY);
      sctx.fillStyle = '#d8cfc7';
      sctx.fillRect(24, plateY, W - 48, 4);
      sctx.fillStyle = '#b7aba1';
      sctx.fillRect(40, plateY + 4, W - 80, 3);

      this.layers.forEach((l, i) => this.drawLayer(l.x, BASE_Y - i * LH, l.w, l.color));
      for (const ch of this.chunks) this.drawLayer(ch.x, ch.y, ch.w, ch.color);
      if (this.state === 'playing' && this.cur) {
        this.drawLayer(this.cur.x, BASE_Y - this.layers.length * LH, this.cur.w, this.cur.color);
      }

      if (this.state !== 'playing') {
        sctx.fillStyle = 'rgba(107, 17, 21, 0.78)';
        sctx.fillRect(0, 0, W, H);
        const say = (str, y, size, color) => {
          sctx.font = `${size}px "Press Start 2P", monospace`;
          sctx.textAlign = 'center';
          sctx.fillStyle = color;
          sctx.fillText(str, W / 2, y);
        };
        if (this.state === 'ready') {
          say('CAKE STACK', 66, 10, '#fff8ee');
          const demo = [SPONGE[2], SPONGE[1], SPONGE[0]];
          demo.forEach((c, i) => {
            sctx.fillStyle = c.body;
            sctx.fillRect(56 + i * 4, 104 - i * 9, 48 - i * 8, 9);
            sctx.fillStyle = c.top;
            sctx.fillRect(56 + i * 4, 104 - i * 9, 48 - i * 8, 2);
          });
          say('drop each layer', 128, 5, '#ffb3be');
          say('right on top!', 138, 5, '#ffb3be');
          say('TAP / SPACE TO START', 162, 5, '#ffd66b');
        } else {
          say('TIMBER!', 70, 10, '#fff8ee');
          say(`${this.score()} LAYERS`, 96, 7, '#ffd66b');
          if (this.newBest && this.score() > 0) say('NEW BEST!', 112, 6, '#ffb3be');
          say('TAP / SPACE TO RETRY', 150, 5, '#ffd66b');
        }
      }
    },
  };

  stackCanvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    stack.drop();
  });

  // ======================= BESTIE RUN =======================
  // Starring everyone's own pixel avatars (from app.js via window.PassAvatars).
  const RUN_BEST_KEY = 'pass_run_best';
  const RUN_WHO_KEY = 'pass_run_best_who';
  const runCanvas = document.getElementById('runCanvas');
  const rctx = runCanvas.getContext('2d');
  runCanvas.width = W;
  runCanvas.height = H;
  rctx.imageSmoothingEnabled = false;
  const runScoreEl = document.getElementById('runScore');
  const runBestEl = document.getElementById('runBest');
  const runWhoEl = document.getElementById('runWho');
  const runPick = document.getElementById('runPick');
  const runPickList = document.getElementById('runPickList');
  const runMsg = document.getElementById('runMsg');
  const GROUND = H - 44; // top of the floor
  const RUN_X = 22; // where the runner stays on screen
  const GRAVITY = 560;
  const JUMP_V = -200;

  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const getAvatars = () => (window.PassAvatars ? window.PassAvatars.list() : []);

  // SVG avatar → Image for the canvas, cached by its markup (so edits show up)
  const avatarImgCache = new Map();
  function avatarImg(a) {
    let img = avatarImgCache.get(a.imageSvg);
    if (!img) {
      img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(a.imageSvg);
      avatarImgCache.set(a.imageSvg, img);
    }
    return img;
  }

  // "Pick your bestie" buttons, shared by the avatar games
  function renderPicker(listEl, msgEl, selectedId, msg) {
    const avatars = getAvatars();
    msgEl.textContent = msg || (avatars.length ? 'pick your bestie!' : 'loading the besties…');
    listEl.innerHTML = avatars
      .map(
        (a) => `<button type="button" class="run-pick-btn ${selectedId === a.id ? 'selected' : ''}" data-id="${escapeHtml(a.id)}">
          ${a.svg}<span>${escapeHtml(a.name)}</span>
        </button>`
      )
      .join('');
    listEl.parentElement.classList.remove('hidden');
  }

  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  const run = {
    best: Number(localStorage.getItem(RUN_BEST_KEY)) || 0,
    bestWho: localStorage.getItem(RUN_WHO_KEY) || '',
    state: 'pick', // pick | playing | over
    who: null, // avatar entry of the runner
    raf: 0,
    last: 0,

    hud() {
      runScoreEl.textContent = String(this.score()).padStart(5, '0');
      runBestEl.textContent = String(this.best).padStart(5, '0');
      runWhoEl.textContent = this.who ? this.who.name : '';
    },

    score() {
      return Math.floor((this.dist || 0) / 10) + (this.bonus || 0);
    },

    reset() {
      this.y = GROUND - 18;
      this.vy = 0;
      this.jumps = 0;
      this.t = 0;
      this.dist = 0;
      this.bonus = 0;
      this.speed = 72;
      this.gap = 90;
      this.things = []; // coal, gifts and besties scrolling in
      this.pops = [];
      this.shake = 0;
      this.hi5s = 0;
    },

    renderPick(msg) {
      renderPicker(runPickList, runMsg, this.who && this.who.id, msg);
    },

    ready() {
      this.stop();
      this.state = 'pick';
      this.reset();
      this.hud();
      this.renderPick();
      this.loop();
    },

    loop() {
      cancelAnimationFrame(this.raf);
      this.last = performance.now();
      const step = (now) => {
        const dt = Math.min(0.05, (now - this.last) / 1000 || 0);
        this.last = now;
        this.update(dt);
        this.draw();
        this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    },

    stop() {
      cancelAnimationFrame(this.raf);
    },

    begin(id) {
      const a = getAvatars().find((x) => x.id === id);
      if (!a) return;
      this.who = a;
      avatarImg(a);
      this.reset();
      this.state = 'playing';
      runPick.classList.add('hidden');
      this.hud();
      sound('select');
      this.loop();
    },

    jump() {
      if (this.state === 'over' && this.who) return this.begin(this.who.id);
      if (this.state !== 'playing' || this.jumps >= 2) return;
      this.vy = this.jumps === 0 ? JUMP_V : JUMP_V * 0.85;
      this.jumps += 1;
      sound('click');
    },

    spawn() {
      const others = getAvatars().filter((a) => !this.who || a.id !== this.who.id);
      const roll = Math.random();
      let width = 16;
      if (others.length && roll < 0.14) {
        // A bestie strolls by: run into them for a high five
        const pal = others[Math.floor(Math.random() * others.length)];
        avatarImg(pal);
        this.things.push({ kind: 'pal', pal, x: W + 4, y: GROUND - 18, w: 16, h: 18, walk: 22 });
      } else if (roll < 0.34) {
        // An arc of gifts to jump for
        const n = 3;
        for (let i = 0; i < n; i++) {
          const lift = Math.sin((i / (n - 1)) * Math.PI) * 14;
          this.things.push({ kind: 'gift', x: W + 4 + i * 14, y: GROUND - 32 - lift, w: 8, h: 8 });
        }
        width = n * 14;
      } else {
        // Coal: small, big, or a pair as the game speeds up
        const big = Math.random() < Math.min(0.45, this.t / 60);
        const s = big ? 2 : 1.5;
        this.things.push({ kind: 'coal', x: W + 4, y: GROUND - 7 * s, w: 8 * s, h: 7 * s, s });
        width = 8 * s;
        if (this.t > 15 && !big && Math.random() < 0.3) {
          this.things.push({ kind: 'coal', x: W + 4 + 8 * s, y: GROUND - 7 * s, w: 8 * s, h: 7 * s, s });
          width *= 2;
        }
      }
      this.gap = width + 60 + Math.random() * 80 + this.speed * 0.35;
    },

    update(dt) {
      for (const p of this.pops) {
        p.t -= dt;
        p.y -= 16 * dt;
      }
      this.pops = this.pops.filter((p) => p.t > 0);
      this.shake = Math.max(0, this.shake - dt);
      if (this.state !== 'playing') return;

      this.t += dt;
      this.speed = Math.min(165, 72 + this.t * 2.6);
      const move = this.speed * dt;
      this.dist += move;

      // runner physics
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND - 18) {
        this.y = GROUND - 18;
        this.vy = 0;
        this.jumps = 0;
      }

      this.gap -= move;
      if (this.gap <= 0) this.spawn();

      const me = { x: RUN_X + 3, y: this.y + 2, w: 10, h: 15 };
      for (const th of this.things) {
        th.x -= move;
        if (th.kind === 'pal') {
          th.x -= th.walk * dt * (th.hi5 ? -1 : 0.4);
          if (th.hi5) {
            th.vy = (th.vy || -120) + GRAVITY * 0.5 * dt;
            th.y = Math.min(GROUND - 18, th.y + th.vy * dt);
          }
        }
        if (th.dead || th.hi5) continue;
        const box = th.kind === 'coal' ? { x: th.x + th.s, y: th.y + th.s, w: th.w - 2 * th.s, h: th.h - th.s } : th;
        if (!overlap(me, box)) continue;
        if (th.kind === 'coal') return this.gameOver();
        if (th.kind === 'gift') {
          th.dead = true;
          this.bonus += 10;
          sound('click');
          this.pops.push({ x: th.x + 4, y: th.y - 2, text: '+10', t: 0.6, color: '#8e161b' });
        } else {
          th.hi5 = true;
          this.hi5s += 1;
          this.bonus += 25;
          sound('claim');
          this.pops.push({ x: th.x + 8, y: th.y - 8, text: `HI5 ${th.pal.name.toUpperCase()}!`, t: 1, color: '#c9272d' });
        }
      }
      this.things = this.things.filter((th) => !th.dead && th.x > -40 && th.x < W + 120);
      this.hud();
    },

    gameOver() {
      this.state = 'over';
      this.shake = 0.3;
      const score = this.score();
      const newBest = score > this.best;
      if (newBest) {
        this.best = score;
        this.bestWho = this.who.name;
        localStorage.setItem(RUN_BEST_KEY, String(this.best));
        localStorage.setItem(RUN_WHO_KEY, this.bestWho);
      }
      this.hud();
      sound(newBest && score > 0 ? 'birthday' : 'delete');
      const hi5 = this.hi5s ? ` · ${this.hi5s} high five${this.hi5s > 1 ? 's' : ''}` : '';
      setTimeout(() => {
        if (this.state !== 'over') return;
        this.renderPick(
          newBest && score > 0
            ? `NEW BEST! ${this.who.name} scored ${score}${hi5} ♥ go again?`
            : `BONK! ${this.who.name} scored ${score}${hi5} · go again?`
        );
      }, 700);
    },

    drawRunner(a, x, y, t, airborne) {
      const img = avatarImg(a);
      if (img.complete && img.naturalWidth) rctx.drawImage(img, Math.round(x), Math.round(y) - (a.partyHat ? 3 : 0));
      else {
        rctx.fillStyle = '#ffb3be';
        rctx.fillRect(Math.round(x) + 4, Math.round(y) + 4, 8, 12);
      }
      // little legs that patter while running
      rctx.fillStyle = '#2a1112';
      const fx = Math.round(x);
      const fy = Math.round(y) + 16;
      if (airborne) {
        rctx.fillRect(fx + 5, fy, 2, 1);
        rctx.fillRect(fx + 9, fy, 2, 1);
      } else {
        const f = Math.floor(t * 12) % 2;
        rctx.fillRect(fx + 5, fy, 2, f ? 2 : 1);
        rctx.fillRect(fx + 9, fy, 2, f ? 1 : 2);
      }
    },

    draw() {
      rctx.save();
      if (this.shake > 0) rctx.translate(Math.round((Math.random() - 0.5) * 4), 0);
      const off = Math.round(this.dist || 0);

      // sky: cream with a grid that scrolls slower than the floor
      rctx.fillStyle = '#faf2e6';
      rctx.fillRect(-4, 0, W + 8, H);
      rctx.fillStyle = '#ebd6c2';
      const gx = Math.round(off * 0.4) % 16;
      for (let x = -gx; x < W; x += 16) rctx.fillRect(x, 0, 1, GROUND);
      for (let y = 0; y < GROUND; y += 16) rctx.fillRect(0, y, W, 1);
      // drifting hearts in the background
      for (let i = 0; i < 4; i++) {
        const hx = ((i * 53 - off * 0.25) % (W + 20) + W + 20) % (W + 20) - 10;
        drawSpriteOn(rctx, 'heart', hx, 30 + ((i * 37) % 70), 1, 0.35);
      }

      // floor
      rctx.fillStyle = '#b12025';
      rctx.fillRect(0, GROUND, W, H - GROUND);
      rctx.fillStyle = '#8e161b';
      for (let x = -(off % 8); x < W; x += 8) rctx.fillRect(x, GROUND, 4, 2);
      rctx.fillStyle = '#c9272d';
      for (let x = -(off % 24); x < W; x += 24) rctx.fillRect(x + 6, GROUND + 9, 8, 2);

      for (const th of this.things) {
        if (th.kind === 'coal') drawSpriteOn(rctx, 'coal', th.x, th.y, th.s);
        else if (th.kind === 'gift') drawSpriteOn(rctx, 'gift', th.x, th.y, 1);
        else {
          this.drawRunner(th.pal, th.x, th.y, this.t + 0.3, th.hi5 && th.y < GROUND - 18);
          if (!th.hi5) {
            rctx.font = '4px "Press Start 2P", monospace';
            rctx.textAlign = 'center';
            rctx.fillStyle = '#7a5233';
            rctx.fillText(th.pal.name.toUpperCase(), Math.round(th.x + 8), Math.round(th.y) - (th.pal.partyHat ? 6 : 3));
          }
        }
      }

      if (this.who) this.drawRunner(this.who, RUN_X, this.y, this.t, this.y < GROUND - 18);

      for (const p of this.pops) {
        rctx.font = '5px "Press Start 2P", monospace';
        rctx.textAlign = 'center';
        rctx.fillStyle = p.color;
        rctx.fillText(p.text, Math.round(Math.min(W - 30, Math.max(30, p.x))), Math.round(p.y));
      }
      rctx.restore();

      if (this.state === 'pick') {
        rctx.fillStyle = 'rgba(107, 17, 21, 0.35)';
        rctx.fillRect(0, 0, W, H);
      }
    },
  };

  // drawSprite for any canvas, with optional transparency
  function drawSpriteOn(c, name, x, y, scale = 1, alpha = 1) {
    const rows = SPRITES[name];
    c.globalAlpha = alpha;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const col = PAL[rows[j][i]];
        if (!col) continue;
        c.fillStyle = col;
        c.fillRect(Math.round(x + i * scale), Math.round(y + j * scale), Math.ceil(scale), Math.ceil(scale));
      }
    }
    c.globalAlpha = 1;
  }

  runCanvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    run.jump();
  });
  runPickList.addEventListener('click', (e) => {
    const btn = e.target.closest('.run-pick-btn');
    if (btn) run.begin(btn.dataset.id);
  });
  // ======================= PARTY PANIC =======================
  // Top-down party rescue starring everyone's avatars. Each level: collect the party
  // stuff scattered around a room and bring it to the birthday bestie's cake before
  // time runs out. Carry several at once for combo points (but you get slower), dodge
  // grumpy rain clouds and bouncing coal, grab power-ups, blast confetti to stun the
  // party poopers, and high-five the other friends so they fetch things for you.
  const PARTY_BEST_KEY = 'pass_party_best';
  const PARTY_WHO_KEY = 'pass_party_best_who';
  const partyCanvas = document.getElementById('partyCanvas');
  const pctx = partyCanvas.getContext('2d');
  partyCanvas.width = W;
  partyCanvas.height = H;
  pctx.imageSmoothingEnabled = false;
  const partyScoreEl = document.getElementById('partyScore');
  const partyLivesEl = document.getElementById('partyLives');
  const partyBestEl = document.getElementById('partyBest');
  const partyPick = document.getElementById('partyPick');
  const partyPickList = document.getElementById('partyPickList');
  const partyMsg = document.getElementById('partyMsg');
  const partyBlastBtn = document.getElementById('partyBlast');

  const TOP = 14; // status band at the top of the canvas
  const CAKE = { x: 66, y: 96, w: 28, h: 16 }; // the birthday table, middle of every room
  const CAKE_CX = CAKE.x + CAKE.w / 2;
  const PARTY_STUFF = ['gift', 'cherry', 'flower', 'crown', 'mushroom', 'balloon'];
  const MAX_CARRY = 3;
  const MAX_LIVES = 5;
  const BLAST_COOLDOWN = 7;
  const BLAST_RADIUS = 40;
  const CONFETTI = ['#ff8f9c', '#ffd66b', '#7fa7d9', '#c9272d', '#fff8ee', '#3f8f4a'];
  const PARTY_KEYS = {
    ArrowUp: 'up', w: 'up', W: 'up',
    ArrowDown: 'down', s: 'down', S: 'down',
    ArrowLeft: 'left', a: 'left', A: 'left',
    ArrowRight: 'right', d: 'right', D: 'right',
  };

  const FURNITURE = {
    sofa: { body: '#c9272d', top: '#ff8f9c', edge: '#8e161b' },
    table: { body: '#b98b5e', top: '#d9ad7c', edge: '#7a5233' },
    hedge: { body: '#3f8f4a', top: '#6dbb6f', edge: '#2a5e30' },
    counter: { body: '#fff8ee', top: '#ffffff', edge: '#b7aba1' },
  };
  const ROOMS = [
    {
      name: 'LIVING ROOM', floor: '#faf2e6', line: '#ebd6c2',
      walls: [
        { k: 'sofa', x: 8, y: 26, w: 40, h: 12 }, { k: 'sofa', x: 112, y: 26, w: 40, h: 12 },
        { k: 'table', x: 14, y: 110, w: 22, h: 14 }, { k: 'table', x: 124, y: 110, w: 22, h: 14 },
        { k: 'plant', x: 6, y: 168, w: 10, h: 12 }, { k: 'plant', x: 144, y: 168, w: 10, h: 12 },
        { k: 'plant', x: 75, y: 40, w: 10, h: 12 },
      ],
    },
    {
      name: 'GARDEN', floor: '#e3efd2', line: '#cfe0b8',
      walls: [
        { k: 'hedge', x: 0, y: 60, w: 40, h: 8 }, { k: 'hedge', x: 120, y: 60, w: 40, h: 8 },
        { k: 'hedge', x: 0, y: 146, w: 36, h: 8 }, { k: 'hedge', x: 124, y: 146, w: 36, h: 8 },
        { k: 'plant', x: 40, y: 28, w: 10, h: 12 }, { k: 'plant', x: 110, y: 28, w: 10, h: 12 },
        { k: 'plant', x: 30, y: 176, w: 10, h: 12 }, { k: 'plant', x: 120, y: 176, w: 10, h: 12 },
      ],
    },
    {
      name: 'KITCHEN', floor: '#f6e7d8', line: '#e6cdb6', checker: true,
      walls: [
        { k: 'counter', x: 0, y: 14, w: 60, h: 12 }, { k: 'counter', x: 100, y: 14, w: 60, h: 12 },
        { k: 'counter', x: 0, y: 70, w: 12, h: 50 }, { k: 'counter', x: 148, y: 70, w: 12, h: 50 },
        { k: 'table', x: 30, y: 150, w: 24, h: 14 }, { k: 'table', x: 106, y: 150, w: 24, h: 14 },
      ],
    },
    {
      name: 'PARTY HALL', floor: '#fbe3e6', line: '#f3cdd2',
      walls: [
        { k: 'sofa', x: 30, y: 44, w: 12, h: 36 }, { k: 'sofa', x: 118, y: 44, w: 12, h: 36 },
        { k: 'table', x: 28, y: 132, w: 30, h: 10 }, { k: 'table', x: 102, y: 132, w: 30, h: 10 },
        { k: 'plant', x: 75, y: 30, w: 10, h: 12 }, { k: 'plant', x: 8, y: 178, w: 10, h: 12 },
        { k: 'plant', x: 142, y: 178, w: 10, h: 12 },
      ],
    },
  ];

  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // A bestie on a canvas: (fx, fy) is the middle of their feet
  function drawBestie(c, a, fx, fy, t, moving, partyHat = false) {
    const x = Math.round(fx - 8);
    const y = Math.round(fy - 18);
    c.fillStyle = 'rgba(42, 17, 18, 0.16)';
    c.fillRect(x + 3, Math.round(fy) - 1, 10, 2);
    const img = avatarImg(a);
    if (img.complete && img.naturalWidth) c.drawImage(img, x, y - (a.partyHat ? 3 : 0));
    else {
      c.fillStyle = '#ffb3be';
      c.fillRect(x + 4, y + 4, 8, 12);
    }
    if (partyHat && !a.partyHat) {
      const hat = [[7, -3, 2, '#ffe08a'], [7, -2, 2, '#ff5866'], [6, -1, 4, '#7fa7d9'], [6, 0, 4, '#ff5866'], [5, 1, 6, '#ffe08a']];
      for (const [hx, hy, hw, col] of hat) {
        c.fillStyle = col;
        c.fillRect(x + hx, y + hy, hw, 1);
      }
    }
    c.fillStyle = '#2a1112';
    const f = moving ? Math.floor(t * 10) % 2 : 0;
    c.fillRect(x + 5, y + 16, 2, f ? 1 : 2);
    c.fillRect(x + 9, y + 16, 2, f ? 2 : 1);
  }

  function drawFurniture(c, f) {
    c.fillStyle = 'rgba(42, 17, 18, 0.12)';
    c.fillRect(f.x + 2, f.y + f.h, f.w - 2, 2);
    if (f.k === 'plant') {
      c.fillStyle = '#b98b5e';
      c.fillRect(f.x + 2, f.y + f.h - 5, f.w - 4, 5);
      c.fillStyle = '#7a5233';
      c.fillRect(f.x + 2, f.y + f.h - 5, f.w - 4, 1);
      c.fillStyle = '#3f8f4a';
      c.fillRect(f.x, f.y, f.w, f.h - 5);
      c.fillStyle = '#6dbb6f';
      c.fillRect(f.x + 2, f.y + 1, 3, 3);
      c.fillRect(f.x + f.w - 4, f.y + 3, 2, 2);
      return;
    }
    const s = FURNITURE[f.k];
    c.fillStyle = s.edge;
    c.fillRect(f.x, f.y, f.w, f.h);
    c.fillStyle = s.body;
    c.fillRect(f.x, f.y, f.w, f.h - 3);
    c.fillStyle = s.top;
    c.fillRect(f.x + 1, f.y + 1, f.w - 2, 2);
  }

  const party = {
    best: Number(localStorage.getItem(PARTY_BEST_KEY)) || 0,
    bestWho: localStorage.getItem(PARTY_WHO_KEY) || '',
    state: 'pick', // pick | intro | playing | clear | over
    who: null,
    raf: 0,
    last: 0,
    keys: { up: false, down: false, left: false, right: false },
    pointer: null,

    blank() {
      Object.assign(this, {
        room: ROOMS[0], walls: ROOMS[0].walls, level: 0, score: 0, lives: 3, t: 0, stateT: 0,
        player: { x: 80, y: 190, moving: false }, carry: [], trail: [], items: [], guests: [],
        enemies: [], powerups: [], particles: [], pops: [], rings: [], birthday: null,
        time: 1, timeMax: 1, required: 0, delivered: 0, inv: 0, star: 0, shoes: 0,
        blastCd: 0, powerTimer: 8, shake: 0, hop: 0, fullPop: 0, bonus: 0,
      });
    },

    hud() {
      partyScoreEl.textContent = String(this.score).padStart(5, '0');
      partyBestEl.textContent = String(this.best).padStart(5, '0');
      const hearts = '♥'.repeat(Math.max(0, this.lives)) + '♡'.repeat(Math.max(0, 3 - this.lives));
      if (partyLivesEl.textContent !== hearts) partyLivesEl.textContent = hearts;
      const ready = this.state === 'playing' && this.blastCd <= 0;
      const label = ready || this.state !== 'playing' ? '✨ CONFETTI BLAST' : `✨ BLAST IN ${Math.ceil(this.blastCd)}`;
      if (partyBlastBtn.textContent !== label) partyBlastBtn.textContent = label;
      partyBlastBtn.disabled = !ready;
    },

    collides(box) {
      return overlap(box, CAKE) || this.walls.some((w) => overlap(box, w));
    },

    // A random open spot (top-left of an 8px thing) away from furniture, the cake and you
    freeSpot(avoidPlayer = true) {
      for (let i = 0; i < 300; i++) {
        const x = 6 + Math.random() * (W - 20);
        const y = TOP + 8 + Math.random() * (H - TOP - 20);
        if (this.walls.some((w) => overlap({ x: x - 3, y: y - 3, w: 14, h: 14 }, w))) continue;
        if (overlap({ x, y, w: 8, h: 8 }, { x: CAKE.x - 10, y: CAKE.y - 26, w: CAKE.w + 20, h: CAKE.h + 36 })) continue;
        if (avoidPlayer && dist(x + 4, y + 4, this.player.x, this.player.y - 8) < 34) continue;
        if (this.items.some((it) => Math.abs(it.x - x) < 11 && Math.abs(it.y - y) < 11)) continue;
        return { x, y };
      }
      return { x: 20, y: TOP + 40 };
    },

    renderPick(msg) {
      renderPicker(partyPickList, partyMsg, this.who && this.who.id, msg);
    },

    ready() {
      this.stop();
      this.blank();
      this.state = 'pick';
      this.hud();
      this.renderPick();
      this.loop();
    },

    loop() {
      cancelAnimationFrame(this.raf);
      this.last = performance.now();
      const step = (now) => {
        const dt = Math.min(0.05, (now - this.last) / 1000 || 0);
        this.last = now;
        this.update(dt);
        this.draw();
        this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    },

    stop() {
      cancelAnimationFrame(this.raf);
      this.pointer = null;
      for (const k of Object.keys(this.keys)) this.keys[k] = false;
    },

    newGame(id) {
      const a = getAvatars().find((x) => x.id === id);
      if (!a) return;
      this.who = a;
      avatarImg(a);
      this.blank();
      partyPick.classList.add('hidden');
      sound('select');
      this.nextLevel();
      this.loop();
    },

    nextLevel() {
      this.level += 1;
      const lv = this.level;
      this.room = ROOMS[(lv - 1) % ROOMS.length];
      this.walls = this.room.walls;
      this.player = { x: 80, y: 190, moving: false };
      this.carry = [];
      this.trail = [];
      this.items = [];
      this.powerups = [];
      this.rings = [];
      const friends = getAvatars().filter((a) => a.id !== this.who.id);
      friends.forEach(avatarImg);
      this.birthday = friends.length ? friends[(lv - 1) % friends.length] : null;
      this.required = Math.min(14, 4 + lv * 2);
      this.delivered = 0;
      for (let i = 0; i < this.required; i++) {
        this.items.push({ kind: pick(PARTY_STUFF), ...this.freeSpot(), phase: Math.random() * 6 });
      }
      this.guests = friends
        .filter((a) => a !== this.birthday)
        .map((pal) => {
          const s = this.freeSpot();
          return { pal, x: s.x + 4, y: s.y + 8, state: 'wander', tx: s.x, ty: s.y, cd: 0, carry: null, target: null };
        });
      this.enemies = [];
      const clouds = Math.min(4, 1 + Math.floor((lv - 1) / 2));
      const coals = Math.min(4, Math.floor(lv / 2));
      for (let i = 0; i < clouds; i++) this.enemies.push(this.makeCloud(i));
      for (let i = 0; i < coals; i++) this.enemies.push(this.makeCoal());
      this.timeMax = this.time = Math.round(30 + this.required * 3);
      this.blastCd = 0;
      this.inv = 0;
      this.star = 0;
      this.shoes = 0;
      this.powerTimer = 7;
      this.state = 'intro';
      this.stateT = 1.8;
      this.hud();
    },

    makeCloud(i = Math.floor(Math.random() * 4)) {
      const corners = [[14, TOP + 12], [W - 14, TOP + 12], [14, H - 16], [W - 14, H - 16]];
      const [x, y] = corners[i % 4];
      return { kind: 'cloud', x, y, stun: 1, dead: false, phase: Math.random() * 6 };
    },

    makeCoal() {
      const s = this.freeSpot();
      const sp = 36 + this.level * 3;
      return { kind: 'coal', x: s.x + 4, y: s.y + 4, vx: (Math.random() < 0.5 ? -1 : 1) * sp, vy: (Math.random() < 0.5 ? -1 : 1) * sp * 0.8, stun: 0.8, dead: false };
    },

    pop(text, x, y, color = '#8e161b', t = 0.8) {
      this.pops.push({ text, x, y, color, t });
    },

    confetti(x, y, n, spread = 60) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = spread * (0.3 + Math.random() * 0.7);
        this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: 0.6 + Math.random() * 0.5, color: pick(CONFETTI) });
      }
    },

    blast() {
      if (this.state === 'over' && this.who) return this.newGame(this.who.id);
      if (this.state !== 'playing' || this.blastCd > 0) return;
      this.blastCd = BLAST_COOLDOWN;
      const px = this.player.x;
      const py = this.player.y - 8;
      this.rings.push({ x: px, y: py, r: 4, t: 0.35 });
      this.confetti(px, py, 24, 90);
      let hit = 0;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const d = dist(e.x, e.y, px, py);
        if (d > BLAST_RADIUS) continue;
        hit += 1;
        e.stun = 3;
        // knock them back a little
        const k = (BLAST_RADIUS - d) / Math.max(d, 1);
        e.x = Math.max(8, Math.min(W - 8, e.x + (e.x - px) * k * 0.5));
        e.y = Math.max(TOP + 8, Math.min(H - 8, e.y + (e.y - py) * k * 0.5));
        if (e.kind === 'coal' && this.collides({ x: e.x - 5, y: e.y - 5, w: 10, h: 10 })) {
          const s = this.freeSpot();
          e.x = s.x + 4;
          e.y = s.y + 4;
        }
      }
      if (hit) this.pop(hit > 1 ? `STUNNED x${hit}!` : 'STUNNED!', px, py - 14, '#c9272d');
      sound('select');
      this.hud();
    },

    hurt(reason) {
      this.lives -= 1;
      this.inv = 2;
      this.shake = 0.3;
      sound('delete');
      this.pop(reason, this.player.x, this.player.y - 22, '#2a1112');
      // drop everything you were carrying nearby
      for (const kind of this.carry) {
        let spot = null;
        for (let i = 0; i < 25 && !spot; i++) {
          const x = this.player.x - 4 + (Math.random() - 0.5) * 44;
          const y = this.player.y - 8 + (Math.random() - 0.5) * 44;
          const box = { x: x - 2, y: y - 2, w: 12, h: 12 };
          if (x > 4 && x < W - 12 && y > TOP + 4 && y < H - 10 && !this.collides(box)) spot = { x, y };
        }
        this.items.push({ kind, ...(spot || this.freeSpot(false)), phase: Math.random() * 6 });
      }
      this.carry = [];
      this.trail = [];
      if (this.lives <= 0) this.gameOver();
    },

    deliver(n, byGuest) {
      const mult = 1 + (this.level - 1) * 0.25;
      const pts = Math.round((byGuest ? 10 : (10 * n * (n + 1)) / 2) * mult);
      this.score += pts;
      this.delivered += n;
      this.hop = 0.5;
      this.confetti(CAKE_CX, CAKE.y, 8 + n * 6);
      if (byGuest) this.pop(`+${pts}`, CAKE_CX, CAKE.y - 22, '#3f8f4a');
      else {
        this.pop(n > 1 ? `x${n} COMBO +${pts}` : `+${pts}`, CAKE_CX, CAKE.y - 22, n > 1 ? '#c9272d' : '#8e161b', 1);
        sound(n >= 2 ? 'claim' : 'add');
      }
      if (this.delivered >= this.required) {
        this.state = 'clear';
        this.stateT = 2.6;
        this.bonus = Math.ceil(this.time) * 2 * this.level;
        this.score += this.bonus;
        this.pops = [];
        setTimeout(() => sound('birthday'), 150);
      }
    },

    gameOver() {
      this.state = 'over';
      this.stateT = 0;
      const newBest = this.score > this.best;
      if (newBest) {
        this.best = this.score;
        this.bestWho = this.who.name;
        localStorage.setItem(PARTY_BEST_KEY, String(this.best));
        localStorage.setItem(PARTY_WHO_KEY, this.bestWho);
      }
      this.hud();
      setTimeout(() => sound(newBest && this.score > 0 ? 'birthday' : 'toggle'), 300);
      setTimeout(() => {
        if (this.state !== 'over') return;
        const how = `${this.who.name} reached level ${this.level} with ${this.score} points`;
        this.renderPick(newBest && this.score > 0 ? `NEW BEST! ${how} ♥ play again?` : `PARTY OVER! ${how} · play again?`);
      }, 900);
    },

    update(dt) {
      this.t += dt;
      for (const p of this.particles) {
        p.t -= dt;
        p.vy += 120 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
      }
      this.particles = this.particles.filter((p) => p.t > 0);
      for (const p of this.pops) {
        p.t -= dt;
        p.y -= 14 * dt;
      }
      this.pops = this.pops.filter((p) => p.t > 0);
      for (const r of this.rings) {
        r.t -= dt;
        r.r += (BLAST_RADIUS / 0.35) * dt;
      }
      this.rings = this.rings.filter((r) => r.t > 0);
      this.shake = Math.max(0, this.shake - dt);
      this.hop = Math.max(0, this.hop - dt);

      if (this.state === 'intro') {
        this.stateT -= dt;
        if (this.stateT <= 0) this.state = 'playing';
        return this.hud();
      }
      if (this.state === 'clear') {
        this.stateT -= dt;
        if (Math.random() < 0.5) this.confetti(Math.random() * W, TOP + 4, 2, 30);
        if (this.stateT <= 0) this.nextLevel();
        return this.hud();
      }
      if (this.state !== 'playing') return;

      // ---- timers ----
      this.time -= dt;
      this.inv = Math.max(0, this.inv - dt);
      this.star = Math.max(0, this.star - dt);
      this.shoes = Math.max(0, this.shoes - dt);
      this.blastCd = Math.max(0, this.blastCd - dt);
      this.fullPop = Math.max(0, this.fullPop - dt);
      if (this.time <= 0) {
        this.time = 20;
        this.timeMax = Math.max(this.timeMax, 20);
        this.hurt('TIME!');
        if (this.state !== 'playing') return;
      }

      // ---- you ----
      const p = this.player;
      let dx = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      let dy = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0);
      if (!dx && !dy && this.pointer) {
        const ox = this.pointer.x - p.x;
        const oy = this.pointer.y - (p.y - 8);
        if (Math.hypot(ox, oy) > 5) {
          dx = ox;
          dy = oy;
        }
      }
      const len = Math.hypot(dx, dy);
      p.moving = len > 0;
      if (len) {
        // carrying more slows you down: that's the trade-off for combos
        const speed = 64 * (this.shoes > 0 ? 1.5 : 1) * (1 - 0.09 * this.carry.length);
        const mx = (dx / len) * speed * dt;
        const my = (dy / len) * speed * dt;
        p.x = Math.max(6, Math.min(W - 6, p.x + mx));
        if (this.collides({ x: p.x - 5, y: p.y - 5, w: 10, h: 5 })) p.x -= mx;
        p.y = Math.max(TOP + 18, Math.min(H - 1, p.y + my));
        if (this.collides({ x: p.x - 5, y: p.y - 5, w: 10, h: 5 })) p.y -= my;
        p.x = Math.max(6, Math.min(W - 6, p.x));
        const lastT = this.trail[this.trail.length - 1];
        if (!lastT || dist(lastT.x, lastT.y, p.x, p.y) > 1.5) {
          this.trail.push({ x: p.x, y: p.y });
          if (this.trail.length > 40) this.trail.shift();
        }
      }
      const bx = p.x;
      const by = p.y - 8;

      // ---- pick things up ----
      for (const it of this.items) {
        if (dist(it.x + 4, it.y + 4, bx, by) > 11) continue;
        if (this.carry.length >= MAX_CARRY) {
          if (!this.fullPop) this.pop('HANDS FULL!', bx, by - 14, '#7a5233');
          this.fullPop = 1.2;
          break;
        }
        it.taken = true;
        this.carry.push(it.kind);
        sound('click');
      }
      this.items = this.items.filter((it) => !it.taken);

      // ---- bring them to the cake ----
      if (this.carry.length && overlap({ x: p.x - 13, y: p.y - 13, w: 26, h: 18 }, CAKE)) {
        const n = this.carry.length;
        this.carry = [];
        this.trail = [];
        this.deliver(n, false);
        if (this.state !== 'playing') return this.hud();
      }

      // ---- power-ups ----
      this.powerTimer -= dt;
      if (this.powerTimer <= 0 && !this.powerups.length) {
        const kinds = ['star', 'shoes', 'clock'];
        if (this.lives < MAX_LIVES) kinds.push('heart');
        this.powerups.push({ kind: pick(kinds), ...this.freeSpot(), life: 9 });
        this.powerTimer = 9 + Math.random() * 6;
      }
      for (const pu of this.powerups) {
        pu.life -= dt;
        if (dist(pu.x + 4, pu.y + 4, bx, by) > 11) continue;
        pu.life = 0;
        sound('claim');
        if (pu.kind === 'star') {
          this.star = 6;
          this.pop('SUPERSTAR!', bx, by - 14, '#c9272d');
        } else if (pu.kind === 'shoes') {
          this.shoes = 7;
          this.pop('ZOOM!', bx, by - 14, '#7a5233');
        } else if (pu.kind === 'clock') {
          this.time += 10;
          this.timeMax = Math.max(this.timeMax, this.time);
          this.pop('+10 SEC', bx, by - 14, '#4f78b0');
        } else {
          this.lives = Math.min(MAX_LIVES, this.lives + 1);
          this.pop('+1 LIFE', bx, by - 14, '#c9272d');
        }
      }
      this.powerups = this.powerups.filter((pu) => pu.life > 0);

      // ---- party poopers ----
      for (const e of this.enemies) {
        if (e.dead) {
          e.respawn -= dt;
          if (e.respawn <= 0) Object.assign(e, e.kind === 'cloud' ? this.makeCloud() : this.makeCoal());
          continue;
        }
        e.stun = Math.max(0, e.stun - dt);
        if (e.stun <= 0) {
          if (e.kind === 'cloud') {
            const sp = Math.min(46, 22 + this.level * 2.5) * (this.star > 0 ? -0.6 : 1); // they flee a superstar
            const ox = bx - e.x;
            const oy = by - e.y;
            const d = Math.hypot(ox, oy) || 1;
            e.x = Math.max(8, Math.min(W - 8, e.x + (ox / d) * sp * dt + Math.sin(this.t * 2 + e.phase) * 6 * dt));
            e.y = Math.max(TOP + 8, Math.min(H - 6, e.y + (oy / d) * sp * dt));
          } else {
            e.x += e.vx * dt;
            if (e.x < 6 || e.x > W - 6 || this.collides({ x: e.x - 5, y: e.y - 5, w: 10, h: 10 })) {
              e.x -= e.vx * dt;
              e.vx *= -1;
            }
            e.y += e.vy * dt;
            if (e.y < TOP + 6 || e.y > H - 6 || this.collides({ x: e.x - 5, y: e.y - 5, w: 10, h: 10 })) {
              e.y -= e.vy * dt;
              e.vy *= -1;
            }
          }
        }
        if (dist(e.x, e.y, bx, by) > 9) continue;
        if (this.star > 0) {
          e.dead = true;
          e.respawn = 6;
          this.score += 15;
          this.confetti(e.x, e.y, 14, 70);
          this.pop('POOF! +15', e.x, e.y - 8, '#c9272d');
          sound('claim');
        } else if (e.stun <= 0 && this.inv <= 0) {
          this.hurt(e.kind === 'cloud' ? 'SOAKED!' : 'OUCH!');
          if (this.state !== 'playing') return;
        }
      }

      // ---- friends: high-five them and they fetch something for you ----
      for (const g of this.guests) {
        g.cd = Math.max(0, g.cd - dt);
        let tx = g.tx;
        let ty = g.ty;
        let sp = 18;
        if (g.state === 'fetch') {
          if (!this.items.includes(g.target)) {
            g.target = this.items.find((it) => !it.reserved) || null;
            if (g.target) g.target.reserved = g;
            else g.state = 'wander';
          }
          if (g.target) {
            tx = g.target.x + 4;
            ty = g.target.y + 8;
            sp = 44;
            if (dist(g.x, g.y, tx, ty) < 4) {
              g.target.taken = true;
              g.carry = g.target.kind;
              g.target = null;
              g.state = 'return';
              this.items = this.items.filter((it) => !it.taken);
            }
          }
        }
        if (g.state === 'return') {
          tx = CAKE_CX + (g.x < CAKE_CX ? -20 : 20);
          ty = CAKE.y + CAKE.h + 4;
          sp = 44;
          if (dist(g.x, g.y, tx, ty) < 5) {
            g.carry = null;
            g.state = 'wander';
            g.cd = 9;
            this.deliver(1, true);
            if (this.state !== 'playing') return this.hud();
          }
        }
        if (g.state === 'wander' && dist(g.x, g.y, tx, ty) < 3) {
          const s = this.freeSpot(false);
          g.tx = tx = s.x + 4;
          g.ty = ty = s.y + 8;
        }
        const ox = tx - g.x;
        const oy = ty - g.y;
        const d = Math.hypot(ox, oy);
        g.moving = d > 1;
        if (d > 1) {
          g.x += (ox / d) * Math.min(d, sp * dt);
          g.y += (oy / d) * Math.min(d, sp * dt);
        }
        if (g.state === 'wander' && g.cd <= 0 && dist(g.x, g.y - 8, bx, by) < 13) {
          // go for the closest thing nobody else is fetching
          let bestD = Infinity;
          g.target = null;
          for (const it of this.items) {
            const dd = dist(it.x, it.y, g.x, g.y);
            if (!it.reserved && dd < bestD) {
              bestD = dd;
              g.target = it;
            }
          }
          if (g.target) {
            g.target.reserved = g;
            g.state = 'fetch';
            this.score += 5;
            sound('claim');
            this.pop(`HI5 ${g.pal.name.toUpperCase()}!`, g.x, g.y - 24, '#3f8f4a', 1);
          }
        }
      }
      this.hud();
    },

    draw() {
      const c = pctx;
      c.save();
      if (this.shake > 0) c.translate(Math.round((Math.random() - 0.5) * 4), 0);
      const room = this.room;

      // floor
      c.fillStyle = room.floor;
      c.fillRect(-4, 0, W + 8, H);
      c.fillStyle = room.line;
      if (room.checker) {
        for (let y = TOP; y < H; y += 16) for (let x = ((y - TOP) / 16) % 2 ? 16 : 0; x < W; x += 32) c.fillRect(x, y, 16, 16);
      } else {
        for (let x = 0; x < W; x += 16) c.fillRect(x, TOP, 1, H);
        for (let y = TOP; y < H; y += 16) c.fillRect(0, y, W, 1);
      }
      // party rug under the cake
      c.fillStyle = '#ffb3be';
      c.fillRect(CAKE.x - 8, CAKE.y - 6, CAKE.w + 16, CAKE.h + 18);
      c.fillStyle = '#ff8f9c';
      for (let x = CAKE.x - 8; x < CAKE.x + CAKE.w + 8; x += 4) {
        c.fillRect(x, CAKE.y - 6, 2, 2);
        c.fillRect(x + 2, CAKE.y + CAKE.h + 10, 2, 2);
      }

      for (const f of this.walls) drawFurniture(c, f);

      // the birthday bestie, standing behind their cake
      if (this.birthday) {
        const jump = this.hop > 0 ? Math.sin((this.hop / 0.5) * Math.PI) * 5 : 0;
        drawBestie(c, this.birthday, CAKE_CX, CAKE.y + 4 - jump, this.t, false, true);
      }
      drawFurniture(c, { k: 'table', ...CAKE });
      drawSpriteOn(c, 'cake', CAKE_CX - 6, CAKE.y - 5, 1.5);
      if (Math.floor(this.t * 6) % 2) {
        c.fillStyle = '#ffd66b';
        c.fillRect(CAKE_CX - 3, CAKE.y - 7, 1, 1);
        c.fillRect(CAKE_CX + 2, CAKE.y - 7, 1, 1);
      }

      // party stuff on the floor
      for (const it of this.items) {
        const bob = Math.round(Math.sin(this.t * 4 + it.phase));
        c.fillStyle = 'rgba(42, 17, 18, 0.12)';
        c.fillRect(Math.round(it.x) + 1, Math.round(it.y) + 9, 6, 1);
        drawSpriteOn(c, it.kind, it.x, it.y + bob);
      }
      for (const pu of this.powerups) {
        if (pu.life < 2.5 && Math.floor(this.t * 8) % 2) continue;
        const glow = Math.floor(this.t * 4) % 2;
        c.fillStyle = glow ? 'rgba(255, 214, 107, 0.55)' : 'rgba(255, 214, 107, 0.3)';
        c.fillRect(Math.round(pu.x) - 2, Math.round(pu.y) - 2, 12, 12);
        drawSpriteOn(c, pu.kind, pu.x, pu.y);
      }

      // people, back to front
      const people = [...this.guests.map((g) => ({ y: g.y, g }))];
      if (this.who && this.state !== 'pick') people.push({ y: this.player.y, me: true });
      people.sort((a, b) => a.y - b.y);
      for (const ent of people) {
        if (ent.me) {
          const p = this.player;
          // what you're carrying trails behind you
          this.carry.forEach((kind, i) => {
            const tp = this.trail[Math.max(0, this.trail.length - 1 - (i + 1) * 7)] || p;
            drawSpriteOn(c, kind, tp.x - 4, tp.y - 14 + Math.round(Math.sin(this.t * 8 + i)));
          });
          if (this.inv > 0 && Math.floor(this.t * 12) % 2) continue;
          if (this.star > 0) {
            c.fillStyle = CONFETTI[Math.floor(this.t * 12) % CONFETTI.length];
            c.fillRect(Math.round(p.x) - 10, Math.round(p.y) - 20, 2, 2);
            c.fillRect(Math.round(p.x) + 8, Math.round(p.y) - 14, 2, 2);
            c.fillRect(Math.round(p.x) - 9, Math.round(p.y) - 4, 2, 2);
          }
          drawBestie(c, this.who, p.x, p.y, this.t, p.moving);
          if (this.shoes > 0 && p.moving) {
            c.fillStyle = 'rgba(255, 214, 107, 0.8)';
            c.fillRect(Math.round(p.x) - 11, Math.round(p.y) - 6, 3, 1);
            c.fillRect(Math.round(p.x) - 12, Math.round(p.y) - 3, 4, 1);
          }
        } else {
          const g = ent.g;
          drawBestie(c, g.pal, g.x, g.y, this.t + 0.4, g.moving);
          if (g.carry) drawSpriteOn(c, g.carry, g.x - 4, g.y - 28);
          else if (g.state === 'wander' && g.cd <= 0 && this.state === 'playing') {
            // little "high five me" hand
            if (Math.floor(this.t * 2) % 2) {
              c.fillStyle = '#ffd66b';
              c.fillRect(Math.round(g.x) + 6, Math.round(g.y) - 24, 3, 3);
              c.fillRect(Math.round(g.x) + 6, Math.round(g.y) - 21, 2, 1);
            }
          } else if (g.cd > 0) {
            c.font = '4px "Press Start 2P", monospace';
            c.textAlign = 'center';
            c.fillStyle = '#7a6a6a';
            c.fillText('z', Math.round(g.x) + 7, Math.round(g.y) - 20 - (Math.floor(this.t * 2) % 2));
          }
        }
      }

      // party poopers float over everything
      for (const e of this.enemies) {
        if (e.dead) continue;
        const stunned = e.stun > 0;
        c.globalAlpha = stunned ? 0.55 : 1;
        if (e.kind === 'cloud') {
          const bob = Math.round(Math.sin(this.t * 3 + e.phase));
          c.fillStyle = 'rgba(42, 17, 18, 0.12)';
          c.fillRect(Math.round(e.x) - 4, Math.round(e.y) + 9, 8, 2);
          drawSpriteOn(c, 'cloud', e.x - 5, e.y - 4 + bob);
          if (!stunned) {
            c.fillStyle = '#7fa7d9';
            for (let i = 0; i < 3; i++) c.fillRect(Math.round(e.x) - 3 + i * 3, Math.round(e.y) + 4 + ((Math.floor(this.t * 20) + i * 3) % 5), 1, 2);
          }
        } else {
          drawSpriteOn(c, 'coal', e.x - 6, e.y - 5, 1.5);
        }
        c.globalAlpha = 1;
        if (stunned) {
          const a = this.t * 6;
          c.fillStyle = '#ffd66b';
          c.fillRect(Math.round(e.x + Math.cos(a) * 6), Math.round(e.y - 8 + Math.sin(a) * 2), 2, 2);
          c.fillRect(Math.round(e.x - Math.cos(a) * 6), Math.round(e.y - 8 - Math.sin(a) * 2), 2, 2);
        }
      }

      for (const r of this.rings) {
        c.strokeStyle = `rgba(255, 214, 107, ${r.t / 0.35})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        c.stroke();
      }
      for (const p of this.particles) {
        c.fillStyle = p.color;
        c.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
      c.font = '5px "Press Start 2P", monospace';
      c.textAlign = 'center';
      for (const p of this.pops) {
        c.fillStyle = p.color;
        c.fillText(p.text, Math.round(Math.min(W - 34, Math.max(34, p.x))), Math.round(Math.max(TOP + 8, p.y)));
      }
      c.restore();

      // status band: level, time left, how much is delivered, blast ready
      c.fillStyle = '#6b1115';
      c.fillRect(0, 0, W, TOP);
      c.font = '5px "Press Start 2P", monospace';
      c.textAlign = 'left';
      c.fillStyle = '#ffd66b';
      c.fillText(`LV${this.level || 1}`, 3, 10);
      c.fillStyle = '#3a0a0c';
      c.fillRect(30, 5, 58, 5);
      const frac = Math.max(0, Math.min(1, this.time / this.timeMax));
      c.fillStyle = this.state === 'playing' && this.time < 10 && Math.floor(this.t * 4) % 2 ? '#ff8f9c' : '#ffd66b';
      c.fillRect(30, 5, Math.round(58 * frac), 5);
      drawSpriteOn(c, 'gift', 94, 3);
      c.fillStyle = '#fff8ee';
      c.fillText(`${this.delivered}/${this.required}`, 104, 10);
      drawSpriteOn(c, 'star', 148, 3, 1, this.blastCd > 0 ? 0.3 : 1);

      // big messages
      const say = (str, y, size, color) => {
        c.font = `${size}px "Press Start 2P", monospace`;
        c.textAlign = 'center';
        c.fillStyle = color;
        c.fillText(str, W / 2, y);
      };
      if (this.state === 'intro') {
        c.fillStyle = 'rgba(107, 17, 21, 0.82)';
        c.fillRect(0, 54, W, 58);
        say(`LEVEL ${this.level}`, 72, 9, '#fff8ee');
        say(room.name, 84, 5, '#ffb3be');
        const who = this.birthday ? `to ${this.birthday.name.toUpperCase()}` : 'to the cake';
        say(`bring ${this.required} things ${who}!`, 100, 5, '#ffd66b');
      } else if (this.state === 'clear') {
        c.fillStyle = 'rgba(107, 17, 21, 0.82)';
        c.fillRect(0, 54, W, 58);
        say('PARTY SAVED!', 74, 8, '#fff8ee');
        say(`time bonus +${this.bonus}`, 92, 5, '#ffd66b');
        if (this.birthday) say(`${this.birthday.name.toUpperCase()} IS HAPPY ♥`, 104, 5, '#ffb3be');
      } else if (this.state === 'over' || this.state === 'pick') {
        c.fillStyle = 'rgba(107, 17, 21, 0.45)';
        c.fillRect(0, 0, W, H);
      }
    },
  };

  function partyPointer(e) {
    const rect = partyCanvas.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * W, y: ((e.clientY - rect.top) / rect.height) * H };
  }
  partyCanvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (party.state === 'over') return;
    party.pointer = partyPointer(e);
    partyCanvas.setPointerCapture(e.pointerId);
  });
  partyCanvas.addEventListener('pointermove', (e) => {
    if (party.pointer) party.pointer = partyPointer(e);
  });
  for (const type of ['pointerup', 'pointercancel']) {
    partyCanvas.addEventListener(type, () => {
      party.pointer = null;
    });
  }
  partyPickList.addEventListener('click', (e) => {
    const btn = e.target.closest('.run-pick-btn');
    if (btn) party.newGame(btn.dataset.id);
  });
  partyBlastBtn.addEventListener('click', () => party.blast());

  // Avatars load (or change) after this script runs: refresh anything showing them
  document.addEventListener('pass:avatars', () => {
    renderStrip();
    if (currentGame === 'run' && run.state === 'pick') run.renderPick();
    if (currentGame === 'party' && party.state === 'pick') party.renderPick();
    else if (!currentGame && isOpen()) renderMenu();
  });

  updateHud();
  renderStrip();
})();
