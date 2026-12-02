// Mini Arcade: two tiny pixel games in #gameModal, best scores kept in localStorage.
//  - GIFT CATCH: catch falling gifts and hearts, dodge the coal (canvas).
//  - MEMORY MATCH: flip cards to find 8 pixel pairs in as few moves as you can (DOM).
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

  // ---- Open / close / tabs ----
  const tabs = Array.from(modal.querySelectorAll('.game-tab'));
  const panes = { catch: document.getElementById('catchPane'), memory: document.getElementById('memoryPane') };
  let currentGame = 'catch';

  function showGame(name) {
    currentGame = name;
    tabs.forEach((t) => {
      const on = t.dataset.game === name;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    Object.entries(panes).forEach(([k, el]) => el.classList.toggle('hidden', k !== name));
    if (name === 'catch') startCatch();
    else {
      stopCatch();
      if (!memory.started) memory.newGame();
    }
  }

  function open() {
    modal.classList.remove('hidden');
    showGame(currentGame);
    sound('toggle');
  }

  function close() {
    modal.classList.add('hidden');
    stopCatch();
  }

  const isOpen = () => !modal.classList.contains('hidden');

  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  tabs.forEach((t) =>
    t.addEventListener('click', () => {
      if (t.dataset.game === currentGame) return;
      sound('select');
      showGame(t.dataset.game);
    })
  );

  // ---- Controls: keyboard ----
  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') return close();
    if (currentGame !== 'catch') return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    else if ((e.key === ' ' || e.key === 'Enter') && state !== 'playing') start();
    else return;
    e.preventDefault();
  });
  document.addEventListener('keyup', (e) => {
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

  updateHud();
})();
