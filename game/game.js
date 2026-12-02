// Compound Clash — canvas renderer, input, sound and staged screenshots.
// Loads after words.js and logic.js. No network, no libraries.
(function () {
  'use strict';
  var L = window.COMPOUND_LOGIC;
  var W = L.W, H = L.H;

  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot') || '';
  var seed = parseInt(params.get('seed') || '1', 10) || 1;

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;

  var game = L.createGame(seed);

  // ---- sound: tiny synthesized WebAudio blips, created on first gesture ----
  var audioCtx = null, muted = false;
  function beep(freq, dur, type, vol) {
    if (muted || !audioCtx) return;
    try {
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.12, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (e) { /* sound is optional */ }
  }
  function ensureAudio() {
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }
  function sfx(name) {
    if (name === 'select') beep(660, 0.07, 'triangle', 0.10);
    else if (name === 'forge') { beep(523, 0.09, 'triangle', 0.14); setTimeout(function () { beep(784, 0.12, 'triangle', 0.14); }, 70); setTimeout(function () { beep(1046, 0.16, 'sine', 0.12); }, 150); }
    else if (name === 'bad') beep(160, 0.22, 'sawtooth', 0.08);
    else if (name === 'lose') { beep(220, 0.25, 'sawtooth', 0.10); setTimeout(function () { beep(147, 0.35, 'sawtooth', 0.10); }, 180); }
    else if (name === 'level') { beep(880, 0.1, 'square', 0.08); setTimeout(function () { beep(1174, 0.14, 'square', 0.08); }, 90); }
  }

  // ---- staged states for deterministic screenshots (?shot=...&seed=1) ----
  function stageShot() {
    if (shot === 'title') {
      game.status = 'title';
      // Decorative falling tiles behind the title.
      L.spawnTile(game, 'SUN', 1, 180); L.spawnTile(game, 'LIGHT', 2, 90);
      L.spawnTile(game, 'BUTTER', 4, 240); L.spawnTile(game, 'FLY', 3, 320);
      L.spawnTile(game, 'RAIN', 0, 420); L.spawnTile(game, 'BOW', 5, 150);
      return;
    }
    if (shot === 'play' || shot === 'forge' || shot === 'gameover') {
      L.startGame(game);
      // Fixed board, no RNG drift: place tiles by hand.
      game.tiles = [];
      var defs = [
        ['SUN', 0, 120], ['LIGHT', 1, 210], ['FIRE', 2, 260], ['FLY', 3, 300],
        ['BOOK', 4, 160], ['WORM', 5, 250], ['RAIN', 0, 380], ['BOW', 2, 430],
        ['CUP', 3, 470], ['CAKE', 4, 380], ['MOON', 5, 110], ['STAR', 1, 470],
      ];
      defs.forEach(function (d, i) {
        var t = L.spawnTile(game, d[0], d[1], d[2]);
        t.speed = 0; // frozen for the shot
        t.id = 100 + i;
      });
      game.spawnTimer = 99;
      game.score = 480; game.combo = 2; game.level = 2; game.wordsForged = 7;
      game.forged = ['SUNLIGHT', 'FIREFLY', 'BOOKWORM', 'RAINBOW', 'CUPCAKE', 'MOONLIGHT', 'STARFISH'];
      game.bestWord = 'SUNLIGHT';
      if (shot === 'play') {
        // SUN + LIGHT selected, ready to forge.
        L.selectTile(game, game.tiles[0]);
        L.selectTile(game, game.tiles[1]);
        game.message = 'SUN + LIGHT = SUNLIGHT — press ENTER to forge!';
        game.messageT = 99;
      } else if (shot === 'forge') {
        game.score = 720; game.combo = 3; game.wordsForged = 8;
        game.forged.push('SUNLIGHT');
        // Explosion where SUNLIGHT was forged.
        var cx = 320, cy = 220;
        for (var i = 0; i < 40; i++) {
          var a = (i / 40) * Math.PI * 2 + 0.2;
          game.particles.push({ x: cx, y: cy, vx: Math.cos(a) * (80 + (i % 5) * 40), vy: Math.sin(a) * (80 + (i % 5) * 40) - 40, life: 0.7, max: 1, size: 4 + (i % 4) * 2, color: i % 2 ? '#ffd23f' : '#ff7b54' });
        }
        game.floaters.push({ x: cx, y: cy - 30, text: '+240  SUNLIGHT', life: 1.3, max: 1.4, color: '#ffd23f' });
        game.message = 'COMBO x3!'; game.messageT = 99;
      } else if (shot === 'gameover') {
        game.status = 'gameover';
        game.message = ''; game.messageT = 0;
        game.lives = 0; game.score = 1240; game.wordsForged = 12;
        game.forged = ['SUNLIGHT', 'FIREFLY', 'BOOKWORM', 'RAINBOW', 'CUPCAKE', 'MOONLIGHT', 'STARFISH', 'PLAYGROUND', 'TOOTHBRUSH', 'WATERFALL', 'SNOWMAN', 'KEYBOARD'];
        game.bestWord = 'TOOTHBRUSH';
      }
      return;
    }
  }

  // ---- drawing ----
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBackground() {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1b2a4a'); g.addColorStop(0.6, '#233a5e'); g.addColorStop(1, '#2c4a6b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // faint columns
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (var i = 1; i < L.COLS; i++) {
      ctx.beginPath(); ctx.moveTo(i * (W / L.COLS), 84); ctx.lineTo(i * (W / L.COLS), L.FLOOR_Y); ctx.stroke();
    }
    // floor line
    ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, L.FLOOR_Y); ctx.lineTo(W, L.FLOOR_Y); ctx.stroke();
    ctx.fillStyle = 'rgba(255,93,93,0.10)'; ctx.fillRect(0, L.FLOOR_Y, W, H - L.FLOOR_Y);
    if (game.status === 'playing' || game.status === 'paused') {
      ctx.fillStyle = '#ffb3b3'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('— DANGER LINE: a tile touching it costs 1 life —', W / 2, H - 52);
    }
  }

  function tileColor(part) {
    // Stable hue per part so tiles are easy to tell apart at a glance.
    var h = 0;
    for (var i = 0; i < part.length; i++) h = (h * 31 + part.charCodeAt(i)) % 360;
    return 'hsl(' + h + ', 62%, 58%)';
  }

  function drawTiles() {
    game.tiles.forEach(function (t) {
      var x = t.x, y = t.y;
      ctx.save();
      if (t.selected) { ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 22; }
      ctx.fillStyle = tileColor(t.part);
      rr(x, y, L.TILE_W, L.TILE_H, 12); ctx.fill();
      ctx.restore();
      ctx.lineWidth = t.selected ? 4 : 2;
      ctx.strokeStyle = t.selected ? '#ffd23f' : 'rgba(255,255,255,0.75)';
      rr(x, y, L.TILE_W, L.TILE_H, 12); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold ' + (t.part.length > 6 ? 24 : 28) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(t.part, x + L.TILE_W / 2, y + L.TILE_H / 2 + 1);
      if (t.selected) {
        ctx.fillStyle = '#ffd23f';
        ctx.font = 'bold 15px system-ui, sans-serif';
        ctx.fillText('✓ ' + (game.selected.indexOf(t) + 1), x + L.TILE_W / 2, y - 12);
      }
    });
    // particles
    game.particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    // floaters
    game.floaters.forEach(function (f) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / f.max * 1.4));
      ctx.fillStyle = f.color;
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(f.text, f.x, f.y);
    });
    ctx.globalAlpha = 1;
  }

  function drawHUD() {
    ctx.fillStyle = 'rgba(10,18,36,0.85)'; ctx.fillRect(0, 0, W, 84);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('COMPOUND CLASH', 20, 30);
    ctx.fillStyle = '#9fc3ff'; ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('forge compound words from falling tiles', 20, 60);
    // score block
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(String(game.score), 560, 28);
    ctx.fillStyle = '#cdd8ea'; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('SCORE', 560, 58);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Lv ' + game.level, 700, 30);
    ctx.fillStyle = '#cdd8ea'; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('LEVEL', 700, 58);
    ctx.fillStyle = game.combo > 1 ? '#ff9f43' : '#cdd8ea';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(game.combo > 1 ? 'COMBO x' + Math.min(game.combo, 5) : 'COMBO —', 830, 30);
    ctx.fillStyle = '#cdd8ea'; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(game.wordsForged + ' WORDS FORGED', 830, 58);
    // lives
    ctx.textAlign = 'right';
    ctx.font = 'bold 26px system-ui, sans-serif';
    var hearts = '';
    for (var i = 0; i < L.MAX_LIVES; i++) hearts += i < game.lives ? '♥ ' : '♡ ';
    ctx.fillStyle = '#ff5d7a';
    ctx.fillText(hearts, W - 20, 30);
    ctx.fillStyle = '#cdd8ea'; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('LIVES', W - 20, 58);
    // forge bar
    var sel = L.selectionWord(game);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,18,36,0.85)';
    rr(W / 2 - 320, H - 44, 640, 38, 10); ctx.fill();
    ctx.strokeStyle = game.selected.length > 0 ? '#ffd23f' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    rr(W / 2 - 320, H - 44, 640, 38, 10); ctx.stroke();
    ctx.fillStyle = sel ? '#ffd23f' : '#8fa3c0';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(sel ? sel + '  —  press ENTER to forge' : 'click tiles (or type a letter) to pick word parts', W / 2, H - 24);
    // transient message
    if (game.messageT > 0 && game.message) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.globalAlpha = Math.min(1, game.messageT);
      ctx.fillText(game.message, W / 2, 120);
      ctx.globalAlpha = 1;
    }
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = 'rgba(8,15,32,0.92)';
    rr(x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2;
    rr(x, y, w, h, 16); ctx.stroke();
  }

  function drawHowTo(x, y, w) {
    var h = 380;
    panel(x, y, w, h);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('HOW TO PLAY — the twist', x + 28, y + 38);
    ctx.fillStyle = '#e8eefc'; ctx.font = '17px system-ui, sans-serif';
    var lines = [
      'Tiles rain down, each carrying ONE word-part: SUN, FIRE, BOOK, CUP…',
      'Click tiles in order (or type a letter) to pick parts, then press',
      'ENTER to forge. If the parts join into a real COMPOUND WORD,',
      'they explode for points — SUN + LIGHT = SUNLIGHT!',
      '',
      '•  Points = word length × 10 × combo. Chain forges to raise the',
      '   combo multiplier (up to ×5). A wrong forge costs 25 points.',
      '•  A tile that touches the red danger line costs 1 of 3 lives.',
      '•  Every 5 forged words the level rises and tiles fall faster.',
      '•  400+ compound words hide in the tiles — one part can finish',
      '   several words: LIGHT completes SUNLIGHT, MOONLIGHT, STARLIGHT.',
      '',
      'Controls: click / type a letter to pick · ENTER forge · BACKSPACE',
      'unpick · P pause · M sound · R restart after game over.',
    ];
    lines.forEach(function (ln, i) { ctx.fillText(ln, x + 28, y + 68 + i * 22); });
  }

  function drawTitle() {
    ctx.fillStyle = 'rgba(8,15,32,0.72)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 80px system-ui, sans-serif';
    ctx.fillText('COMPOUND CLASH', W / 2, 148);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 29px system-ui, sans-serif';
    ctx.fillText('Catch falling word-parts. Forge compound words. Don’t drop them.', W / 2, 192);
    ctx.fillStyle = '#9fc3ff'; ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('SUN + LIGHT = SUNLIGHT   •   FIRE + FLY = FIREFLY   •   BOOK + WORM = BOOKWORM', W / 2, 224);
    drawHowTo(W / 2 - 430, 244, 860);
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('▶  CLICK HERE or press ENTER to play', W / 2, 668);
    ctx.fillStyle = '#8fa3c0'; ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('An original word game · 400+ compound words · no install, no network', W / 2, 700);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(8,15,32,0.72)'; ctx.fillRect(0, 0, W, H);
    panel(W / 2 - 300, 200, 600, 260);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText('PAUSED', W / 2, 280);
    ctx.fillStyle = '#e8eefc'; ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('Score ' + game.score + ' · Level ' + game.level + ' · ' + game.wordsForged + ' words forged', W / 2, 330);
    ctx.fillText('Press P to resume · ENTER to forge · BACKSPACE to unpick', W / 2, 368);
    ctx.fillText('Click a tile to pick it · type a letter to jump to a part', W / 2, 400);
  }

  function drawGameOver() {
    ctx.fillStyle = 'rgba(8,15,32,0.78)'; ctx.fillRect(0, 0, W, H);
    panel(W / 2 - 360, 130, 720, 440);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5d7a'; ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillText('GAME OVER', W / 2, 205);
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText('SCORE  ' + game.score, W / 2, 265);
    ctx.fillStyle = '#e8eefc'; ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(game.wordsForged + ' compound words forged · Level ' + game.level, W / 2, 305);
    ctx.fillText('Best word: ' + (game.bestWord || '—') + ' (' + (game.bestWord ? game.bestWord.length : 0) + ' letters)', W / 2, 338);
    var recent = game.forged.slice(-8);
    ctx.fillStyle = '#9fc3ff'; ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('Words you forged: ' + (recent.length ? recent.join(', ') : '—'), W / 2, 385, 640);
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Press R or CLICK to play again', W / 2, 445);
    ctx.fillStyle = '#8fa3c0'; ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Tip: one part can finish many words — LIGHT makes SUNLIGHT, MOONLIGHT, STARLIGHT.', W / 2, 500);
  }

  function draw() {
    ctx.save();
    if (game.shake > 0) {
      var s = game.shake * 14;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    drawBackground();
    drawTiles();
    if (game.status !== 'title') drawHUD();
    if (game.status === 'title') drawTitle();
    else if (game.status === 'paused') drawPaused();
    else if (game.status === 'gameover') drawGameOver();
    ctx.restore();
    if (game.flash > 0) {
      ctx.fillStyle = 'rgba(255,60,60,' + (game.flash * 0.5) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ---- input ----
  function canvasPos(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
  }

  canvas.addEventListener('click', function (e) {
    ensureAudio();
    var p = canvasPos(e);
    if (game.status === 'title') { L.startGame(game); sfx('level'); return; }
    if (game.status === 'gameover') { L.startGame(game); return; }
    if (game.status === 'paused') return;
    var t = L.tileAt(game, p.x, p.y);
    if (t) {
      if (L.selectTile(game, t)) sfx('select');
    }
  });

  window.addEventListener('keydown', function (e) {
    ensureAudio();
    if (e.key === 'm' || e.key === 'M') { muted = !muted; game.muted = muted; return; }
    if (game.status === 'title' && (e.key === 'Enter' || e.key === ' ')) { L.startGame(game); sfx('level'); return; }
    if (game.status === 'gameover' && (e.key === 'r' || e.key === 'R' || e.key === 'Enter')) { L.startGame(game); return; }
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      if (game.status === 'playing' || game.status === 'paused') L.togglePause(game);
      return;
    }
    if (game.status !== 'playing') return;
    if (e.key === 'Enter') {
      var before = game.level;
      var res = L.forgeSelection(game);
      if (res.ok) sfx('forge');
      else { sfx('bad'); if (res.reason === 'not-a-word') { /* shake handled in logic */ } }
      if (game.level > before) sfx('level');
    } else if (e.key === 'Backspace') {
      L.deselectLast(game);
    } else if (/^[a-zA-Z]$/.test(e.key)) {
      if (L.selectByLetter(game, e.key)) sfx('select');
    }
  });

  // ---- main loop ----
  var last = performance.now();
  var staged = false;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!staged && shot) { stageShot(); staged = true; }
    if (!shot) L.update(game, dt);
    else if (shot === 'play' || shot === 'forge' || shot === 'gameover') {
      // Frozen staged frame: animate only particles/floaters a touch.
      game.particles.forEach(function (p) { p.x += p.vx * 0.016; p.y += p.vy * 0.016; });
    }
    draw();
    if (!shot) requestAnimationFrame(frame);
    else if (!staged) requestAnimationFrame(frame);
  }

  // In shot mode draw one staged frame immediately so a screenshot taken
  // right after load is deterministic.
  if (shot) {
    stageShot(); staged = true;
    draw();
    // Keep one rAF alive so virtual-time screenshots still render.
    requestAnimationFrame(function () { draw(); });
  } else {
    requestAnimationFrame(frame);
  }

  // Expose for debugging / tests in the page.
  window.COMPOUND_GAME = game;
  window.COMPOUND_CLASH = { logic: L, game: game };
})();
