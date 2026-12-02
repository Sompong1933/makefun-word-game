// Compound Clash — pure game logic, no DOM.
// The renderer (game.js) draws this state on canvas; Node tests drive it
// directly. Everything deterministic given the seed.
(function (root) {
  'use strict';

  var W = 1280, H = 720;
  var COLS = 6;
  var COL_W = W / COLS;            // 213.33
  var TILE_W = 176, TILE_H = 62;
  var FLOOR_Y = H - 96;            // tiles die below this line
  var MAX_LIVES = 3;
  var WORDS_PER_LEVEL = 5;

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function wordsApi() {
    if (typeof COMPOUND_WORDS !== 'undefined') return COMPOUND_WORDS;
    if (typeof require !== 'undefined') return require('./words.js');
    throw new Error('words.js not loaded');
  }

  function createGame(seed) {
    var api = wordsApi();
    var g = {
      seed: seed, rng: mulberry32(seed),
      status: 'title', // title | playing | paused | gameover
      time: 0, score: 0, lives: MAX_LIVES, level: 1, combo: 0,
      wordsForged: 0, forged: [], bestWord: '',
      tiles: [], selected: [], particles: [], floaters: [],
      spawnTimer: 0, nextId: 1, shake: 0, flash: 0,
      message: '', messageT: 0, muted: false,
      stats: { spawned: 0, forgedOk: 0, forgedBad: 0, lost: 0 },
    };
    g.api = api;
    return g;
  }

  function fallSpeed(g) {
    // px per second; level 1 ~ 55, +14 per level, capped.
    return Math.min(55 + (g.level - 1) * 14, 190);
  }

  function spawnInterval(g) {
    return Math.max(1.15 - (g.level - 1) * 0.09, 0.55);
  }

  // Pick a part to spawn. 70% of the time complete a word that is already
  // half on the board (or start a new word); otherwise a random part.
  function pickPart(g) {
    var api = g.api, rng = g.rng;
    var onBoard = {};
    g.tiles.forEach(function (t) { onBoard[t.part] = true; });
    if (rng() < 0.7) {
      // Prefer a word whose first part is on the board and whose second
      // part is not (spawn the missing half), else start a random word.
      var candidates = [];
      var i, w;
      for (i = 0; i < api.WORDS.length; i++) {
        w = api.WORDS[i];
        if (onBoard[w.parts[0]] && !onBoard[w.parts[1]]) candidates.push(w.parts[1]);
        else if (onBoard[w.parts[1]] && !onBoard[w.parts[0]]) candidates.push(w.parts[0]);
      }
      if (candidates.length > 0) return candidates[Math.floor(rng() * candidates.length)];
      w = api.WORDS[Math.floor(rng() * api.WORDS.length)];
      return w.parts[Math.floor(rng() * 2)];
    }
    return api.PARTS[Math.floor(rng() * api.PARTS.length)];
  }

  function spawnTile(g, part, col, y) {
    var c = (col === undefined) ? Math.floor(g.rng() * COLS) : col;
    var p = part || pickPart(g);
    var tile = {
      id: g.nextId++, part: p,
      col: c, x: c * COL_W + (COL_W - TILE_W) / 2,
      y: (y === undefined) ? -TILE_H - g.rng() * 40 : y,
      speed: fallSpeed(g) * (0.9 + g.rng() * 0.25),
      selected: false, born: g.time,
    };
    g.tiles.push(tile);
    g.stats.spawned++;
    return tile;
  }

  function startGame(g) {
    g.status = 'playing';
    g.time = 0; g.score = 0; g.lives = MAX_LIVES; g.level = 1; g.combo = 0;
    g.wordsForged = 0; g.forged = []; g.bestWord = '';
    g.tiles = []; g.selected = []; g.particles = []; g.floaters = [];
    g.spawnTimer = 0.4; g.shake = 0; g.flash = 0;
    g.message = 'Forge compound words!'; g.messageT = 2.5;
    // Seed the board with two complete words so the first forge is quick.
    var w1 = g.api.WORDS[Math.floor(g.rng() * g.api.WORDS.length)];
    var w2 = g.api.WORDS[Math.floor(g.rng() * g.api.WORDS.length)];
    spawnTile(g, w1.parts[0], 0, 60);
    spawnTile(g, w1.parts[1], 3, 30);
    spawnTile(g, w2.parts[0], 1, 130);
    spawnTile(g, w2.parts[1], 4, 100);
  }

  function togglePause(g) {
    if (g.status === 'playing') g.status = 'paused';
    else if (g.status === 'paused') g.status = 'playing';
  }

  function tileAt(g, x, y) {
    for (var i = g.tiles.length - 1; i >= 0; i--) {
      var t = g.tiles[i];
      if (x >= t.x && x <= t.x + TILE_W && y >= t.y && y <= t.y + TILE_H) return t;
    }
    return null;
  }

  function selectTile(g, tile) {
    if (g.status !== 'playing' || !tile) return false;
    if (tile.selected) {
      tile.selected = false;
      g.selected = g.selected.filter(function (t) { return t.id !== tile.id; });
      return true;
    }
    if (g.selected.length >= 3) return false; // at most 3 parts per forge
    tile.selected = true;
    g.selected.push(tile);
    return true;
  }

  function selectByLetter(g, letter) {
    if (g.status !== 'playing') return false;
    var L = letter.toUpperCase();
    // Topmost unselected tile whose part starts with the letter.
    var best = null;
    g.tiles.forEach(function (t) {
      if (!t.selected && t.part.charAt(0) === L) {
        if (!best || t.y > best.y) best = t;
      }
    });
    if (best) return selectTile(g, best);
    return false;
  }

  function deselectLast(g) {
    var t = g.selected.pop();
    if (t) t.selected = false;
  }

  function clearSelection(g) {
    g.selected.forEach(function (t) { t.selected = false; });
    g.selected = [];
  }

  function selectionWord(g) {
    return g.selected.map(function (t) { return t.part; }).join('');
  }

  function burst(g, x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = g.rng() * Math.PI * 2, sp = 60 + g.rng() * 220;
      g.particles.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        life: 0.5 + g.rng() * 0.5, max: 1, size: 3 + g.rng() * 6, color: color,
      });
    }
  }

  function forgeSelection(g) {
    if (g.status !== 'playing') return { ok: false, reason: 'not-playing' };
    if (g.selected.length < 2) return { ok: false, reason: 'need-2' };
    var word = selectionWord(g);
    var parts = g.selected.map(function (t) { return t.part; });
    var cx = 0, cy = 0;
    g.selected.forEach(function (t) { cx += t.x + TILE_W / 2; cy += t.y + TILE_H / 2; });
    cx /= g.selected.length; cy /= g.selected.length;
    if (g.api.WORD_MAP[word]) {
      var mult = Math.min(g.combo + 1, 5);
      var points = word.length * 10 * mult;
      g.score += points;
      g.combo += 1;
      g.wordsForged += 1;
      g.forged.push(word);
      if (!g.bestWord || word.length > g.bestWord.length) g.bestWord = word;
      var newLevel = 1 + Math.floor(g.wordsForged / WORDS_PER_LEVEL);
      if (newLevel > g.level) {
        g.level = newLevel;
        g.message = 'LEVEL ' + g.level + ' — faster tiles!'; g.messageT = 2.5;
      }
      burst(g, cx, cy, '#ffd23f', 26);
      burst(g, cx, cy, '#ff7b54', 14);
      g.floaters.push({ x: cx, y: cy - 20, text: '+' + points + '  ' + word, life: 1.4, max: 1.4, color: '#ffd23f' });
      g.selected.slice().forEach(function (t) {
        g.tiles = g.tiles.filter(function (x) { return x.id !== t.id; });
      });
      g.selected = [];
      g.stats.forgedOk++;
      return { ok: true, word: word, points: points, combo: g.combo, multiplier: mult, parts: parts };
    }
    // Invalid compound: shake, small penalty, combo reset.
    g.combo = 0;
    g.score = Math.max(0, g.score - 25);
    g.shake = 0.35;
    g.floaters.push({ x: cx, y: cy - 20, text: 'Not a word! −25', life: 1.2, max: 1.2, color: '#ff5d5d' });
    clearSelection(g);
    g.stats.forgedBad++;
    return { ok: false, reason: 'not-a-word', word: word, parts: parts };
  }

  function loseLife(g, tile) {
    g.lives -= 1;
    g.combo = 0;
    g.flash = 0.4;
    g.stats.lost++;
    burst(g, tile.x + TILE_W / 2, FLOOR_Y, '#ff5d5d', 18);
    g.floaters.push({ x: tile.x + TILE_W / 2, y: FLOOR_Y - 30, text: tile.part + ' hit the floor! −1 life', life: 1.4, max: 1.4, color: '#ff5d5d' });
    g.tiles = g.tiles.filter(function (t) { return t.id !== tile.id; });
    g.selected = g.selected.filter(function (t) { return t.id !== tile.id; });
    if (g.lives <= 0) {
      g.lives = 0;
      g.status = 'gameover';
      g.message = '';
    }
  }

  function update(g, dt) {
    if (g.status !== 'playing') {
      // Particles/floaters still animate on overlays.
      stepFx(g, dt);
      return;
    }
    g.time += dt;
    if (g.shake > 0) g.shake = Math.max(0, g.shake - dt);
    if (g.flash > 0) g.flash = Math.max(0, g.flash - dt);
    if (g.messageT > 0) g.messageT -= dt;
    g.spawnTimer -= dt;
    if (g.spawnTimer <= 0) {
      spawnTile(g);
      g.spawnTimer = spawnInterval(g) * (0.75 + g.rng() * 0.5);
    }
    var i, t;
    for (i = g.tiles.length - 1; i >= 0; i--) {
      t = g.tiles[i];
      t.y += t.speed * dt;
      if (t.y + TILE_H >= FLOOR_Y + 40) loseLife(g, t);
      if (g.status !== 'playing') break;
    }
    stepFx(g, dt);
  }

  function stepFx(g, dt) {
    var i, p;
    for (i = g.particles.length - 1; i >= 0; i--) {
      p = g.particles[i];
      p.life -= dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt;
      if (p.life <= 0) g.particles.splice(i, 1);
    }
    for (i = g.floaters.length - 1; i >= 0; i--) {
      p = g.floaters[i];
      p.life -= dt; p.y -= 34 * dt;
      if (p.life <= 0) g.floaters.splice(i, 1);
    }
  }

  var api = {
    W: W, H: H, COLS: COLS, TILE_W: TILE_W, TILE_H: TILE_H,
    FLOOR_Y: FLOOR_Y, MAX_LIVES: MAX_LIVES, WORDS_PER_LEVEL: WORDS_PER_LEVEL,
    mulberry32: mulberry32, createGame: createGame, startGame: startGame,
    togglePause: togglePause, tileAt: tileAt, selectTile: selectTile,
    selectByLetter: selectByLetter, deselectLast: deselectLast,
    clearSelection: clearSelection, selectionWord: selectionWord,
    forgeSelection: forgeSelection, update: update, spawnTile: spawnTile,
    pickPart: pickPart, fallSpeed: fallSpeed,
  };
  root.COMPOUND_LOGIC = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
