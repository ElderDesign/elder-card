/*
 * Elder New Year card — page logic.
 * The card's settings live in the page URL (?tree=2&theme=3&bg=forest&...), so a link is the whole card.
 * A shared link carries s=1: whoever opens it sees only the card and a "Make your own card" button,
 * which opens a fresh editor (the default start), not the card they got.
 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- options (Figma: Holiday Campaign / elementi_dark, e.colors.) ----
  // Bauble spots are fractions of the tree box: x, y, size (of tree width).
  // the main tree (Figma "Jelka 2"): five tiers drawn separately so each can sway; apex of each tier in SVG units (770 x 926)
  var LAYERED = { name: 'Tree', src: 'assets/trees/layered.svg', ar: 770 / 926,
    tiers: [[424, 256], [325, 231], [437, 150], [386, 96], [437, 25]],
      bottoms: [922, 885, 690, 505, 318],                                // lowest point of each tier, to know which tier an ornament sits on
    spots: [[0.50, 0.30, 0.09], [0.62, 0.42, 0.10], [0.38, 0.50, 0.11], [0.70, 0.62, 0.10],
      [0.48, 0.66, 0.11], [0.26, 0.80, 0.10], [0.60, 0.84, 0.12], [0.84, 0.86, 0.09]] };
  var TREES = {
    '1': { name: 'Twinkle', src: 'assets/trees/tree1.svg', ar: 662.595 / 853.193, spots: [
      [0.40, 0.31, 0.10], [0.56, 0.43, 0.12], [0.33, 0.52, 0.12], [0.72, 0.60, 0.10],
      [0.46, 0.66, 0.11], [0.22, 0.80, 0.11], [0.62, 0.84, 0.13], [0.84, 0.86, 0.10] ] },
    '2': { name: 'Pirouette', src: 'assets/trees/tree2.svg', ar: 769.033 / 920.129, spots: [
      [0.42, 0.29, 0.10], [0.66, 0.38, 0.11], [0.36, 0.50, 0.12], [0.70, 0.56, 0.10],
      [0.50, 0.66, 0.11], [0.24, 0.73, 0.10], [0.66, 0.82, 0.12], [0.86, 0.90, 0.09] ] },
    // the crazy one: pink, hyperactive, its top bends right over to the left and to the right like rubber
    '3': { name: 'Jelly', src: 'assets/trees/tree3.svg', ar: 769.033 / 920.129, wild: true, crazy: true, spots: [
      [0.42, 0.29, 0.10], [0.66, 0.38, 0.11], [0.36, 0.50, 0.12], [0.70, 0.56, 0.10],
      [0.50, 0.66, 0.11], [0.24, 0.73, 0.10], [0.66, 0.82, 0.12], [0.86, 0.90, 0.09] ] },
    // the wild one: purple, always full, never still, always throwing ornaments about
    '4': { name: 'Popcorn', src: 'assets/trees/tree4.svg', ar: 769.033 / 920.129, wild: true, spots: [
      [0.42, 0.29, 0.10], [0.66, 0.38, 0.11], [0.36, 0.50, 0.12], [0.70, 0.56, 0.10],
      [0.50, 0.66, 0.11], [0.24, 0.73, 0.10], [0.66, 0.82, 0.12], [0.86, 0.90, 0.09] ] },
    '5': { name: 'Globe', src: 'assets/trees/tree5.svg', ar: 769.033 / 920.129, globe: true, wild: true, spots: [
      [0.42, 0.29, 0.10], [0.66, 0.38, 0.11], [0.36, 0.50, 0.12], [0.70, 0.56, 0.10],
      [0.50, 0.66, 0.11], [0.24, 0.73, 0.10], [0.66, 0.82, 0.12], [0.86, 0.90, 0.09] ] }
  };
  // Figma "Tema 1-3": the "e" goes on top of the tree, two glass ornaments hang on it
  var THEMES = {
    '1': { name: 'Velvet', top: 'assets/top/t1.svg', orn: ['assets/orn/t1a.svg', 'assets/orn/t1b.svg'] },
    '2': { name: 'Candy', top: 'assets/top/t2.svg', orn: ['assets/orn/t2a.svg', 'assets/orn/t2b.svg'] },
    '3': { name: 'Ember', top: 'assets/top/t3.svg', orn: ['assets/orn/t3a.svg', 'assets/orn/t3b.svg'] }
  };
  var BGS = { black: '#000000' };                                     // the background is always black (older links with bg=brown open black too)
  var GRIDS = { blue: '#6196FF', lilac: '#9C7DFF', lime: '#D7F4AE', pink: '#F6BEFF', bone: '#E6E8E0' };
  // full backgrounds from Figma that can be used instead of the grid
  var PATTERNS = {
    pleats: { src: 'assets/bg/pleats.png', size: 'auto 100%', repeat: 'repeat-x', light: false, name: 'Wine pleats' },
    gradient: { src: 'assets/bg/gradient.jpg', size: 'cover', repeat: 'no-repeat', light: true, name: 'Soft gradient' }
  };
  var FONTS = {
    poppins: { name: 'Poppins', family: '"Poppins", system-ui, sans-serif', weight: 200 },
    jura: { name: 'Jura', family: '"Jura", system-ui, sans-serif', weight: 300 },
    fraunces: { name: 'Fraunces', family: '"Fraunces", Georgia, serif', weight: 300 },
    dmserif: { name: 'DM Serif', family: '"DM Serif Display", Georgia, serif', weight: 400 },
    syne: { name: 'Syne', family: '"Syne", system-ui, sans-serif', weight: 500 },
    bebas: { name: 'Bebas Neue', family: '"Bebas Neue", Impact, sans-serif', weight: 400 }
  };
  // Figma "ORNAMENTI NORMAL" / "ORNAMENTI GLASS" (node 18041-67), in the order they are laid out there
  var ORN_NAMES = ['Pink star', 'Orange star', 'Lilac bauble', 'Blue bauble', 'Wine sparkle', 'Yellow sparkle',
    'Red diamond', 'Lilac diamond', 'Lilac flower', 'Wine flower', 'Blue e', 'Yellow e', 'Snowflake'];
  // main colour of each ornament (same order), and the colours of each theme, so the picker can sort by theme
  var ORN_COLORS = ['pink', 'orange', 'lilac', 'blue', 'wine', 'yellow', 'red', 'lilac', 'lilac', 'wine', 'blue', 'yellow', 'snow'];
  var THEME_COLORS = { '1': ['wine', 'lilac', 'blue'], '2': ['yellow', 'pink', 'lilac'], '3': ['orange', 'red', 'blue'] };
  var ORNS = {};
  // each theme (Figma node 18526-2475) has exactly three elements: its "e" and two ornaments
  var THEME_ORN_NAMES = { '1': ['Wine e', 'Lilac bauble', 'Blue star'], '2': ['Yellow e', 'Pink diamond', 'Lilac flower'], '3': ['Orange e', 'Red bauble', 'Blue sparkle'] };
  ['1', '2', '3'].forEach(function (t) {
    var nm = THEME_ORN_NAMES[t];
    ORNS['e' + t] = { src: 'assets/top/t' + t + '.svg', name: nm[0] };
    ORNS['t' + t + 'a'] = { src: 'assets/orn/t' + t + 'a.svg', name: nm[1] };
    ORNS['t' + t + 'b'] = { src: 'assets/orn/t' + t + 'b.svg', name: nm[2] };
  });
  function themeKeys(t) { return ['e' + t, 't' + t + 'a', 't' + t + 'b']; }
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  // a placed ornament in four characters: which ornament (6 bits), its height (9 bits), its angle round the tree (9 bits)
  function packPlaced(list) {
    var keys = Object.keys(ORNS);
    return list.map(function (o) {
      var k = Math.max(0, keys.indexOf(o.k)), y = Math.round(Math.max(0, Math.min(1, o.fy)) * 511), a = Math.round(((o.a % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 512) & 511;
      var v = (k << 18) | (y << 9) | a;
      return B64[(v >> 18) & 63] + B64[(v >> 12) & 63] + B64[(v >> 6) & 63] + B64[v & 63];
    }).join('');
  }
  function unpackPlaced(str) {
    var keys = Object.keys(ORNS), out = [];
    for (var i = 0; i + 4 <= str.length; i += 4) {
      var v = 0, bad = false;
      for (var j = 0; j < 4; j++) { var c = B64.indexOf(str[i + j]); if (c < 0) bad = true; v = (v << 6) | c; }
      if (bad || !keys[v >> 18]) continue;
      out.push({ k: keys[v >> 18], fy: ((v >> 9) & 511) / 511, a: (v & 511) / 512 * 6.2832, s: OSZ.m.w });
    }
    return out;
  }
  ['n', 'g'].forEach(function (pre) {
    ORN_NAMES.forEach(function (nm, i) { ORNS[pre + (i + 1)] = { src: 'assets/orn/' + pre + (i + 1) + '.svg', name: (pre === 'g' ? 'Glass ' : '') + nm.toLowerCase(), color: ORN_COLORS[i] }; });
  });
  // ornament sizes: S / M / L (factor for the automatic ones, width as a share of the tree for placed ones)
  var MAXP = 160;                                                      // ornaments placed on the tree at most (they all go into the link)
  var OSZ = { s: { factor: 0.65, w: 0.065 }, m: { factor: 0.86, w: 0.086 }, l: { factor: 1.4, w: 0.14 } };
  var LIGHT_COLORS = ['#E24A6A', '#FFB368', '#FFE885', '#9C7DFF', '#6196FF'];
  var DEFAULT_MSG = 'Happy New Year!', MSG_MAX = 60;   // 60 letters: always fits the card in two lines
  // songs sung by the Elder team over an orchestra; none is chosen at first (music off)
  var SONGS = {
    jb: { name: 'Jingle Bells', src: 'assets/music/jingle-bells.m4a', video: 21 },
    ww: { name: 'We Wish You a Merry Christmas', src: 'assets/music/we-wish-you.m4a', video: 15 }
  };

  // ---- state from the URL ---------------------------------------------
  // a short link: /c/CODE (the card's own site, which also puts the card's settings in the page) or ?c=CODE (the card copied
  // into another site, e.g. WordPress: the settings are fetched from Supabase and the page reloads once with them)
  var CARD_CODE = (location.pathname.match(/\/c\/([A-Za-z0-9]{8})\/?$/) || [])[1] || (location.search.match(/[?&]c=([A-Za-z0-9]{8})(?:&|$)/) || [])[1] || null;
  var cardIn = window.__CARD || null;
  if (CARD_CODE && !cardIn) { try { cardIn = sessionStorage.getItem('elder-card:' + CARD_CODE); } catch (e) {} }
  var CARD_PENDING = !!(CARD_CODE && !cardIn && !window.__CARD_MISSING);
  if (CARD_PENDING) document.documentElement.classList.add('card-loading');
  var HOME = /\/c\/[A-Za-z0-9]{8}\/?$/.test(location.pathname) ? location.pathname.replace(/c\/[A-Za-z0-9]{8}\/?$/, '') : location.pathname;   // the editor's own address
  var params = new URLSearchParams(cardIn || (CARD_CODE ? '' : location.search));
  var HAS_PARAMS = !!params.toString();
  function pick(name, table, dflt) { var v = params.get(name); return Object.prototype.hasOwnProperty.call(table, v) ? v : dflt; }
  var state = {
    tree: pick('tree', TREES, '1'),
    theme: pick('theme', THEMES, '2'),                 // first visit: Candy
    bg: pick('bg', BGS, 'black'),
    grid: pick('grid', GRIDS, 'blue'),
    font: pick('font', FONTS, 'poppins'),
    snow: true,                                        // the snow always falls
    baubles: params.get('baubles') !== '0',
    full: HAS_PARAMS ? params.get('full') !== '0' : false,   // first visit: random ornaments (older links: full unless full=0)
    base: 'snow',                                    // always the snow drift
    fullOut: (params.get('fo') || '').split('.').filter(function (v) { return /^\d+$/.test(v); }).map(Number).slice(0, 600),   // fill ornaments thrown off
    lights: params.get('lights') !== '0',
    msg: (params.get('msg') || '').slice(0, MSG_MAX),
    osz: 'm',                                          // one ornament size only: Medium
    glass: false, // the glass look on the title is gone
    tcol: params.get('tc') === 'green' ? 'green' : 'auto',
    look: 'flat',   // the flat trees are always there (no Layered look)
    orn: (params.get('orn') || '').split('-').filter(function (k) { return ORNS[k]; }).slice(0, 24),
    placed: (function () {
      if (params.get('r') || params.get('p')) {                        // short links: a seed (minus the ones taken off) and the ones added, four characters each
        var th = pick('theme', THEMES, '2'), out = [], seed = parseInt(params.get('r') || '', 36);
        if (isFinite(seed)) { var gone = (params.get('x') || '').split('.').map(function (v) { return parseInt(v, 36); });
          out = randomPlaced(th, seed).filter(function (o) { return gone.indexOf(o.si) < 0; }); }
        return out.concat(unpackPlaced(params.get('p') || '')).slice(0, MAXP);
      }
      return (params.get('pl') || '').split('_').map(function (t) {
      var q = t.split('~'), o = { k: q[0], fy: +q[1], a: +q[2] }; if (q[3]) o.s = Math.min(0.2, Math.max(0.04, +q[3]) || 0.1); return o;
    }).filter(function (o) { return ORNS[o.k] && isFinite(o.fy) && isFinite(o.a) && o.fy >= 0 && o.fy <= 1; }).slice(0, MAXP);                                                               // older, long links
    })(),
    song: pick('song', SONGS, ''),                     // music is off unless a song is chosen
    view: params.get('s') === '1'
  };

  var wrap = $('tree-wrap'), img = $('tree-img');
  var msgInput = $('msg'), greeting = $('greeting'), stage = $('stage');
  var qr = null, fx = null; // set up below

  function isLight(hex) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) > 170;
  }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }

  // ---- panel controls --------------------------------------------------
  function chip(parent, key, label, inner, onPick, kind) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset[kind] = key;
    b.setAttribute('aria-label', label);
    b.innerHTML = inner + '<span>' + label + '</span>' + (kind === 'tree' && key === '4' ? '<i class="fave" aria-hidden="true">★ Fav</i><i class="sparks" aria-hidden="true"></i>' : '');
    b.addEventListener('click', function () { onPick(key); });
    parent.appendChild(b);
  }
  Object.keys(TREES).forEach(function (k) {
    chip($('trees'), k, TREES[k].name, '<img src="' + TREES[k].src + '" alt="">', function (key) { set({ tree: key }); }, 'tree');
  });
  Object.keys(THEMES).forEach(function (k) {
    var t = THEMES[k];
    chip($('themes'), k, t.name, '<span class="trio"><img src="' + t.orn[0] + '" alt=""><img src="' + t.orn[1] + '" alt=""></span>',
      function (key) { set({ theme: key, orn: [] }); }, 'theme');
  });
  function swatches(parent, table, field, labelFn) {
    Object.keys(table).forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sw' + (table[k] || PATTERNS[k] ? '' : ' none'); b.dataset.key = k; b.dataset.field = field;
      if (PATTERNS[k]) { b.classList.add('pattern'); b.style.backgroundImage = 'url(' + PATTERNS[k].src + ')'; }
      else if (table[k]) b.style.setProperty('--c', table[k]);
      else b.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 19L19 5"/></svg>';
      b.setAttribute('aria-label', labelFn(k));
      b.addEventListener('click', function () { var o = {}; o[field] = k; set(o); });
      parent.appendChild(b);
    });
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  swatches($('grids'), GRIDS, 'grid', function (k) { return k === 'off' ? 'No grid' : PATTERNS[k] ? 'Background: ' + PATTERNS[k].name : 'Grid: ' + cap(k); });
  Object.keys(FONTS).forEach(function (k) {
    var f = FONTS[k], b = document.createElement('button');
    b.type = 'button'; b.className = 'font-btn'; b.dataset.font = k;
    var nm = document.createElement('span'); nm.className = 'font-name'; nm.textContent = f.name;
    nm.style.fontFamily = f.family; nm.style.fontWeight = Math.max(300, f.weight);
    b.appendChild(nm);
    b.insertAdjacentHTML('beforeend', '<svg class="font-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');
    b.addEventListener('click', function () { set({ font: k }); $('font-pop').hidden = true; $('font-btn').setAttribute('aria-expanded', 'false'); });
    $('fonts').appendChild(b);
  });

  // ---- music: a card per song; picking one plays it, picking it again turns the music off --
  var songAudio = null, songPlaying = '', soundHeard = false;
  function stopSong() {
    if (songAudio) { songAudio.pause(); songAudio.currentTime = 0; }
    songPlaying = ''; markSongs();
  }
  function playSong(k) {
    if (!SONGS[k]) return;
    if (!songAudio) {
      songAudio = new Audio(); songAudio.preload = 'auto';
      songAudio.addEventListener('ended', function () { songPlaying = ''; markSongs(); });
    }
    songAudio.pause();
    if (songAudio.dataset.k !== k) { songAudio.src = SONGS[k].src; songAudio.dataset.k = k; }
    songAudio.currentTime = 0;
    songPlaying = k; markSongs();
    var p = songAudio.play(); if (p && p.catch) p.catch(function () { songPlaying = ''; markSongs(); });
  }
  function markSongs() {
    document.querySelectorAll('[data-song]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.song === state.song ? 'true' : 'false');
      b.classList.toggle('playing', b.dataset.song === songPlaying);
    });
    var vl = $('video-len'); if (vl) vl.textContent = (SONGS[state.song] ? SONGS[state.song].video : 12) + ' s';   // the song once, or 12 s
    var note = $('song-note'); if (note) note.textContent = state.song ? 'Tap again to turn off' : 'Off';
    // the received card: a speaker on the logo's line, only when the sender chose a song; silent until tapped.
    // Under it a note says the card has music, until the sound has been turned on once
    var sb = $('sound-btn'), hint = $('sound-hint');
    if (hint) hint.hidden = !(state.view && state.song) || soundHeard;
    if (sb) {
      var on = !!songPlaying && songPlaying === state.song;
      sb.hidden = !(state.view && state.song);
      sb.classList.toggle('on', on);
      sb.setAttribute('aria-pressed', on ? 'true' : 'false');
      sb.setAttribute('aria-label', on ? 'Stop the song' : 'Play the song' + (SONGS[state.song] ? ': ' + SONGS[state.song].name : ''));
      sb.title = on ? 'Stop the song' : 'Play the song';
    }
  }
  if ($('sound-btn')) $('sound-btn').addEventListener('click', function () {
    soundHeard = true;                                                  // the note under the speaker goes once someone has used it
    if (songPlaying) stopSong(); else playSong(state.song);
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && songPlaying) stopSong(); });   // no song playing from a tab nobody looks at
  Object.keys(SONGS).forEach(function (k) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'song'; b.dataset.song = k;
    b.innerHTML = '<span class="song-ico" aria-hidden="true">' +
      '<svg class="song-note" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>' +
      '<span class="song-eq"><i></i><i></i><i></i></span></span>' +
      '<span class="song-name">' + SONGS[k].name + '</span>';
    b.addEventListener('click', function () {
      if (state.song === k) { set({ song: '' }); stopSong(); }
      else { set({ song: k }); playSong(k); }
    });
    $('songs').appendChild(b);
  });

  // ---- ornaments dropdown: only the three elements of the chosen theme --
  var gridTheme = null;
  function buildOrnGrid() {
    if (gridTheme === state.theme) return;
    gridTheme = state.theme;
    var box = $('orn-sections');
    box.innerHTML = '';
    [[THEMES[state.theme].name + ' ornaments', themeKeys(state.theme)]].forEach(function (sec) {
      var g = document.createElement('div'); g.className = 'orn-grid orn-grid-theme'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', sec[0]);
      sec[1].forEach(function (key) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'orn'; b.dataset.orn = key;
        b.setAttribute('aria-label', ORNS[key].name);
        b.innerHTML = '<img src="' + ORNS[key].src + '" alt="">';
        g.appendChild(b);
      });
      box.appendChild(g);
    });
  }
  // a click on an ornament in the panel does nothing: ornaments go on the tree only by dragging them there
  var ornBatch = false;                                                 // the ornaments on the tree came from clicks on the ornaments
  function ornPos(o) { var r = 0.45 * o.fy; return [r * Math.sin(o.a), o.fy * 1.25, r * Math.cos(o.a)]; }

  $('font-btn').addEventListener('click', function () {
    var pop = $('font-pop'), open = pop.hidden;
    pop.hidden = !open; this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('pointerdown', function (e) {
    if (!$('font-pop').hidden && !e.target.closest('#font-pop, #font-btn')) { $('font-pop').hidden = true; $('font-btn').setAttribute('aria-expanded', 'false'); }
  });
  if ($('osz')) $('osz').addEventListener('change', function (e) {
    var k = e.target.value;
    set({ osz: k, placed: state.placed.map(function (o) { return Object.assign({}, o, { s: OSZ[k].w }); }) });
  });
  // random decoration: the theme's three elements, spread evenly over the tree
  // each one gets, at random, one of the elements that is not already right next to it, so the same ornament never sits beside itself
  // the random ornaments come from a seed, so a link only needs the seed (r=…), not every ornament; the list keeps its seed
  // while it is untouched (any change makes a new array, without one)
  function seeded(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function withSeed(list, seed) { if (seed !== undefined) list.seed = seed; return list; }
  function randomPlaced(theme, seed) {
    if (seed === undefined) seed = (Math.random() * 60466176) | 0;      // five base-36 characters
    var rnd = seeded(seed);
    var themed = themeKeys(theme), n = 70 + ((rnd() * 16) | 0), list = withSeed([], seed);
    function pos(o) { var r = 0.45 * o.fy; return [r * Math.sin(o.a), o.fy * 1.25, r * Math.cos(o.a)]; }
    for (var j = 0; j < n; j++) {
      var o = { fy: 0.16 + 0.76 * ((j + rnd()) / n), a: j * 2.399 + rnd() * 0.6, s: OSZ.m.w, sd: seed, si: j };   // even spread from top to bottom; sd/si: which seed and which of its ornaments
      var P = pos(o), near = {};
      themed.forEach(function (k) { near[k] = 9; });
      list.forEach(function (q) { var Q = pos(q), d = Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]); if (d < near[q.k]) near[q.k] = d; });
      var best = Math.max.apply(null, themed.map(function (k) { return near[k]; }));
      var ok = themed.filter(function (k) { return near[k] >= best * 0.8; });
      o.k = ok[(rnd() * ok.length) | 0];
      list.push(o);
    }
    return list;
  }
  if (!HAS_PARAMS) state.placed = randomPlaced(state.theme);
  $('orn-random').addEventListener('click', function () {
    ornBatch = false;
    set({ placed: randomPlaced(state.theme), baubles: false, full: false });
    decoToast('New ornaments');
  });
  $('orn-none').addEventListener('click', function () { ornBatch = true; tree.clearDrops(); set({ placed: [], baubles: false, full: false }); decoToast('All ornaments removed'); });
  // cover the whole tree with the theme's ornaments (click again to go back)
  $('orn-full').addEventListener('change', function (e) {
    var on = e.target.checked;
    set(on ? { full: true, orn: [], baubles: true } : { full: false });
    decoToast(on ? 'The tree is full!' : 'Back to a few ornaments');
  });

  // ---- the tree: the Figma tree re-drawn as ASCII on a slowly turning cone --
  // Each row of the drawing becomes a ring of glyphs; turning the rings gives the 3D spin.
  // Ornaments and lights sit on the same rings, so they turn with the tree and hide behind it.
  // The top "e" is drawn at the tip of the top ring, so it stays exactly on top while the tree turns.
  var tree = (function () {
    var cv = $('tree-cv'), ctx = cv.getContext('2d');
    var COLS = 46, PADX = 0.17, PADT = 0.08, PADT_MAIN = 0.3, PADB = 0.2, FLARE = 0.3; // FLARE: how much wider the bottom gets
    var STYLE = { '1': 'classic', '2': 'swirl', '3': 'swirl', '4': 'swirl', '5': 'swirl', L: 'classic' };
    // glyphs from sparse to dense; each tree has its own set (all mixed with the letters of e-l-d-e-r)
    var GLYPH_SETS = {
      classic: [['.', ':', '.'], [':', '-', '·'], ['=', '+', 'l'], ['+', '*', 'r'], ['*', 'e', 'l'], ['%', 'e', 'd'], ['#', 'd', 'e'], ['@', 'E', 'R']],
      swirl: [['.', '·', '.'], ['·', '~', ':'], ['o', '~', 'l'], ['o', 'c', 'r'], ['@', 'e', 'o'], ['@', 'e', 'd'], ['0', 'd', 'e'], ['@', 'E', 'D']],
      wave: [['.', ',', '.'], [',', '-', '·'], ['^', '=', 'l'], ['^', '*', 'r'], ['*', 'v', 'l'], ['#', 'e', 'd'], ['#', 'd', 'e'], ['@', 'E', 'R']]
    };
    var GREENS = ['#1E5B23', '#25732B', '#2F8F33', '#3CAA3C', '#52C447', '#73DB57', '#9BEE6C', '#CCFF9A'];
    // on light backgrounds (the soft gradient): cream for the sparse marks down to near-black brown for the dense ones
    var BROWNS = ['#EADFC8', '#D8C4A2', '#B99B74', '#8F6F4F', '#6A4D35', '#4A3324', '#2E1F15', '#160E09'];
    // complementary glyph colours for each background (sparse marks first, dense last); 'ink' ones are for light backgrounds
    var PALS = {
      green: GREENS, brown: BROWNS,
      mint: ['#2D6B57', '#3A8A6E', '#4FA886', '#6CC49D', '#8FDCB4', '#B2EDCB', '#D4F8E2', '#F2FFF7'],
      gold: ['#7A4A12', '#94601A', '#B07A22', '#CC962E', '#E4B444', '#F4CD62', '#FBE18C', '#FFF2C4'],
      sun: ['#6E5A10', '#8A7316', '#A88E1E', '#C6AA2A', '#DEC53C', '#EFDB5C', '#F9EC8C', '#FFF8CC'],
      forest: ['#C9D6BE', '#A9BF99', '#86A473', '#628852', '#456E39', '#2F5527', '#1F3D19', '#12260F']
    };
    var INK = { brown: 1, forest: 1 };
    function ramp() { return PALS[api.palette] || GREENS; }
    // bulbs as in Figma "LAMPICE": lilac, pink, blue, orange, wine, yellow; hanging below and above the wire
    var BULBS = ['#9C7DFF', '#E24A6A', '#6196FF', '#FFB368', '#7F003A', '#FFE885'];
    var FONT = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    var atlases = {}, atlasCell = 0;
    function atlasFor(style, cell) {
      if (Math.abs(atlasCell - cell) > 0.25) { atlases = {}; atlasCell = cell; }
      var akey = style + '|' + (api.palette || 'green');
      if (atlases[akey]) return atlases[akey];
      var set = GLYPH_SETS[style], at = [];
      var S = Math.ceil(cell * 2.2), font = '700 ' + Math.max(7, cell * 1.12).toFixed(1) + 'px ' + FONT;
      for (var b = 0; b < set.length; b++) {
        at.push(set[b].map(function (ch) {
          var c = document.createElement('canvas'); c.width = c.height = S;
          var g = c.getContext('2d');
          g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
          var RP = ramp(), dark = !!INK[api.palette];
          g.shadowColor = RP[b]; g.shadowBlur = dark ? cell * 0.08 : cell * (0.15 + b * 0.07);   // soft glow on dark backgrounds only
          g.fillStyle = RP[b]; g.fillText(ch, S / 2, S / 2);
          return c;
        }));
      }
      var w = document.createElement('canvas'); w.width = w.height = S;
      var wg = w.getContext('2d'); wg.font = font; wg.textAlign = 'center'; wg.textBaseline = 'middle';
      wg.shadowColor = '#E6FFD0'; wg.shadowBlur = cell; wg.fillStyle = '#F4FFE6'; wg.fillText('@', S / 2, S / 2);
      at.spark = w;
      return (atlases[akey] = at);
    }
    var model = null, ornImg = [], topImg = null, glow = {}, phi = 0.35, last = 0, dpr = 1, cache = {};
    var api = { baubles: true, lights: true, sizeFactor: 1, look: 'digital' };

    // SVGs are drawn into a big canvas once, so ornaments stay sharp at any size and on retina screens
    var crispCache = {}, CRISP = 384;
    function crisp(src, cb) {
      if (crispCache[src]) return cb(crispCache[src]);
      var im = new Image();
      im.onload = function () {
        var w0 = im.naturalWidth || 100, h0 = im.naturalHeight || 100, k = CRISP / Math.max(w0, h0);
        var c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        crispCache[src] = c; cb(c);
      };
      im.onerror = function () { cb(null); };
      im.src = src;
    }
    var starImg = null; crisp('assets/star.svg', function (c) { if (c) starImg = c; });
    function sprite(col) {
      if (glow[col]) return glow[col];
      var s = document.createElement('canvas'); s.width = s.height = 64;
      var g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, rgba(col, 0.8)); gr.addColorStop(0.3, rgba(col, 0.3)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      return (glow[col] = s);
    }
    // the radius of a ring at an angle: the Wave tree gets a rippled outline
    function rad(style, r, a, j) { return style === 'wave' ? r * (1 + 0.075 * Math.sin(4 * a + j * 0.28)) : r; }

    var building = {};
    function build(key, done) {
      if (cache[key]) return done(cache[key]);
      if (building[key]) { building[key].push(done); return; }
      building[key] = [done];
      var finish = function (m) { var l = building[key] || []; delete building[key]; l.forEach(function (f) { f(m); }); };
      var t = key === 'L' ? LAYERED : TREES[key], style = STYLE[key], im = new Image();
      im.onerror = function () { finish(null); };
      im.onload = function () {
        var cols = COLS, rows = Math.round(cols / t.ar);
        var oc = document.createElement('canvas'); oc.width = cols; oc.height = rows;
        var o = oc.getContext('2d'); o.drawImage(im, 0, 0, cols, rows);
        var d; try { d = o.getImageData(0, 0, cols, rows).data; } catch (e) { finish(null); return; }
        var pts = [], ring = [], first = -1, lastRow = -1;
        for (var j = 0; j < rows; j++) {
          var L = -1, R = -1;
          for (var i = 0; i < cols; i++) if (d[(j * cols + i) * 4 + 3] > 120) { if (L < 0) L = i; R = i; }
          if (L < 0) { ring.push(null); continue; }
          if (first < 0) first = j; lastRow = j;
          var cx = (L + R + 1) / 2, r0 = Math.max(0.5, (R - L + 1) / 2);
          var r = r0 * (1 + FLARE * Math.pow(j / rows, 2));     // wider towards the bottom
          ring.push([cx, r]);
          var n = Math.max(6, Math.round(Math.PI * 2 * r * 1.0));
          for (var k = 0; k < n; k++) {
            var a = (k / n) * Math.PI * 2;
            var ix = Math.min(R, Math.max(L, Math.floor(cx + r0 * Math.sin(a))));
            var q = (j * cols + ix) * 4, step = ix < cx ? 1 : -1, tries = 0;
            while (d[q + 3] < 160 && tries < 4) { ix += step; q = (j * cols + ix) * 4; tries++; } // soft edge: borrow the colour just inside
            if (d[q + 3] < 160) continue;
            var lum = 0.3 * d[q] + 0.59 * d[q + 1] + 0.11 * d[q + 2];
            pts.push({ a: a, j: j, cx: cx, r: r, lum: lum, v: (Math.random() * 3) | 0 });
          }
        }
        // stand the tree up straight: pull every row's centre most of the way under the tip
        var tipCx = ring[first][0], dx = [];
        ring = ring.map(function (g, jj) { if (!g) return g; var nx = tipCx + (g[0] - tipCx) * 0.3; dx[jj] = g[0] - nx; return [nx, g[1]]; });
        pts.forEach(function (p) { p.cx = tipCx + (p.cx - tipCx) * 0.3; });
        // texture brightness 0..1 across this tree, so the tiers and shading of the Figma drawing still read
        var lo = 255, hi = 0;
        pts.forEach(function (p) { if (p.lum < lo) lo = p.lum; if (p.lum > hi) hi = p.lum; });
        pts.forEach(function (p) {
          p.lum = (p.lum - lo) / Math.max(1, hi - lo);
          if (style === 'swirl') p.lum *= 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p.a * 2 - p.j * 0.42));   // spiral bands
          if (style === 'classic') { var f = ((p.j - first) / Math.max(1, lastRow - first)) * 4 % 1; p.lum *= 0.55 + 0.45 * f; } // stepped tiers
        });
        function nearest(j) { for (var dj = 0; dj < 6; dj++) { if (ring[j + dj]) return j + dj; if (ring[j - dj]) return j - dj; } return -1; }
        // ornaments: the Figma spots on the front, and the same number on the back
        var orns = [];
        // "fill the tree": ornaments packed edge to edge, overlapping, all the way from the tip to the bottom
        var full = [], fslot = 0, OS = 0.085 * cols;                 // ornament width in cells
        var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
        var even = true, dens = key === '2' ? 1.04 : key === '4' ? 1.08 : key === '3' ? 0.86 : 0.9;   // evenly spread, a touch thinned so the trees don't look pumped up (the tree barely shows through)
        for (var fj = first + (lastRow - first) * 0.035, li2 = 0; fj <= lastRow; fj += OS * 0.48 / dens, li2++) {
          var jr = nearest(Math.round(fj)); if (jr < 0) continue;
          var fcx = ring[jr][0], fr = ring[jr][1], fn = Math.max(3, Math.round(Math.PI * 2 * fr / (OS * 0.6 / dens)));
          for (var fq = 0; fq < fn; fq++) {
            // scattered, not in rows: random element, nudged around, its own size and tilt (seeded, so every visit looks the same)
            var fjj = Math.max(first + 0.5, Math.min(lastRow, fj + (rnd() - 0.5) * OS * 0.5)), jr2 = nearest(Math.round(fjj));
            if (jr2 < 0) jr2 = jr;
            var fa = even ? (fq + 0.5 + (rnd() - 0.5) * 0.5) / fn * Math.PI * 2 + li2 * 2.39996 : (fq + rnd() * 0.8) / fn * Math.PI * 2 + rnd() * 6.28;
            full.push({ idx: full.length, a: fa, j: fjj, jr: jr2, cx: ring[jr2][0], r: ring[jr2][1] * 1.02,
              slot: (rnd() * 3) | 0, ord: rnd(), ph: rnd() * 6.28, sz: 0.75 + rnd() * 0.35, rot: (rnd() - 0.5) * 0.9 });
            fslot++;
          }
        }
        t.spots.forEach(function (sp, i) {
          var j = nearest(Math.round(sp[1] * rows)); if (j < 0) return;
          var cx = ring[j][0], r = ring[j][1];
          var a = Math.asin(Math.max(-1, Math.min(1, (sp[0] * cols - cx) / r)));
          orns.push({ a: a, j: j, cx: cx, r: r * 1.03, size: sp[2], slot: i, ph: i * 0.9 });
          orns.push({ a: a + Math.PI + 0.4, j: j, cx: cx, r: r * 1.03, size: sp[2], slot: i + 1, ph: i * 1.3 });
        });
        // lights: one garland spiralling down around the tree, following its outline
        var wire = [], bulbs = [], TURNS = 3.6, N = 1000, acc = 2, lastP = null, nb = 0;
        for (var w = 0; w <= N; w++) {
          var u = w / N, fy = 0.06 + 0.87 * u, jj = nearest(Math.round(fy * (rows - 1))); if (jj < 0) continue;
          var aw = u * TURNS * Math.PI * 2, g = ring[jj];
          var wp = { a: aw, j: fy * (rows - 1), cx: g[0], r: g[1] * 1.2 + cols * (0.025 + 0.06 * (1 - u)), jr: jj };   // further out near the top, where the ornaments stick out most   // a little away from the tree, so they show over full ornaments
          wire.push(wp);
          if (lastP) acc += Math.hypot(g[1] * Math.abs(aw - lastP.a), wp.j - lastP.j);
          if (acc > 2.1) { acc = 0; bulbs.push({ a: aw, j: wp.j, cx: g[0], r: wp.r, jr: jj, side: nb % 2 ? -1 : 1, col: BULBS[nb % BULBS.length], ph: nb * 1.7 }); nb++; }
          lastP = wp;
        }
        cache[key] = { cols: cols, rows: rows, pts: pts, orns: orns, full: full, bulbs: bulbs, wire: wire, ring: ring, first: first, last: lastRow, style: style,
          dx: dx, flatImg: null, key: key };
        finish(cache[key]);
        if (api.look === 'flat') loadFlat(key);
      };
      im.src = t.src;
    }

    // ---- flat look: the Figma tree itself (SVG drawn sharp at high resolution); ornaments and lights turn around it ----
    // the trees' pictures are ready-made WebP files: decoded off the main thread, nothing to rasterise (the SVGs' grain filter cost ~50 ms a picture)
    function loadImg(src, maxSide, cb) {
      if (!/\.webp/.test(src)) return hiRes(src, maxSide, cb);
      var im = new Image(), fin = false, ok = function () {
        if (fin) return; fin = true; if (!im.naturalWidth) return cb(null);
        if (window.createImageBitmap) createImageBitmap(im).then(cb, function () { cb(im); }); else cb(im);   // a bitmap: decoded once, drawn without decoding again on its first frame
      };
      im.decoding = 'async'; im.onerror = function () { if (!fin) { fin = true; cb(null); } }; im.src = src;
      if (im.decode) im.decode().then(ok, function () { if (im.complete) ok(); else im.onload = ok; }); else im.onload = ok;
    }
    function hiRes(src, maxSide, cb) {
      var im = new Image();
      im.onload = function () {
        var w0 = im.naturalWidth || 600, h0 = im.naturalHeight || 800, k = maxSide / Math.max(w0, h0);
        var c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
        var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
        try { g.getImageData(0, 0, 1, 1); } catch (e) {}                // draw it for real now, one picture per task, not all at once later
        cb(c);
      };
      im.onerror = function () { cb(null); };
      im.src = src;
    }
    // Turning the flat tree: each pixel row of the Figma picture is the front of a ring. For a pixel at angle t on
    // the ring we show the picture's colour from angle t - phi, so the texture travels round while the outline
    // (and its anti-aliased edge) stays exactly the Figma one.
    var spinCache = {};
    function spinData(key, src, w, h) {
      var id = key + '|' + w + 'x' + h;
      if (spinCache[id]) return spinCache[id];
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, w, h);
      var img; try { img = g.getImageData(0, 0, w, h); } catch (e) { return null; }
      var px = new Uint32Array(img.data.buffer.slice(0)), rows = [];
      for (var y = 0; y < h; y++) {
        var L = -1, R = -1, o = y * w;
        for (var x = 0; x < w; x++) if ((px[o + x] >>> 24) > 8) { if (L < 0) L = x; R = x; }
        if (L < 0) { rows.push(null); continue; }
        var cx = (L + R) / 2, r = Math.max(1, (R - L) / 2 + 0.5), n = R - L + 1, U = new Float32Array(n), V = new Float32Array(n);
        for (var k = 0; k < n; k++) { var u = Math.max(-1, Math.min(1, (L + k - cx) / r)); U[k] = u; V[k] = Math.sqrt(1 - u * u); }
        rows.push({ L: L, R: R, cx: cx, r: r, U: U, V: V });
      }
      var out = document.createElement('canvas'); out.width = w; out.height = h;
      var octx = out.getContext('2d'), oimg = octx.createImageData(w, h);
      var d = { px: px, rows: rows, w: w, h: h, out: out, octx: octx, oimg: oimg, o32: new Uint32Array(oimg.data.buffer) };
      var keys = Object.keys(spinCache); if (keys.length > 6) delete spinCache[keys[0]];
      return (spinCache[id] = d);
    }
    function drawFlatSpin(key, ox, oy, dw, dh) {
      // the Figma tree is drawn whole and unbroken (turning its texture row by row tore it into strips);
      // the ornaments and lights still turn around it
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(model.flatImg, ox, oy, dw, dh);
    }
    function drawFlatSpinOld(key, ox, oy, dw, dh) {
      var w = Math.max(8, Math.round(Math.min(dw, 2400 * model.flatImg.width / model.flatImg.height))), h = Math.round(w * dh / dw);
      var d = spinData(key, model.flatImg, w, h); if (!d) return;
      var cp = Math.cos(phi - 0.35), sp = Math.sin(phi - 0.35), px = d.px, o32 = d.o32;
      o32.fill(0);
      for (var y = 0; y < h; y++) {
        var row = d.rows[y]; if (!row) continue;
        var base = y * w, L = row.L, n = row.R - L + 1, cx = row.cx, r = row.r, U = row.U, V = row.V;
        for (var k = 0; k < n; k++) {
          var a = px[base + L + k] >>> 24; if (!a) continue;
          var sx = Math.round(cx + r * (U[k] * cp - V[k] * sp));
          var col = px[base + sx];
          if ((col >>> 24) < 200) col = px[base + L + k];             // borrow from the spot itself near holes in the outline
          o32[base + L + k] = (col & 0x00FFFFFF) | (a << 24);          // keep the Figma edge's own alpha
        }
      }
      d.octx.putImageData(d.oimg, 0, 0);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(d.out, ox, oy, dw, dh);
    }
    // ---- what the layered tree stands on: a snow drift (default) or an Elder block (?base=cube) ----
    var grain = null, snowTop = null;
    function grainPattern() {
      if (grain) return grain;
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var g = c.getContext('2d'), id = g.createImageData(128, 128);
      for (var i = 0; i < id.data.length; i += 4) { var v = Math.random() < 0.5 ? 0 : 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = Math.random() * 40; }
      g.putImageData(id, 0, 0);
      return (grain = ctx.createPattern(c, 'repeat'));
    }
    api.base = 'snow';
    function drawBase(layer, ox, oy, cell) {
      // the widest ring near the bottom is the tree's foot
      var j = model.last, best = -1, hwC = 0;
      for (var jj = model.last; jj > model.last - model.rows * 0.25 && jj >= 0; jj--) { var gg = model.ring[jj]; if (gg && gg[1] / ff(jj) > hwC) { hwC = gg[1] / ff(jj); best = jj; } }
      if (best < 0) return;
      var g = model.ring[best];
      var cx = ox + (g[0] + dxAt(best)) * cell, by = oy + (j + 1) * cell, hw = hwC * cell;
      ctx.save();
      if (api.base === 'cube') {
        if (layer !== 'back') { ctx.restore(); return; }
        var bh = hw * 0.5, bw = bh / 2, d = bw * 0.5, top = by - hw * 0.36 + d * 0.9;   // pushed up into the tree: about half the cube hides behind it   // a cube: square front, its top face just under the tree's foot
        // top face (lighter), front face (lilac), a thin bone edge, the e. on the front
        ctx.fillStyle = '#CDBEFF';
        ctx.beginPath(); ctx.moveTo(cx - bw, top); ctx.lineTo(cx + bw, top); ctx.lineTo(cx + bw - d, top - d * 0.9); ctx.lineTo(cx - bw + d, top - d * 0.9); ctx.closePath(); ctx.fill();
        var fg = ctx.createLinearGradient(cx - bw, top, cx + bw, top + bh); fg.addColorStop(0, '#B59EFF'); fg.addColorStop(1, '#7F5FE6');
        ctx.fillStyle = fg; ctx.fillRect(cx - bw, top, bw * 2, bh);
        ctx.fillStyle = grainPattern(); ctx.fillRect(cx - bw, top - d, bw * 2, bh + d);
        ctx.strokeStyle = 'rgba(230,232,224,.7)'; ctx.lineWidth = Math.max(1, cell * 0.12); ctx.strokeRect(cx - bw, top, bw * 2, bh);
        if (logoImg) { var lw = bh * 0.6, lh = lw * logoImg.height / logoImg.width; ctx.drawImage(logoImg, cx - lw / 2, top + bh * 0.72 - lh / 2, lw, lh); }   // the logo sits on the cube's visible lower half
        ctx.restore(); return;
      }
      // snow: a soft mound behind the foot, and a front lip that the tree sinks into
      var w = hw * 1.25, h = hw * (model && model.key === '3' ? 0.36 : 0.26);   // Wave: a higher drift, to fill the gap behind its foot
      if (cv === api.canvas) snowTop = { cx: cx, by: by, w: w, h: h };   // where loose ornaments come to rest
      var sg = ctx.createLinearGradient(0, by - h, 0, by + h);
      sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(0.6, '#E6E8E0'); sg.addColorStop(1, '#BFC3D6');
      ctx.fillStyle = sg;
      ctx.beginPath();
      if (layer === 'back') {
        // a soft mound, rounded at both ends (no points)
        ctx.moveTo(cx - w * 0.9, by + h * 0.6);
        ctx.bezierCurveTo(cx - w * 1.08, by + h * 0.55, cx - w * 1.0, by + h * 0.05, cx - w * 0.8, by - h * 0.35);
        ctx.bezierCurveTo(cx - w * 0.5, by - h * 1.05, cx + w * 0.45, by - h * 1.0, cx + w * 0.8, by - h * 0.35);
        ctx.bezierCurveTo(cx + w * 1.0, by + h * 0.05, cx + w * 1.08, by + h * 0.55, cx + w * 0.9, by + h * 0.6);
        ctx.quadraticCurveTo(cx, by + h * 0.95, cx - w * 0.9, by + h * 0.6);
      } else {
        ctx.moveTo(cx - w * 0.86, by + h * 0.7);
        ctx.bezierCurveTo(cx - w * 1.0, by + h * 0.62, cx - w * 0.92, by + h * 0.12, cx - w * 0.6, by + h * 0.02);
        ctx.bezierCurveTo(cx - w * 0.25, by - h * 0.08, cx + w * 0.2, by + h * 0.06, cx + w * 0.6, by - h * 0.02);
        ctx.bezierCurveTo(cx + w * 0.92, by + h * 0.1, cx + w * 1.0, by + h * 0.62, cx + w * 0.86, by + h * 0.7);
        ctx.quadraticCurveTo(cx, by + h * 1.05, cx - w * 0.86, by + h * 0.7);
      }
      ctx.fill();
      ctx.fillStyle = grainPattern(); ctx.fill();
      ctx.restore();
    }
    var logoImg = null; crisp('assets/logo-e.svg', function (c) {
      // the logo, recoloured dark for the block's front
      var k = document.createElement('canvas'); k.width = c.width; k.height = c.height; var kg = k.getContext('2d');
      kg.drawImage(c, 0, 0); kg.globalCompositeOperation = 'source-in'; kg.fillStyle = '#262224'; kg.fillRect(0, 0, k.width, k.height); logoImg = k;
    });
    // ---- the layered tree: each tier sways gently around its own tip, out of step with the others ----
    // every tree is drawn from its separate tiers (cut from the Figma SVGs), each one swaying on its own:
    // [x, y] of each tier's tip and how low it reaches, in the SVG's own units
    var T2 = [[424.3, 249.9], [324.8, 225.6], [437.0, 143.9], [376.8, 90.7], [431.0, 18.0]], B2 = [919, 887, 682, 507, 310];
    var SPECS = {
      L: { w: 770, tiers: LAYERED.tiers, bottoms: LAYERED.bottoms, file: function (i) { return 'assets/trees/layer' + (i + 1) + '.svg'; } },
      '1': { w: 663, tiers: [[331.3, 248.1], [331.3, 164.5], [331.3, 79.1], [331.3, 0]], bottoms: [854, 689, 485, 281] },
      '2': { w: 770, tiers: T2, bottoms: B2, amp: 0.45 },           // pointy tier corners: sway less so they never peek out
      '3': { w: 770, tiers: T2, bottoms: B2, amp: 0.45 },
      '4': { w: 770, tiers: T2, bottoms: B2, amp: 0.45 },
      '5': { w: 770, tiers: T2, bottoms: B2, amp: 0.45 }
    };
    // what a tier hides of the tier under it: its own shape, widened a little to each side and reaching down to just above its
    // lower edge (so no gap opens there). The tier under it is cut by that shape, drawn with the upper tier's own sway, so the cut
    // follows the tier above as it moves: the lower tier's tip never peeks out, and if a side shows, its edge runs along the
    // upper tier's side like a tier's own outline. A polygon in the picture's 0-1 units
    function cutShape(c, band) {
      var w = 240, h = Math.max(2, Math.round(w * c.height / c.width)), t = document.createElement('canvas'); t.width = w; t.height = h;
      var g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h);
      var a = g.getImageData(0, 0, w, h).data, x, y, i, L = [], R = [], top = [], bot = [], tip = -1, xl = w, xr = -1;
      for (x = 0; x < w; x++) top[x] = -1;
      for (y = 0, i = 3; y < h; y++) {                                  // one pass over the alpha
        L[y] = -1;
        for (x = 0; x < w; x++, i += 4) if (a[i] > 128) { if (L[y] < 0) L[y] = x; R[y] = x + 1; if (top[x] < 0) top[x] = y; bot[x] = y + 1; }
        if (L[y] >= 0 && tip < 0) tip = y;
      }
      for (x = 0; x < w; x++) if (top[x] >= 0) { if (x < xl) xl = x; xr = x + 1; }
      if (tip < 0) return null;
      var yl = tip, yr = tip;                                           // the rows of the left and right corners
      for (y = tip; y < h; y++) if (L[y] >= 0) { if (L[y] <= L[yl]) yl = y; if (R[y] >= R[yr]) yr = y; }
      var m = w * 0.07, D = band * w, P = [];
      P.push([L[tip] - m, tip - m]);
      for (y = tip; y <= yl; y += 2) if (L[y] >= 0) P.push([L[y] - m, y]);
      P.push([L[yl] - m, yl + m * 0.6]);                                // round the corner a little lower, so no sliver shows under it
      for (x = xl; x < xr; x += 2) if (top[x] >= 0) P.push([x, Math.max(top[x], bot[x] - D)]);
      P.push([R[yr] + m, yr + m * 0.6]);
      for (y = yr; y >= tip; y -= 2) if (L[y] >= 0) P.push([R[y] + m, y]);
      P.push([R[tip] + m, tip - m]);
      return P.map(function (p) { return [p[0] / w, p[1] / h]; });
    }
    // small: the chip previews' set (320 px pictures, quick to fetch); once the big set is in, the previews use that one too
    var SMALL = {};
    function tierSpec(key, small) {
      var sp = SPECS[key]; if (!sp) return null;
      if (small && !sp.file && !sp.ready) { sp = SMALL[key]; if (!sp) { sp = SMALL[key] = Object.create(SPECS[key]); sp.imgs = null; sp.ready = false; sp.wait = null; sp.keep = null; } }
      if (!sp.imgs) {
        sp.imgs = []; var got = [], n = sp.tiers.length, left = n, sm = sp !== SPECS[key];
        var done = function () {
          if (--left) return;
          if (!sp.file) sp.keep = (!sm && SMALL[key] && SMALL[key].keep) || got.map(function (c) { return c ? cutShape(c, (key === '4' ? 62 : 40) / sp.w) : null; });
          sp.imgs = got; if (!sm) crazyC = null; sp.ready = true;
          (sp.wait || []).forEach(function (f) { f(); }); sp.wait = null;
        };
        sp.tiers.forEach(function (t, i) {
          loadImg(sp.file ? sp.file(i) : 'assets/trees/r/flat' + key + '-t' + (i + 1) + (sm ? '-s' : '') + '.webp?v=1', 1400, function (c) { got[i] = c; done(); });
        });
      }
      return sp;
    }
    // where a point of the still tree ends up after its tier has swayed, so ornaments and lights move with their tier
    // the height of the snow at x: on the drift's rounded top, or the ground beside it
    var globeOff = 0, landFront = null;                                 // landFront: the ground of a landing in front of the tree
    function groundAt(x, fallback, off) {
      if (isGlobe() && globeG) return globeG.F - globeG.R * 0.02 + (off || 0);   // the globe's flat snow floor
      var s0 = snowTop; if (!s0 || api.base === 'cube') return fallback;
      var u = (x - s0.cx) / (s0.w * 0.85);
      if (Math.abs(u) >= 1) return s0.by + s0.h * 0.55 + (off || 0);    // beside the drift: each at its own depth
      return s0.by + s0.h * 0.55 - s0.h * 1.25 * (1 - u * u);
    }
    // fallen ornaments are drawn on their own layer over the whole stage, so they can land anywhere, not only near the tree
    var dropCv = document.createElement('canvas'), dropCtx = dropCv.getContext('2d'), dropB = { lo: 0, hi: 1, s: 1 };
    dropCv.className = 'drops'; dropCv.setAttribute('aria-hidden', 'true');
    wrap.parentNode.insertBefore(dropCv, wrap.nextSibling);
    var panelEl = null, dropDirty = true;
    var dropAt = 0;
    function dropFrame(force) {                                         // size the layer and work out the free floor, in tree-canvas units
      var now = performance.now();                                      // measuring forces a layout: every frame only while something moves on the layer
      if (!force && now - dropAt < 400 && !(drops.length || parts.length || dropDirty || isGlobe())) return;
      dropAt = now;
      var dpr2 = api.hiRes ? Math.max(1.5, api.hiDpr || 1) : Math.min(window.devicePixelRatio || 1, 1.5);
      var dr = dropCv.getBoundingClientRect(), W = dr.width || window.innerWidth, H = dr.height || window.innerHeight;   // its own size: on a phone it covers only the stage above the panel
      if (dropCv.width !== Math.round(W * dpr2) || dropCv.height !== Math.round(H * dpr2)) { dropCv.width = Math.round(W * dpr2); dropCv.height = Math.round(H * dpr2); }
      var r0 = cv.getBoundingClientRect(), sc = r0.width / cv.width;
      var pn = panelEl || (panelEl = document.querySelector('.panel')), pr = pn && pn.offsetWidth ? pn.getBoundingClientRect() : null;   // the panel (shown, frosted, behind a received card on a desktop too)
      var right = (pr && pr.width && pr.left > r0.right - 10 ? pr.left - 12 : dr.left + W) - dr.left;   // not under the panel
      var r = { left: r0.left - dr.left, top: r0.top - dr.top, right: r0.right - dr.left, bottom: r0.bottom - dr.top, width: r0.width, height: r0.height };   // the tree, in the layer's own coordinates
      dropB = { lo: -r.left / sc, hi: (right - r.left) / sc, s: sc, r: r, dpr: dpr2 };
    }
    // where a falling ornament should land: near the tree, at the end of the drift or just past it, on either side,
    // in the free spot farthest from the ones already lying there, so they do not land on each other
    function pickLanding(x0, w) {
      dropFrame(true); landFront = null;
      if (isGlobe() && globeG) {                                       // in the globe: scattered at random over the snow floor, in front and further back
        var gb = 0, gd = -1, span = globeG.R * 0.7 - w / 2, depth = globeG.R * 0.09;
        for (var gk = 0; gk < 5; gk++) {
          var gx = globeG.cx + (Math.random() * 2 - 1) * span, go = Math.random() * depth, gm = 1e9;
          drops.forEach(function (d) { if (!d.gone) { var dx = (d.tx !== undefined ? d.tx : d.x) - gx, dy = ((d.off || 0) - go) * 2; gm = Math.min(gm, dx * dx + dy * dy); } });
          if (gm > gd) { gd = gm; gb = gx; globeOff = go; }
        }
        return gb;
      }
      var s0 = snowTop, cx = s0 ? s0.cx : cv.width / 2, half = s0 ? s0.w / 1.25 * 0.85 : cv.width * 0.2;
      landFront = null;
      if (s0 && Math.random() < 0.35) {                                // now and then: in front of the tree, on the snow at its foot
        var fb = null, fd = -1;
        for (var fk = 0; fk < 12; fk++) {
          var fx = cx + (Math.random() * 2 - 1) * half * 0.6, fm = 1e9;
          drops.forEach(function (d) { if (d.front) fm = Math.min(fm, Math.abs((d.tx !== undefined ? d.tx : d.x) - fx)); });
          if (fm > fd) { fd = fm; fb = fx; }
        }
        landFront = s0.by + s0.h * (0.05 + Math.random() * 0.4);       // nearer or further forward on the snow
        return fb;
      }
      var lo = dropB.lo + w, hi = dropB.hi - w, best = null, bestD = -1, pref = x0 < cx ? -1 : 1;
      for (var k = 0; k < 20; k++) {
        var sd = k % 3 ? pref : -pref, x = Math.max(lo, Math.min(hi, cx + sd * half * (0.7 + Math.random() * 0.5)));   // close to the tree
        var dmin = 1e9;
        drops.forEach(function (d) { var dx = Math.abs((d.tx !== undefined ? d.tx : d.x) - x); if (dx < dmin) dmin = dx; });
        dmin += Math.random() * w * 0.3;
        if (dmin > bestD) { bestD = dmin; best = x; }
      }
      return best;
    }
    // velocity that carries an ornament from (x0, y0) to land at tx
    function aimAt(x0, y0, tx, vy0, hh, fallback) {
      var gD = lastGround ? lastGround.treeW * 2.4 : 1000, gy = (landFront || groundAt(tx, fallback)) - hh * 0.3;
      var tl = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * gD * Math.max(0, gy - y0))) / gD;
      return (tx - x0) / Math.max(0.2, tl);
    }
    var popS = null, nextPop = 0, parts = [], shakeReq = false, shakeUntil = 0, hopReq = false, forceHopT = -9, burstN = 0;
    api.shake = function () { shakeReq = true; };
    api.poke = function () { hopReq = true; burstN = 3; };
    var wildDropT = 0, tierT = [], tierK = 1, tierOy = 0, drops = [], lastHopU = -1, lastDropT = 0, curSpec = null, lastGround = null;
    api.fullOut = {};
    function warp(x, y) {
      if (!model || !curSpec || !tierT.length) return { x: x, y: y, rot: 0 };
      if (crazyS) {                                                     // Crazy: follow the bent spine at this height
        var C = crazyS, ly = y - C.oy, ix = Math.max(0, Math.min(C.N, Math.ceil((C.foot - ly) / C.step))), Q = C.S[ix];
        var ddx = x - C.ox - C.cx, ddy = ly - Q.y0;
        var wx = C.ox + Q.x + ddx * Q.c - ddy * Q.s, wy = C.oy + Q.y + ddx * Q.s + ddy * Q.c, W = C.w3;
        if (ly > W.lo && ly <= W.hi) {                                   // on the rocking third tier: rock with it
          var cw = Math.cos(W.wig), sw2 = Math.sin(W.wig), rx = (x - W.px) * W.sx, ry = (y - W.py) * W.sy;
          wx = W.px + W.sw + rx * cw - ry * sw2; wy = W.py + rx * sw2 + ry * cw;
          return { x: C.fx + (wx - C.fx) * C.jx, y: C.fy + (wy - C.fy) * C.jy, rot: W.wig };
        }
        return { x: C.fx + (wx - C.fx) * C.jx, y: C.fy + (wy - C.fy) * C.jy, rot: Q.th };
      }
      var ys = (y - tierOy) / tierK, ti = ys < curSpec.tiers[curSpec.tiers.length - 1][1] ? curSpec.tiers.length - 1 : 0;   // above the tip: the top tier
      for (var i = curSpec.tiers.length - 1; i >= 0; i--) if (ys >= curSpec.tiers[i][1] && ys <= curSpec.bottoms[i]) { ti = i; break; }
      var T = tierT[ti]; if (!T) return { x: x, y: y, rot: 0 };
      var dx = (x - T.px) * T.sx, dy = y - T.py;
      return { x: T.px + T.sway + dx * T.cos - dy * T.sin, y: T.py + dx * T.sin + dy * T.cos, rot: T.rot };
    }
    // the hop on screen: every 5.5 s after a 2.5 s wait; the last 28% of each cycle is the jump (same keys as the video)
    function hopNow(time) {
      if (reduce) return { y: 0, sx: 1, sy: 1 };
      if (time >= forceHopT && time - forceHopT < 1.54) return hopKeys((time - forceHopT) / 1.54);   // a click made it jump
      var P = isWild() ? 6.5 : 8, W0 = 1 - 1.54 / P;                   // the jump itself always takes about 1.5 s      // the wild tree hops all the time
      var p = ((time - 2.5) % P + P) % P / P;
      if (time < 2.5 || p < W0) return { y: 0, sx: 1, sy: 1 };
      return hopKeys((p - W0) / (1 - W0));
    }
    // the opening: the tiers drop in one by one, then the ornaments pop on from the bottom up, the lights, then the star
    var buildT0 = -9, buildReq = false, buildNow = 99, spinLast = 0;
    api.build = function () { buildReq = true; };
    function backOut(k) { if (k <= 0) return 0; if (k >= 1) return 1; var c1 = 1.6, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); }
    function bK(delay, dur) { return reduce ? 1 : backOut((buildNow - delay) / dur); }
    var REV0 = 0.15, REVD = 1.3;                                       // the reveal: a light rises from the foot to the tip
    function revealE() { var k = Math.max(0, Math.min(1, (buildNow - REV0) / REVD)); return reduce ? 1 : k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
    function ornK(fy) { var k = Math.max(0, Math.min(1, 1 - fy)), e = Math.sqrt(k / 2), t = k < 0.5 ? e : 1 - Math.sqrt((1 - k) / 2); return bK(REV0 + t * REVD + 0.05, 0.35); }    // fy: 0 at the top, 1 at the foot: pops on just as the light passes
    function isGlobe() { return !!(model && TREES[model.key] && TREES[model.key].globe && api.look === 'flat'); }
    api.isGlobe = isGlobe;
    function isWild() { return !!(model && TREES[model.key] && TREES[model.key].wild && api.look === 'flat'); }
    api.isWild = isWild;
    // false until all of the tree's tiers have loaded
    // Crazy: the whole tree is one rubber body. It is cut into thin strips along a spine that bends more and more towards the top,
    // the bend running up it like a whip, so the top flops right over to the left and to the right; ornaments and lights follow the same spine
    var crazyS = null, crazyC = null;
    function drawCrazy(sp, ox, oy, dw, dh, time) {
      var k = dw / sp.w, Wd = Math.ceil(dw), H = Math.ceil(dh), i, n = sp.imgs.length, W3 = n - 3;
      // two rubber bodies: the tiers under the third from the top, and those over it; that third tier rocks on its own, like Twinkle's
      if (!crazyC || crazyC.width !== Wd || crazyC.height !== H || crazyC.sp !== sp) {
        var mk = function (from, to) { var c = document.createElement('canvas'); c.width = Wd; c.height = H; var g = c.getContext('2d');
          g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
          for (var q = from; q < to; q++) {
            var K = sp.keep && q < n - 1 ? sp.keep[q + 1] : null; g.save();
            if (K) { g.beginPath(); g.rect(-dw, -dh, dw * 3, dh * 3); K.forEach(function (p, j) { g[j ? 'lineTo' : 'moveTo'](p[0] * dw, p[1] * dh); }); g.closePath(); g.clip('evenodd'); }   // cut by the tier above, at rest
            g.drawImage(sp.imgs[q], 0, 0, dw, dh); g.restore();
          }
          return c; };
        crazyC = mk(0, W3); crazyC.hi = mk(W3 + 1, n); crazyC.sp = sp;
      }
      var N = 220, foot = sp.bottoms[0] * k, step = foot / N, cx = sp.w / 2 * k, S = [], th = 0, x = cx, y = foot;
      var hop = hopNow(time).u !== undefined;
      // not all the time: a fit of bending every few seconds (and in every hop), in between it only sways a little
      var bp = ((time - 1) % 6 + 6) % 6, fit = bp < 2.6 ? Math.pow(Math.sin(bp / 2.6 * Math.PI), 2) : 0;
      var env = 0.12 + 0.88 * Math.max(fit, hop ? 1 : 0);
      for (var j = 0; j <= N; j++) {
        var u = j / N;
        S.push({ y0: foot - j * step, x: x, y: y, th: th, c: Math.cos(th), s: Math.sin(th) });
        var w = Math.sin(time * 3.3 - u * 1.2) * 0.72 + Math.sin(time * 7.4 - u * 1.6) * 0.2 + Math.sin(time * 1.3 + 0.7) * 0.3;
        th += 5 * env * Math.pow(Math.max(0, (u - 0.42) / 0.58), 1.2) * w / N;   // only the top three tiers bend; the lower tree stays put
        x += Math.sin(th) * step; y -= Math.cos(th) * step;
      }
      // the third tier: stays where it is (its foot is in the part that does not bend) and rocks like Twinkle's third tier
      var tx = sp.tiers[W3][0] * k, ty = sp.tiers[W3][1] * k;
      var A3 = sp.amp || 1, wig = (Math.sin(time * 3.1 + 1.3) * 0.06 + Math.sin(time * 5.7 + 0.4) * 0.02) * A3 * 0.8;   // as Pirouette's tiers: pointy corners, so it rocks less and never peeks out
      var sw = Math.sin(time * 1.3 + W3 * 1.13 * 1.4) * dw * 0.02 * (1.05 + W3 * 0.08) * A3 * 1.2;
      // jelly: the whole tree squashes and stretches all the time, and the third tier quivers on its own, faster
      var jq = Math.sin(time * 6.2), jx = 1 + 0.035 * jq, jy = 1 - 0.03 * jq, fx = ox + cx, fy = oy + foot;
      var qv = Math.sin(time * 6.5) * 0.7 + Math.sin(time * 9.7) * 0.3, sx3 = 1 + 0.018 * qv, sy3 = 1 - 0.012 * qv;   // a soft quiver, not a shake
      crazyS = { S: S, ox: ox, oy: oy, cx: cx, foot: foot, step: step, N: N, jx: jx, jy: jy, fx: fx, fy: fy,
        w3: { lo: sp.bottoms[W3 + 1] * k, hi: sp.bottoms[W3] * k, px: ox + tx, py: oy + ty, wig: wig, sw: sw, sx: sx3, sy: sy3 } };
      tierK = k; tierOy = oy; tierT = [{}];
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      function strips(c) {
        var j0 = 0; while (j0 < N && S[j0 + 1].th === 0) j0++;          // the lower part does not bend: one piece
        var y0 = S[j0].y0; ctx.drawImage(c, 0, y0, Wd, H - y0, ox, oy + y0, Wd, H - y0);
        for (j = j0; j < N; j++) {
          var T = S[j + 1], ov = Math.min(H - T.y0 - step, 6 +Math.abs(T.th - S[j].th) * cx * 1.3);   // the more it bends here, the more it overlaps the strip below: no gaps open on the outside of the bend
          ctx.save(); ctx.translate(ox + T.x, oy + T.y); ctx.rotate(T.th);
          ctx.drawImage(c, 0, T.y0, Wd, step + ov, -cx, 0, Wd, step + ov);
          ctx.restore();
        }
      }
      ctx.save(); ctx.translate(fx, fy); ctx.scale(jx, jy); ctx.translate(-fx, -fy);
      strips(crazyC);
      ctx.save(); ctx.translate(ox + tx + sw, oy + ty); ctx.rotate(wig); ctx.scale(sx3, sy3);   // it does not bend with the top (its foot would swing out): it only rocks in place
       ctx.drawImage(sp.imgs[W3], -tx, -ty, dw, dh); ctx.restore();
      strips(crazyC.hi);
      ctx.restore();
    }
    function drawLayers(sp, ox, oy, dw, dh, time) {
      var n = sp.tiers.length, i;
      for (i = 0; i < n; i++) if (!sp.imgs[i]) return false;
      var k = dw / sp.w; tierK = k; tierOy = oy;
      var wild = isWild(), A = wild ? 0.8 : (sp.amp || 1), F = wild ? 1.25 : 1;   // the wild tree: its tiers wave left and right, one after another       
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      crazyS = null;
      if (model && TREES[model.key] && TREES[model.key].crazy && !reduce && cv === api.canvas) { drawCrazy(sp, ox, oy, dw, dh, time); return true; }   // previews stand straight
      for (i = 0; i < n; i++) {                                           // where each tier is this frame
        var px = ox + sp.tiers[i][0] * k, py = oy + sp.tiers[i][1] * k;
        var t = reduce ? 0 : time * F, w = wild ? -i * 0.75 : i * 1.13;
        var rot = (i === n - 1 ? Math.sin(t * 3.4) * 0.07 + Math.sin(t * 5.3) * 0.02    // the top tier wiggles
          : Math.sin(t * 1.6 + w) * (0.032 + i * 0.003)) * A;            // the others rock around their tips, the bottom ones as much as the rest
        if (i === n - 3 && !wild) rot = (Math.sin(t * 3.1 + 1.3) * 0.06 + Math.sin(t * 5.7 + 0.4) * 0.02) * A * 0.55;   // the third tier from the top wiggles like the top one, Popcorn-style
        if (shakeReq) { shakeReq = false; shakeUntil = time + 0.6; }
        var shk = wild && !reduce && (hopNow(time).u !== undefined || time < shakeUntil) ? 1 : 0;   // Popcorn shakes while it hops, then rests a moment
        if (shk) rot += Math.sin(time * 17 + i * 2.1) * 0.015 + Math.sin(time * 9.3 + i) * 0.01;
        var sx = 1 + Math.sin(t * 1.9 + w + phi * 2) * 0.028;              // breathes in and out, as if it turned
        var sway = Math.sin(t * (wild ? 2.2 : 1.3) + w * (wild ? 1.4 : 0.7)) * dw * (wild ? 0.03 : 0.02) * (1.05 + i * 0.08) * A
          + (shk ? Math.sin(time * 21 + i * 1.7) * dw * 0.004 : 0);   // each tier slides left and right on its own
        if (i === n - 3 && !wild) sway *= 0.9;                           // (Popcorn's third tier moves like the rest: it already sways a lot, more and its shoulder peeks out)
        tierT[i] = { px: px, py: py, sway: sway, rot: rot, sx: sx, cos: Math.cos(rot), sin: Math.sin(rot) };
      }
      tierT.length = n;
      var place = function (T) { ctx.translate(T.px + T.sway, T.py); ctx.rotate(T.rot); ctx.scale(T.sx, 1); };
      for (i = 0; i < n; i++) {
        var pvT = cv !== api.canvas && api.pvPart; if (pvT && !pvT.tiers(i, n)) continue;
        var T = tierT[i], K = sp.keep && i < n - 1 ? sp.keep[i + 1] : null;
        ctx.save();
        if (K) {                                                          // cut by the tier above, where it is right now
          var base = ctx.getTransform(), U = tierT[i + 1];
          place(U); ctx.beginPath();
          ctx.rect(-U.px + ox - dw, -U.py + oy - dh, dw * 3, dh * 3);     // everything, less the cut shape
          for (var q = 0; q < K.length; q++) ctx[q ? 'lineTo' : 'moveTo'](-U.px + ox + K[q][0] * dw, -U.py + oy + K[q][1] * dh);
          ctx.closePath(); ctx.clip('evenodd'); ctx.setTransform(base);
        }
        place(T);
        ctx.drawImage(sp.imgs[i], -T.px + ox, -T.py + oy, dw, dh);
        ctx.restore();
      }
      return true;
    }
    // tiny cream fairy lights on a barely-there wire spiralling around the tree, each twinkling on its own
    // side 1: the half facing us (drawn over the ornaments); side -1: the half behind the tree (dimmer, smaller)
    function drawLights(side, ox, oy, cell, time) {
      var i, p, ang, c, q, back = side < 0;
      ctx.fillStyle = 'rgba(230,220,190,.5)';
      var ws = Math.max(1, cell * 0.12);
      for (i = 0; i < model.wire.length; i++) {
        p = model.wire[i]; ang = p.a + phi; c = Math.cos(ang) * side; if (c < -0.05) continue;
        q = warp(ox + surfX(p.cx, p.r, p.a, ang, p.jr) * cell, oy + (p.j + 0.5) * cell);
        ctx.globalAlpha = Math.min(1, (c + 0.05) * 4) * (back ? 0.15 : 0.35);
        ctx.fillRect(q.x - ws / 2, q.y - ws / 2, ws, ws);
      }
      var pop = api.full && !back ? 1.35 : 1;                            // a touch stronger over a full tree, to show among the ornaments
      var glowS = sprite('#FFE9B8'), core = Math.max(0.9, cell * (back ? 0.13 : 0.18) * pop);   // tiny points, a soft small glow
      for (i = 0; i < model.bulbs.length; i++) {
        p = model.bulbs[i]; ang = p.a + phi; c = Math.cos(ang) * side; if (c < -0.05) continue;
        var on = reduce ? 1 : 0.45 + 0.55 * Math.max(0, Math.sin(time * 3.1 + p.ph * 2.3));
        q = warp(ox + surfX(p.cx, p.r, p.a, ang, p.jr) * cell, oy + (p.j + 0.5) * cell);
        var fade = Math.min(1, (c + 0.05) * 4) * (back ? 0.45 : 1), gsz = cell * (back ? 0.9 + 0.5 * on : 1.2 + 0.7 * on) * pop;
        ctx.globalAlpha = fade * on * 0.45 * pop;
        ctx.drawImage(glowS, q.x - gsz / 2, q.y - gsz / 2, gsz, gsz);
        ctx.globalAlpha = fade * (0.7 + 0.3 * on);
        var bk = [0.3, 0.6, 1, 0.3, 0.6][(i * 7 + (i >> 2)) % 5];             // very tiny, a little bigger, and the biggest as before
        ctx.fillStyle = '#FFF6E2'; ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0.5, core * bk), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    var flatLoading = {}, flatStore = {};
    function loadFlat(key, cb) {
      var m = cache[key];
      if (m && (m.flatImg || m.flatFailed)) { if (cb) cb(); return; }      // loaded, or failed once: don't retry every frame
      if (flatLoading[key]) { if (cb) flatLoading[key].push(cb); return; }
      flatLoading[key] = cb ? [cb] : [];
      loadImg(SPECS[key] ? 'assets/trees/r/flat' + key + '.webp?v=1' : 'assets/trees/flat' + key + '.svg?v=2', SPECS[key] ? 700 : 1500, function (c) {   // with tiers it is only a stand-in until they load: small is enough
        flatStore[key] = c || null;                                       // kept even if the model is built later (previews)
        if (cache[key]) { cache[key].flatImg = c; cache[key].flatFailed = !c; }
        var l = flatLoading[key]; delete flatLoading[key]; l.forEach(function (f) { f(); });
      });
    }
    api.loadFlat = loadFlat;
    function ff(j) { return 1 + FLARE * Math.pow(Math.max(0, j) / model.rows, 2); }   // the digital tree's flare, undone for flat
    function dxAt(j) { return model.dx[Math.max(0, Math.min(model.rows - 1, Math.round(j)))] || 0; }
    // x (in cells) of a point on the tree's surface, for the current look
    function surfX(cx, r, a0, ang, j) {
      if (model.key === 'L' || (api.look === 'flat' && model.flatImg)) return cx + dxAt(j) + r / ff(j) * Math.sin(ang);
      return cx + rad(model.style, r, a0, j) * Math.sin(ang);
    }

    // ---- branches under the tree, in the same ASCII style (different for each tree) ----
    // a bough is three rows (needles / stem / needles), built to any length from a repeating pattern
    var BOUGH_UNITS = {
      classic: [' \\', '=#', ' /', '>'],
      swirl: [' (', '~o', ' )', ')'],
      wave: [' ^', '~*', ' v', '>']
    };
    function bough(style, n) {
      var u = BOUGH_UNITS[style], rows = ['', '', ''];
      for (var i = 0; i < n; i++) for (var r = 0; r < 3; r++) rows[r] += u[r][i % u[r].length];
      rows[1] = rows[1].slice(0, -1) + u[3];
      rows[0] = rows[0].slice(0, -2) + '  '; rows[2] = rows[2].slice(0, -2) + '  ';   // taper the tip
      return rows;
    }
    var branchCache = null;
    function mirror(str) {
      return str.split('').reverse().map(function (ch) { return { '\\': '/', '/': '\\', '>': '<', '<': '>', '(': ')', ')': '(' }[ch] || ch; }).join('');
    }
    function branches(style, cell, baseW) {
      var key = style + '|' + (api.palette || 'green') + '|' + cell.toFixed(2) + '|' + baseW.toFixed(1);
      if (branchCache && branchCache.key === key) return branchCache.c;
      var c = document.createElement('canvas'), W = Math.ceil(baseW), H = Math.ceil(cell * 9);
      c.width = W; c.height = H;
      var g = c.getContext('2d');
      g.font = '700 ' + Math.max(5, cell * 0.68).toFixed(1) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      var cw = cell * 0.6, art = bough(style, Math.max(5, Math.round((W / 2 - cw * 2) / cw)));
      // four boughs: two long ones angled slightly down, two shorter ones further out and lower
      [[-1, 0.05, 1.0, 1.3], [1, 0.05, 1.0, 1.3], [-1, 0.12, 0.72, 3.0], [1, 0.12, 0.72, 3.0]].forEach(function (b) {
        var dir = b[0], ang = b[1] * dir, scale = b[2], y0 = cell * b[3];
        var lines = dir < 0 ? art.map(mirror) : art;
        var len = Math.round(lines[1].length * scale);
        g.save(); g.translate(W / 2, y0); g.rotate(ang);
        lines.forEach(function (line, li) {
          var row = dir < 0 ? line.slice(line.length - len) : line.slice(0, len);
          for (var k = 0; k < row.length; k++) {
            var ch = row[k]; if (ch === ' ') continue;
            var along = dir < 0 ? (row.length - 1 - k) : k;                 // 0 at the trunk, rising outwards
            var lv = Math.max(3, Math.min(7, Math.round(7 - along / len * 3.5 - (li === 1 ? 0 : 1))));
            g.fillStyle = ramp()[lv]; g.shadowColor = ramp()[lv]; g.shadowBlur = cell * 0.35;
            g.globalAlpha = Math.min(1, (1 - along / len) * 3.2);          // tips fade out instead of stopping hard
            var x = dir < 0 ? -(len - k) * cw : (k + 0.6) * cw;
            g.fillText(ch, x, (li - 1) * cell * 0.64);
          }
        });
        g.restore();
      });
      g.globalAlpha = 1;
      // a few loose needles on the ground
      g.shadowBlur = 0;
      for (var i = 0; i < 26; i++) {
        var nx = W / 2 + (Math.random() - 0.5) * W * 0.9, ny = cell * (5 + Math.random() * 2.5);
        g.fillStyle = ramp()[1 + (Math.random() * 3 | 0)];
        g.fillText(['.', ',', '·', "'", '-'][i % 5], nx, ny);
      }
      branchCache = { key: key, c: c };
      return c;
    }

    function size() {
      var w = wrap.clientWidth, h = wrap.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      api.hiDpr = Math.max(dpr, api.hiRes / Math.max(1, h));               // a video is being made: just as sharp as the card's tree needs, no more
      if (api.hiRes) dpr = api.hiDpr;
      var w0 = cv.width;
      cv.width = Math.round(w * (1 + PADX * 2) * dpr); cv.height = Math.round(h * (1 + PADT_MAIN + PADB) * dpr);   // room above the tip, so a hop is never cut off
      var f = w0 > 1 ? cv.width / w0 : 1;
      if (f !== 1) {                                                    // ornaments lying about (and whirling in the globe) are in canvas units: they keep their place
        var L = ['x', 'y', 'w', 'h', 'vx', 'vy', 'tx', 'off', 'ground', 'front', 's'];
        [drops, gStormOrn, gSnow].forEach(function (a) { a.forEach(function (d) { L.forEach(function (k) { if (typeof d[k] === 'number') d[k] *= f; }); }); });
        if (landFront) landFront *= f;
      }
    }
    function metrics() {
      var pt = cv === api.canvas ? PADT_MAIN : PADT, treeW = cv.width / (1 + PADX * 2), treeH = cv.height / (1 + pt + PADB);
      return { treeW: treeW, cell: treeW / model.cols, ox: treeW * PADX, oy: treeH * pt };
    }
    function bulbPath(x, y, s, side) {
      // the Figma bulb: an egg on a short dark cap, pointing away from the wire
      ctx.beginPath();
      ctx.ellipse(x, y + side * s * 1.25, s * 0.62, s * 0.8, 0, 0, Math.PI * 2);
    }
    function draw(time, force) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!model || (!force && wrap.style.opacity === '0')) return;
      var m = metrics(), treeW = m.treeW, cell = m.cell, ox = m.ox, oy = m.oy, style = model.style;
      var i, p, ang, c, x, y, rr, q;
      var at = atlasFor(style, cell), S = at[0][0].width, top = at.length - 1;

      if (api.look === 'flat' && model.key !== 'L' && !model.flatImg) { if (flatStore[model.key]) model.flatImg = flatStore[model.key]; else loadFlat(model.key); }
      var lay = model.key === 'L', flat = lay || (api.look === 'flat' && model.flatImg);
      // the hop: the tree crouches, jumps and lands; the snow (or block) under it stays where it is
      if (buildReq) { buildReq = false; buildT0 = time; }
      buildNow = buildT0 >= 0 && cv === api.canvas ? time - buildT0 : 99;   // the little previews are always the finished tree
      if (hopReq) { hopReq = false; if (!(hopNow(time).u !== undefined)) forceHopT = time; }
      var hp = api.hopOverride || hopNow(time), footX = ox + model.ring[model.first][0] * cell + (flat ? dxAt(model.first) * cell : 0), footY = oy + (model.last + 1) * cell;
      // Swirl: in the air it turns once all the way round; the ornaments and lights go round with it
      var spinE = 0;
      if (model.key === '2' && !reduce && hp.u !== undefined && cv === api.canvas) { var sk = Math.max(0, Math.min(1, (hp.u - 0.22) / 0.46)); spinE = sk * sk * (3 - 2 * sk); }
      var spinA = spinE * Math.PI * 2; if (cv === api.canvas) { phi += spinA - spinLast; spinLast = spinA; }
      var spinS = 0.72 + 0.28 * Math.abs(Math.cos(spinA));   // never mirrored (its tiers are not symmetric, a mirror would peek out beside the ornaments): it narrows a little, the ornaments carry the turn   // a cone looks round from every side: it narrows a little, never to a sliver
      function hopOn() { ctx.save(); ctx.translate(footX, footY + hp.y * model.rows * cell); ctx.scale(hp.sx, hp.sy); ctx.translate(-footX, -footY); }
      var revOn = !reduce && buildNow < REV0 + REVD + 0.05, revY = 0;
      if (revOn) {                                                      // only what the rising light has passed is there
        var revTop = oy + model.first * cell - cell * 3, revBot = footY + cell * 4;
        revY = revBot - (revBot - revTop) * revealE();
        ctx.save(); ctx.beginPath(); ctx.rect(0, revY, cv.width, cv.height); ctx.clip();
      }
      var pvP = cv !== api.canvas ? api.pvPart : null;                 // a chip preview drawn in layers: only this part
      if (flat && !(pvP && !pvP.base)) drawBase('back', ox, oy, cell);
      hopOn();
      if (api.lights && buildNow > 1.55) drawLights(-1, ox, oy, cell, time);   // the back of the garland, behind the tree
      curSpec = lay ? tierSpec('L') : tierSpec(model.key, cv !== api.canvas);
      if (spinS !== 1) { ctx.translate(footX, 0); ctx.scale(spinS, 1); ctx.translate(-footX, 0); }   // the tiers turn edge-on and round
      if (!(curSpec && drawLayers(curSpec, ox, oy, treeW, model.rows * cell, time))) { curSpec = null; if (flat && !lay) drawFlatSpin(model.key, ox, oy, treeW, model.rows * cell); }
      ctx.restore();
      if (flat && !(pvP && !pvP.base)) drawBase('front', ox, oy, cell);
      hopOn();
      api.hits = []; var front = [];                                   // front: ornaments facing us, any of which may fall off on a landing
      var fct = api.sizeFactor;
      var fullOn = api.full;                                            // (the wild tree starts full, but Remove all still works)
      if (fullOn && ornImg.length && model.full) {
        var vis = [];
        // side ones first, then the ones facing us in a fixed random order: nothing swaps places down the middle as the tree turns
        var wildT = isWild();
        for (i = 0; i < model.full.length; i++) { p = model.full[i]; if (api.fullOut[p.idx]) continue; ang = p.a + phi; c = Math.cos(ang); if (c > -0.2) vis.push([c, p, c < 0.25 ? c - 2 : p.ord]); }
        vis.sort(function (u, v) { return u[2] - v[2]; });
        var fw0 = 0.085 * treeW * fct * (isGlobe() ? 1.25 : 1);   // the same size as on Pirouette (bigger only inside the little globe)
        for (i = 0; i < vis.length; i++) {
          c = vis[i][0]; p = vis[i][1];
          var fim = ornImg[p.slot % ornImg.length], fw = fw0 * p.sz * (0.8 + 0.2 * Math.max(0, c)), fh = fw * fim.height / fim.width;
          var pk = popS && popS.idx === p.idx ? popScale(time - popS.t0) : 1;   // Popcorn: this one is popping
          if (pk !== 1) { fw *= pk; fh *= pk; }
          var ok0 = ornK(p.j / model.rows); if (ok0 < 1) { if (ok0 <= 0) continue; fw *= ok0; fh *= ok0; }
          q = warp(ox + surfX(p.cx, p.r, p.a, p.a + phi, p.jr) * cell, oy + p.j * cell + (reduce ? 0 : Math.sin(time * 1.6 + p.ph) * cell * 0.25));
          x = q.x; y = q.y;
          ctx.globalAlpha = Math.min(1, (c + 0.2) * 2.5);
          ctx.save(); ctx.translate(x, y); ctx.rotate(q.rot + p.rot + (reduce ? 0 : Math.sin(time * 1.2 + p.ph) * 0.08));
          if (fw > 0.5) ctx.drawImage(fim, -fw / 2, -fh / 2, fw, fh);
          ctx.restore();
          if (pk !== 1 && !popS.done && time - popS.t0 >= 0.16) { popS.done = true; burst(x, y, fw0, 'pop'); }
          if (pk !== 1) continue;
          if (c > 0.6) front.push([fim, x, y, fw, fh]);
          if (c > 0.3) api.hits.push({ full: p.idx, slot: p.slot, im: fim, x: x, y: y, w: fw, h: fh, r: fw * 0.45 });   // can be clicked off the tree
        }
        ctx.globalAlpha = 1;
        if (wildT && !reduce && cv === api.canvas && buildNow > 3 && time > nextPop && (!popS || time - popS.t0 > 1)) {   // Popcorn: now and then a kernel pops
          var cand = vis.filter(function (v) { return v[0] > 0.55; });
          if (cand.length) { popS = { idx: cand[(Math.random() * cand.length) | 0][1].idx, t0: time, done: false }; nextPop = time + 0.8 + Math.random() * 1.2; }
        }
      }
      if (api.baubles && !fullOn && ornImg.length) {
        for (i = 0; i < model.orns.length; i++) {
          p = model.orns[i]; ang = p.a + phi; c = Math.cos(ang); if (c < 0.08) continue;
          var im = ornImg[p.slot % ornImg.length], w = p.size * fct * treeW * (0.82 + 0.18 * c) * Math.max(0, ornK(p.j / model.rows)), h = w * im.height / im.width;
          if (w <= 0) continue;
          q = warp(ox + surfX(p.cx, p.r, p.a, ang, p.j) * cell, oy + p.j * cell + (reduce ? 0 : Math.sin(time * 1.3 + p.ph) * cell * 0.7));
          x = q.x; y = q.y;
          ctx.globalAlpha = Math.min(1, (c - 0.08) * 5);
          ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
          if (c > 0.3) { api.hits.push({ auto: i, x: x, y: y, r: Math.max(w * 0.55, cell * 1.5) }); front.push([im, x, y, w, h]); }
        }
        ctx.globalAlpha = 1;
      }
      // ornaments the person dragged onto the tree
      state.placed.forEach(function (o, idx) {
        var im = placedImg(o.k), g = ringAt(o.fy); if (!im || !g) return;
        var an = o.a + phi, cc = Math.cos(an); if (cc < 0.08) return;
        var w = (fullOn ? 0.085 * api.sizeFactor * (isGlobe() ? 1.25 : 1) : OSZ.m.w) * treeW * (0.82 + 0.18 * cc) * Math.max(0, ornK(o.fy)), h = w * im.height / im.width;   // on a full tree: the same size as the rest
        if (w <= 0) return;
        var px = ox + surfX(g.cx, g.r * 1.03, o.a, an, g.j) * cell;
        var py = oy + (g.j + 0.5) * cell + (reduce ? 0 : Math.sin(time * 1.3 + idx) * cell * 0.5);
        var wq = warp(px, py); px = wq.x; py = wq.y;
        ctx.globalAlpha = Math.min(1, (cc - 0.08) * 5);
        ctx.drawImage(im, px - w / 2, py - h / 2, w, h);
        if (cc > 0.3) { api.hits.push({ idx: idx, x: px, y: py, r: Math.max(w * 0.55, cell * 1.5), im: im, w: w, h: h }); front.push([im, px, py, w, h]); }
      });
      ctx.globalAlpha = 1;
      if (api.lights && buildNow > 1.55) drawLights(1, ox, oy, cell, time);    // the front of the garland, over the ornaments
      if (revOn) {
        ctx.restore();
        if (buildNow > REV0) {                                          // the light itself: a thin lilac line with a soft glow under it
          var fade = Math.min(1, (REV0 + REVD + 0.05 - buildNow) / 0.25), lx0 = ox - treeW * 0.05, lw = treeW * 1.1;
          ctx.save(); ctx.globalAlpha = fade;
          var lg = ctx.createLinearGradient(lx0, 0, lx0 + lw, 0); lg.addColorStop(0, 'rgba(156,125,255,0)'); lg.addColorStop(0.5, 'rgba(156,125,255,.3)'); lg.addColorStop(1, 'rgba(156,125,255,0)');
          ctx.fillStyle = lg;                                           // soft glow under the line, fading down and out to the sides
          for (var gi = 0; gi < 8; gi++) { ctx.globalAlpha = fade * (1 - gi / 8) * 0.35; ctx.fillRect(lx0, revY + gi * cell * 0.6, lw, cell * 0.6); }
          ctx.globalAlpha = fade;
          var ln = ctx.createLinearGradient(lx0, 0, lx0 + lw, 0); ln.addColorStop(0, 'rgba(201,182,255,0)'); ln.addColorStop(0.25, '#C9B6FF'); ln.addColorStop(0.5, '#FFFFFF'); ln.addColorStop(0.75, '#C9B6FF'); ln.addColorStop(1, 'rgba(201,182,255,0)');
          ctx.fillStyle = ln; ctx.fillRect(lx0, revY - cell * 0.12, lw, cell * 0.24);
          ctx.restore();
        }
      }
      // the star on the tip: dim until the comet reaches it, then it flares up and keeps shining
      var tip = model.ring[model.first];
      if (tip && !(pvP && !pvP.star)) {
        var tx = ox + (tip[0] + (flat ? dxAt(model.first) : 0)) * cell, ty = oy + (model.first + 1.2) * cell;
        var tq = warp(tx, ty), R = treeW * 0.068;
        var now = performance.now(), on2 = api.starLit && api.starLit > (api.starOff || 0);
        var lit = reduce ? 1 : on2 ? Math.min(1, (now - api.starLit) / 200) : api.starOff ? Math.max(0, 1 - (now - api.starOff) / 700) : 0;   // fades out as the comet sets off, back on when it arrives
        var flare = (!reduce && on2) ? Math.max(0, 1 - (now - api.starLit) / 1600) : 0;
        flare = flare * flare;
        var tw2 = reduce ? 1 : 0.85 + 0.15 * Math.sin(time * 2.4);
        ctx.save(); ctx.translate(tq.x, tq.y - R * 0.35); ctx.rotate(tq.rot);   // sits on the tip and moves with it
        if (lit > 0) {
          var gs = R * (3.2 + flare * 14) * tw2;
          ctx.globalAlpha = lit * (0.55 + flare * 0.45);
          ctx.drawImage(sprite('#FFE9B8'), -gs / 2, -gs / 2, gs, gs);
          if (flare > 0) {                                                 // the moment it lights: a burst of thin rays
            ctx.strokeStyle = 'rgba(255,246,226,' + flare + ')'; ctx.lineWidth = Math.max(1, R * 0.06);
            for (var ri = 0; ri < 12; ri++) {
              var ra = ri * Math.PI / 6 + 0.26, rl = R * (1.4 + (1 - flare) * 7) * (ri % 2 ? 0.6 : 1);
              ctx.beginPath(); ctx.moveTo(Math.cos(ra) * R * 1.1, Math.sin(ra) * R * 1.1); ctx.lineTo(Math.cos(ra) * rl, Math.sin(ra) * rl); ctx.stroke();
            }
          }
        }
        var stk = bK(1.45, 0.5); ctx.scale((1 + flare * 0.7) * stk, (1 + flare * 0.7) * stk);                       // the star pops as it lights
        if (starImg) {                                                     // the Figma star (zvezda.svg)
          var sw = R * 1.8;
          ctx.globalAlpha = 1;                                           // always fully opaque
          ctx.drawImage(starImg, -sw / 2, -sw / 2, sw, sw);
        }
        ctx.restore(); ctx.globalAlpha = 1;
      }
      ctx.restore();                                                    // end of the hop
      if (cv === api.canvas) { lastGround = { footY: footY, cell: cell, treeW: treeW }; }
      if (cv === api.canvas) {                                          // not in the little previews
      // on landing, now and then an ornament shakes loose, drops into the snow and melts away
      var landed = hp.u !== undefined && hp.u >= 0.68 && !(lastHopU >= 0.68 && lastHopU < 1);
      lastHopU = hp.u === undefined ? -1 : hp.u;
      var nd = landed && buildNow > 3 ? 1 : 0;                                          // one shakes loose each time
      if (nd || time - wildDropT > (isGlobe() ? 1.3 + Math.random() * 1 : isWild() ? 0.7 + Math.random() * 0.6 : 3 + Math.random() * 2)) { if (time - wildDropT > (isWild() ? 0.5 : 0.8) && buildNow > 3) nd = 1; wildDropT = time; }   // one at a time, between hops too: every 3-5 s, Popcorn every 1.3-2.2 s
      if (landed && burstN) { nd = burstN; burstN = 0; }                // a click: it throws a handful
      if (gStorm && buildNow > 3 && time - stormDropT > 0.28) { nd = Math.max(nd, 1); stormDropT = time; }
      var spinFling = spinE > 0.12 && spinE < 0.88;                    // Pirouette: as it whirls, ornaments fly off to the side
      if (spinFling && time - stormDropT > 0.16 && Math.random() < 0.6) { nd = Math.max(nd, 1); stormDropT = time; }   // holding the globe's button: ornaments keep flying off
      if (nd && front.length && !reduce) {
        for (var di = 0; di < nd; di++) {
          var upper = front.filter(function (f) { return spinFling ? Math.abs(f[1] - footX) > treeW * 0.18 : f[2] < footY - model.rows * cell * 0.4; });   // from the upper part of the tree (spinning: from its sides)
          var pool = upper.length ? upper : front;
          var seen = new Map(); drops.forEach(function (d) { if (!d.gone && !d.away) seen.set(d.im, (seen.get(d.im) || 0) + 1); });
          var fewest = Math.min.apply(null, pool.map(function (f) { return seen.get(f[0]) || 0; }));
          pool = pool.filter(function (f) { return (seen.get(f[0]) || 0) === fewest; });   // not a heap of the same ornament on the ground
          var src = pool[(Math.random() * pool.length) | 0];
          var side = src[1] < footX ? -1 : 1;                                // flung out to its own side
          // fling it sideways, but only as far as it can go and still land whole inside the tree's canvas
          var vy0 = -treeW * (spinFling ? 0.12 + Math.random() * 0.12 : 0.35 + Math.random() * 0.2), gD = treeW * 2.4, gy = footY - cell * 1.2 - src[4] * 0.3;
          var tl = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * gD * Math.max(0, gy - src[2]))) / gD;
          var room = side < 0 ? src[1] - src[3] * 0.8 : cv.width - src[1] - src[3] * 0.8;
          var txD = pickLanding(src[1], src[3]);                                // a free spot of its own, so they do not pile up
          var awayD = !isGlobe() && (spinFling ? Math.random() < 0.4 : src[2] < footY - model.rows * cell * 0.65 && Math.random() < 0.35);   // now and then one from high up flies off the screen
          if (awayD) { txD = side < 0 ? dropB.lo - treeW * 0.6 : dropB.hi + treeW * 0.6; landFront = null; }
          var vxD = aimAt(src[1], src[2], txD, vy0, src[4], footY - cell), frD = landFront;
          drops.push({ im: src[0], x: src[1], y: src[2], w: src[3], h: src[4], vx: vxD, vy: vy0, tx: txD, off: isGlobe() ? globeOff : snowTop ? (Math.random() - 0.5) * snowTop.h * 1.1 : 0,
            rot: 0, vr: side * (4 + Math.random() * 5), ground: footY - cell * (0.5 + Math.random() * 1.5), t: time, rest: 0, away: awayD, front: frD });
        }
      }
      var dtD = Math.min(0.05, Math.max(0, time - (lastDropT || time))); lastDropT = time;
      dropFrame();
      var gOn0 = isGlobe(), busy = drops.length || parts.length;
      if (busy || dropDirty) { dropCtx.setTransform(1, 0, 0, 1, 0, 0); dropCtx.clearRect(0, 0, dropCv.width, dropCv.height); }
      dropDirty = !!busy;
      var dk = dropB.dpr * dropB.s;
      dropCtx.setTransform(dk, 0, 0, dk, dropB.dpr * dropB.r.left, dropB.dpr * dropB.r.top);
      dropCtx.imageSmoothingEnabled = true;
      treeWLast = treeW; gTop = oy - treeW * 0.22;
      var gOn = gOn0; drawGlobe(time, dtD, gOn); gOn = gOn && globeG;
      if (gOn) drops.sort(function (a, b) { return a.y - b.y; });      // the ones further back are drawn first
      if (gOn) { dropCtx.save(); dropCtx.beginPath(); dropCtx.arc(globeG.cx, globeG.cy, globeG.R - 2, 0, Math.PI * 2); dropCtx.clip(); }
      drops = drops.filter(function (d) {
        if (!d.rest) {
          d.vy += treeW * 2.4 * dtD; d.x += d.vx * dtD; d.y += d.vy * dtD; d.rot += d.vr * dtD;
          if (d.away) { if (d.x < dropB.lo - d.w || d.x > dropB.hi + d.w) return false; }   // flown off: gone
          else d.x = Math.max(dropB.lo + d.w * 0.75, Math.min(dropB.hi - d.w * 0.75, d.x));   // stays on screen, never under the panel
          if (globeG && isGlobe()) { var gl = globeG.R * 0.8 - d.w / 2; if (Math.abs(d.x - globeG.cx) > gl) { d.x = globeG.cx + Math.sign(d.x - globeG.cx) * gl; d.vx *= -0.4; } }
          var gnd = d.front || groundAt(d.x, d.ground, d.off);
          if (d.y + d.h * 0.3 >= gnd) {
            d.y = gnd - d.h * 0.3;
            if (Math.abs(d.vy) > treeW * 0.09) {                          // bounces, each time lower, tumbling a bit
              d.vy *= -0.42; d.vx = d.vx * 0.35 + (Math.random() - 0.5) * treeW * 0.04; d.vr = d.vr * 0.6 + (Math.random() - 0.5) * 4;
            } else {                                                       // then rolls to a stop and stays there
              d.vy = 0; d.vx *= Math.pow(0.02, dtD); d.vr *= Math.pow(0.02, dtD);
              if (Math.abs(d.vx) < treeW * 0.01) d.rest = time;
            }
          }
        }
        if (d.gone) { dropCtx.globalAlpha = Math.max(0, 1 - (time - d.gone) / 0.8); if (dropCtx.globalAlpha <= 0) return false; }
        dropCtx.save(); dropCtx.translate(d.x, d.y); dropCtx.rotate(d.rot);
        dropCtx.drawImage(d.im, -d.w / 2, -d.h / 2, d.w, d.h); dropCtx.restore(); dropCtx.globalAlpha = 1;
        return true;
      });
      dropCtx.globalAlpha = 1;
      if (gOn) dropCtx.restore();
      parts = parts.filter(function (q) {                               // sparks of popping kernels, confetti from the snow
        var age = time - q.t0; if (age > q.life || age < 0) return false;
        q.vy += q.g * dtD; q.vx *= Math.pow(q.drag, dtD); q.vy *= Math.pow(q.drag, dtD);
        q.x += q.vx * dtD; q.y += q.vy * dtD; q.rot += q.vr * dtD;
        dropCtx.globalAlpha = Math.min(1, (q.life - age) / 0.35);
        dropCtx.fillStyle = q.col;
        if (q.kind === 'conf') { dropCtx.save(); dropCtx.translate(q.x, q.y); dropCtx.rotate(q.rot); dropCtx.scale(1, Math.cos(q.rot * 1.7)); dropCtx.fillRect(-q.s, -q.s * 0.5, q.s * 2, q.s); dropCtx.restore(); }
        else { dropCtx.beginPath(); dropCtx.arc(q.x, q.y, q.s * (1 - age / q.life * 0.6), 0, Math.PI * 2); dropCtx.fill(); }
        return true;
      });
      dropCtx.globalAlpha = 1;
      var live = drops.filter(function (d) { return !d.gone; }).sort(function (a, b) { return a.t - b.t; });           // only a few lie by the tree: the oldest melt away
      for (var dg = 0; dg < live.length - (isGlobe() ? 40 : 14); dg++) live[dg].gone = time;
      ctx.globalAlpha = 1;
      }
    }
    // ---- the snow globe (tree 5): inside of the glass behind the tree, glass and base in front of it
    var gShift = 0, globeG = null, gBack = document.createElement('canvas'), gFront = document.createElement('canvas'), gbx = gBack.getContext('2d'), gfx = gFront.getContext('2d');
    gBack.className = 'globe-layer globe-back'; gFront.className = 'globe-layer globe-front';
    gBack.setAttribute('aria-hidden', 'true'); gFront.setAttribute('aria-hidden', 'true');
    wrap.parentNode.insertBefore(gBack, wrap); wrap.parentNode.appendChild(gFront);
    var gBtn = document.createElement('button'); gBtn.type = 'button'; gBtn.className = 'globe-btn'; gBtn.setAttribute('aria-label', 'Shake the snow globe'); gBtn.hidden = true;
    wrap.parentNode.appendChild(gBtn);
    var gHint = document.createElement('button'); gHint.type = 'button'; gHint.className = 'globe-hint'; gHint.textContent = 'Tap or hold to shake'; gHint.hidden = true;
    wrap.parentNode.appendChild(gHint);
    gHint.addEventListener('click', function () { if (heldLong) { heldLong = false; return; } gBtn.click(); });
    var stormBurst = false, gStormOrn = [], gStorm = false, stormT0 = 0, stormDropT = 0, holdTimer = 0, heldLong = false;
    function stormOn() { heldLong = true; gStorm = true; stormT0 = performance.now() / 1000; gShakeReq = true; stormBurst = true; gHint.classList.add('used'); document.body.classList.add('globe-storm'); }
    function stormOff() { clearTimeout(holdTimer); if (gStorm) { gStorm = false; document.body.classList.remove('globe-storm'); } }
    [gBtn, gHint].forEach(function (el) {
      el.addEventListener('pointerdown', function (e) { heldLong = false; clearTimeout(holdTimer); holdTimer = setTimeout(stormOn, 150);
        try { el.setPointerCapture(e.pointerId); } catch (x) {} });      // the finger stays with the button: holding keeps the storm going
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { el.addEventListener(ev, stormOff); });
      el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') stormOff(); });
    });
    gBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    gBtn.addEventListener('click', function () {
      if (heldLong) { heldLong = false; return; }                     // a long hold already did its storm
      gShakeReq = true; gHint.classList.add('used');
      document.body.classList.remove('globe-shake'); void document.body.offsetWidth; document.body.classList.add('globe-shake');
      setTimeout(function () { document.body.classList.remove('globe-shake'); }, 800);
    });
    var gHaze = 0, gSnow = [], gFlakes = [], gShakeReq = false, gStreaks = [], gTop = 0, treeWLast = 1;
    (function () { var sd = 5; function r() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
      for (var i = 0; i < 160; i++) { var a = r() * Math.PI * 2; gStreaks.push({ a: a, d: 0.3 + r() * 0.62, l: 0.015 + r() * 0.06, hue: (a * 360 / Math.PI + r() * 60) % 360, al: 0.2 + r() * 0.45, w: 0.6 + r() }); } })();
    api.globeInfo = function () { var G = globeG; return { G: G, back: gBack, front: gFront, drops: dropCv, B: dropB, btn: G && { x: G.cx, y: G.bt + G.R * 0.155, w: G.R * 0.23, h: G.R * 0.17 } }; };
    api.shakeGlobe = function () { gBtn.click(); };
    api.stormGlobe = function (on) { if (on) { stormOn(); document.body.classList.remove('globe-storm'); } else stormOff(); heldLong = false; };   // no CSS shake: the video must not move   // the video: a whirl, no shake
    function globeGeo() {
      var s0 = snowTop; if (!s0) return null;
      var F = s0.by + s0.h * 0.55, R = Math.max(s0.w * 1.08, (F - gTop) / 1.58);
      return { cx: s0.cx, cy: F - 0.6 * R, R: R, F: F, bt: F + R * 0.12 };   // bt: top of the base, which hides the bottom of the glass
    }
    function glassClip(c, G, r) { c.beginPath(); c.arc(G.cx, G.cy, r, 0, Math.PI * 2); c.clip(); c.beginPath(); c.rect(G.cx - G.R * 2, G.cy - G.R * 2, G.R * 4, G.bt - (G.cy - G.R * 2)); c.clip(); }
    function rr(c, x0, y0, w0, h0, r0) { c.beginPath(); if (c.roundRect) c.roundRect(x0, y0, w0, h0, r0); else c.rect(x0, y0, w0, h0); }
    // the parts of the globe that do not move are drawn once into these and only copied each frame
    var gCache = { key: '', back: document.createElement('canvas'), front: document.createElement('canvas'), plate: document.createElement('canvas'), glow: null }, gBtnKey = '', gWasOn = true;
    function globeStatic(G, dk, ox0, oy0, W2, H2) {
      var cx = G.cx, cy = G.cy, R = G.R, g, i;
      [gCache.back, gCache.front, gCache.plate].forEach(function (c) { c.width = W2; c.height = H2; c.getContext('2d').setTransform(dk, 0, 0, dk, ox0, oy0); });
      var b = gCache.back.getContext('2d'), f = gCache.front.getContext('2d');
      b.save(); glassClip(b, G, R);
      g = b.createRadialGradient(cx, cy - R * 0.1, R * 0.05, cx, cy, R); g.addColorStop(0, 'rgba(22,38,78,.96)'); g.addColorStop(0.6, 'rgba(11,21,46,.95)'); g.addColorStop(1, 'rgba(4,9,22,.96)');   // bluish glass
      b.fillStyle = g; b.fillRect(cx - R, cy - R, R * 2, R * 2);
      g = b.createRadialGradient(cx, cy - R * 0.15, 0, cx, cy - R * 0.15, R * 0.8); g.addColorStop(0, 'rgba(170,205,255,.28)'); g.addColorStop(1, 'rgba(170,205,255,0)');
      b.fillStyle = g; b.fillRect(cx - R, cy - R, R * 2, R * 2);
      g = b.createLinearGradient(0, G.F - R * 0.12, 0, cy + R); g.addColorStop(0, '#F4F5EF'); g.addColorStop(1, '#B9BCCB');   // the snow floor
      b.fillStyle = g; b.beginPath(); b.moveTo(cx - R, G.F + R * 0.02);
      b.bezierCurveTo(cx - R * 0.55, G.F - R * 0.1, cx + R * 0.55, G.F - R * 0.1, cx + R, G.F + R * 0.02); b.lineTo(cx + R, cy + R); b.lineTo(cx - R, cy + R); b.fill();
      b.restore();
      f.save(); glassClip(f, G, R - 1);                                 // the glass: a faint blue tint, darker at the edge, no glare
      f.fillStyle = 'rgba(120,170,255,.05)'; f.fillRect(cx - R, cy - R, R * 2, R * 2);
      g = f.createRadialGradient(cx, cy, R * 0.72, cx, cy, R); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(6,14,32,.4)');
      f.fillStyle = g; f.fillRect(cx - R, cy - R, R * 2, R * 2);
      f.restore();
      f.save(); f.beginPath(); f.rect(cx - R * 2, cy - R * 2, R * 4, G.bt - (cy - R * 2)); f.clip();
      f.strokeStyle = 'rgba(150,190,255,.6)'; f.lineWidth = Math.max(1, R * 0.0035);   // a thin cool rim
      f.beginPath(); f.arc(cx, cy, R - 1, 0, Math.PI * 2); f.stroke();
      f.restore();
      // the base, seen straight from the front: lilac metal, no ribs
      var bt = G.bt, tw = Math.sqrt(Math.max(0, R * R - (bt - cy) * (bt - cy))) + R * 0.03, bh = R * 0.28, bw = tw * 1.07, cr = R * 0.035;
      f.beginPath(); f.moveTo(cx - tw, bt); f.lineTo(cx + tw, bt);
      f.lineTo(cx + bw - cr * 0.3, bt + bh - cr); f.quadraticCurveTo(cx + bw, bt + bh, cx + bw - cr, bt + bh);
      f.lineTo(cx - bw + cr, bt + bh); f.quadraticCurveTo(cx - bw, bt + bh, cx - bw + cr * 0.3, bt + bh - cr); f.closePath();
      f.save(); f.clip();
      g = f.createLinearGradient(cx - bw, 0, cx + bw, 0);                // lilac metal, lit across
      ['#7a66be', '#9d88ec', '#b3a1f6', '#a18cf0', '#8d76e2', '#9a84ea', '#ac99f3', '#7a66be'].forEach(function (c, k, arr) { g.addColorStop(k / (arr.length - 1), c); });
      f.fillStyle = g; f.fillRect(cx - bw, bt, bw * 2, bh);
      g = f.createLinearGradient(0, bt, 0, bt + bh); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(0.3, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)');
      f.fillStyle = g; f.fillRect(cx - bw, bt, bw * 2, bh); f.restore();
      f.strokeStyle = 'rgba(255,255,255,.55)'; f.lineWidth = Math.max(1, R * 0.006);   // a thin light edge along the top
      f.beginPath(); f.moveTo(cx - tw, bt); f.lineTo(cx + tw, bt); f.stroke();
      f = gCache.plate.getContext('2d');
      var bt = G.bt, pw = R * 0.23, ph = R * 0.17, px0 = cx - pw / 2, py0 = bt + R * 0.07;
      g = f.createLinearGradient(0, py0, 0, py0 + ph); g.addColorStop(0, '#B59EFF'); g.addColorStop(1, '#7F5FE6'); f.fillStyle = g;
      f.beginPath(); if (f.roundRect) f.roundRect(px0, py0, pw, ph, R * 0.04); else f.rect(px0, py0, pw, ph); f.fill();
      if (logoImg) { var lw2 = pw * 0.62, lh2 = lw2 * logoImg.height / logoImg.width; f.drawImage(logoImg, cx - lw2 / 2, py0 + ph / 2 - lh2 / 2, lw2, lh2); }
      // a glass bezel and a soft ring that breathes out, so it reads as a button
      var bz = R * 0.022, rx0 = px0 - bz, ry0 = py0 - bz, rw0 = pw + bz * 2, rh0 = ph + bz * 2, rad = R * 0.055;
      g = f.createLinearGradient(0, ry0, 0, ry0 + rh0); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.45, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(201,182,255,.55)');
      f.strokeStyle = g; f.lineWidth = Math.max(1.2, R * 0.012); rr(f, rx0, ry0, rw0, rh0, rad); f.stroke();
      f.save(); rr(f, px0, py0, pw, ph, R * 0.04); f.clip();
      g = f.createLinearGradient(0, py0, 0, py0 + ph * 0.55); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      f.fillStyle = g; f.beginPath(); f.ellipse(cx, py0, pw * 0.62, ph * 0.5, 0, 0, Math.PI * 2); f.fill(); f.restore();
      // the soft lilac glow under the plate, as a sprite: faded in and out instead of a live shadow blur
      var gw = Math.ceil(pw * dk + R * 0.6 * dk), gh = Math.ceil(ph * dk + R * 0.6 * dk), gc = gCache.glow = document.createElement('canvas');
      gc.width = Math.max(1, gw); gc.height = Math.max(1, gh);
      var gx = gc.getContext('2d'); gx.shadowColor = 'rgba(156,125,255,.9)'; gx.shadowBlur = R * 0.12 * dk; gx.shadowOffsetX = gw * 2;
      gx.fillStyle = '#000'; rr(gx, (gw - pw * dk) / 2 - gw * 2, (gh - ph * dk) / 2, pw * dk, ph * dk, R * 0.04 * dk); gx.fill();
      gCache.glowAt = { x: px0 - (gw / dk - pw) / 2, y: py0 - (gh / dk - ph) / 2, w: gw / dk, h: gh / dk };
    }
    function drawGlobe(time, dt, on) {
      var dpr2 = dropB.dpr, W2 = dropCv.width, H2 = dropCv.height;
      var G = globeG = on ? globeGeo() : null;
      if (!on || !G) {                                                  // off: clear once, then leave the layers alone
        if (gWasOn) { gWasOn = false; gBtn.hidden = true; gHint.hidden = true; gBack.width = gBack.height = gFront.width = gFront.height = 1; gCache.key = ''; }
        return;
      }
      gWasOn = true; gBtn.hidden = false; gHint.hidden = false;
      var gsh = Math.round((G.cx - cv.width / 2) * dropB.s);            // the globe sits on the drift's centre, a little right of the tree picture's: shift it back
      if (gsh !== gShift) { gShift = gsh; wrap.style.setProperty('--gshift', gsh + 'px'); }
      [gBack, gFront].forEach(function (c) { if (c.width !== W2 || c.height !== H2) { c.width = W2; c.height = H2; } });
      gbx.setTransform(1, 0, 0, 1, 0, 0); gbx.clearRect(0, 0, W2, H2); gfx.setTransform(1, 0, 0, 1, 0, 0); gfx.clearRect(0, 0, W2, H2);
      var dk = dpr2 * dropB.s, cx = G.cx, cy = G.cy, R = G.R, g, i, ox0 = dpr2 * dropB.r.left, oy0 = dpr2 * dropB.r.top;
      var key = [W2, H2, dk.toFixed(4), ox0.toFixed(1), oy0.toFixed(1), cx.toFixed(1), cy.toFixed(1), R.toFixed(1)].join('|');
      if (gCache.key !== key) { gCache.key = key; globeStatic(G, dk, ox0, oy0, W2, H2); }
      gbx.drawImage(gCache.back, 0, 0);
      [gbx, gfx].forEach(function (c) { c.setTransform(dk, 0, 0, dk, ox0, oy0); });
      var b = gbx;
      b.save(); glassClip(b, G, R);
      var px1 = 1 / (dropB.s || 1);                                     // one css pixel, in tree units
      if (!gFlakes.length) for (i = 0; i < 140; i++) gFlakes.push({ u: Math.random() * 2 - 1, v: Math.random(), s: [2, 2, 2, 3, 3, 4][(Math.random() * 6) | 0], a: (0.35 + Math.random() * 0.65) * 0.5, sp: 0.05 + Math.random() * 0.06, sw: 0.01 + Math.random() * 0.02, ph: Math.random() * 6.28, front: i % 2 });
      function flakes(c, front) {                                       // the same fine, faint pixel snow as outside, falling inside the glass
        c.fillStyle = '#E6E8E0';
        gFlakes.forEach(function (q) {
          if (q.front !== front) return;
          var y = cy - R + q.v * 2 * R, x = cx + q.u * R + Math.sin(q.ph + time * 0.9) * q.sw * R;
          if (y > G.bt) return;
          c.globalAlpha = q.a; c.fillRect(Math.round(x / (3 * px1)) * 3 * px1, Math.round(y / (3 * px1)) * 3 * px1, q.s * px1, q.s * px1);
        });
        c.globalAlpha = 1;
      }
      if (!reduce) gFlakes.forEach(function (q) { q.v += q.sp * dt; if (q.v > 1) { q.v = 0; q.u = Math.random() * 2 - 1; } });
      flakes(b, 0);
      b.globalAlpha = 1;
      b.restore();
      // ---- in front: snow inside, the glass, the base
      var f = gfx;
      if (gShakeReq) {                                                  // shaken: the snow whirls up and the fallen ornaments jump
        gShakeReq = false;
        for (i = 0; i < 220; i++) { var a0 = Math.random() * Math.PI * 2, rr0 = Math.sqrt(Math.random()) * R * 0.85;
          gSnow.push({ x: cx + Math.cos(a0) * rr0, y: G.F - Math.random() * R * 0.3, vx: (Math.random() - 0.5) * R * 2.2, vy: -R * (0.6 + Math.random() * 1.4), s: [2, 2, 2, 3, 3, 4][(Math.random() * 6) | 0] / (dropB.s || 1), a: (0.35 + Math.random() * 0.65) * 0.5, px: 1, t0: time, life: 4 + Math.random() * 3 }); }   // the same fine, faint pixel snow as the background
        drops.forEach(function (d) { if (!d.gone) { d.rest = 0; d.vy = -treeWLast * (0.4 + Math.random() * 0.5); d.vx = (Math.random() - 0.5) * treeWLast * 0.8; d.vr = (Math.random() - 0.5) * 12; } });
      }
      if (gStorm && !reduce) {
        var held = time - stormT0, rate = 500;
        if (stormBurst) {                                                // at once: the glass fills with snow and ornaments
          stormBurst = false;
          for (i = 0; i < 450; i++) { var a2 = Math.random() * Math.PI * 2, r2 = Math.sqrt(Math.random()) * R * 0.92;
            gSnow.push({ x: cx + Math.cos(a2) * r2, y: cy + Math.sin(a2) * r2, vx: (Math.random() - 0.5) * R * 2.6, vy: (Math.random() - 0.6) * R * 2.2, s: [2, 2, 3, 3, 4][(Math.random() * 5) | 0] / (dropB.s || 1), a: (0.4 + Math.random() * 0.6) * 0.6, px: 1, t0: time, life: 2 + Math.random() * 3 }); }
          gStormOrn = []; gSnow = gSnow.slice(-200);                      // a fresh storm each hold, never piled on the last one
          if (ornImg.length) for (i = 0; i < 420; i++) { var a3 = Math.random() * Math.PI * 2, r3 = Math.sqrt(Math.random()) * R * 0.9;   // so many the glass is packed full
            gStormOrn.push({ im: ornImg[i % ornImg.length], x: cx + Math.cos(a3) * r3, y: cy + Math.sin(a3) * r3, vx: (Math.random() - 0.5) * R * 1.6, vy: (Math.random() - 0.5) * R * 1.6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, w: treeWLast * (0.09 + Math.random() * 0.07), out: 0 }); }
        }
        for (i = 0; i < rate * dt && gSnow.length < 700; i++) { var a1 = Math.random() * Math.PI * 2, r1 = Math.sqrt(Math.random()) * R * 0.9;
          gSnow.push({ x: cx + Math.cos(a1) * r1, y: cy + Math.sin(a1) * r1, vx: (Math.random() - 0.5) * R * 2.6, vy: (Math.random() - 0.6) * R * 2.2, s: [2, 2, 3, 3, 4][(Math.random() * 5) | 0] / (dropB.s || 1), a: (0.4 + Math.random() * 0.6) * 0.6, px: 1, t0: time, life: 2.5 + Math.random() * 3 }); }
        if (Math.random() < dt * 3) drops.forEach(function (d) { if (!d.gone) { d.rest = 0; d.vy = -treeWLast * (0.5 + Math.random() * 0.7); d.vx = (Math.random() - 0.5) * treeWLast * 1.2; d.vr = (Math.random() - 0.5) * 16; } });
      }
      gHaze += ((gStorm && !reduce ? 0.42 : 0) - gHaze) * Math.min(1, dt * (gStorm ? 6 : 0.8));   // the glass whites over at once while it storms, then clears
      if (gStormOrn.length) {                                           // ornaments whirling in the storm; let go, they sink and fade
        gStormOrn = gStormOrn.filter(function (o) {
          if (gStorm) { var dx = o.x - cx, dy = o.y - cy; o.vx += (-dy * 2.2 - dx * 0.6 + (Math.random() - 0.5) * R * 6) * dt; o.vy += (dx * 2.2 - dy * 0.6 + (Math.random() - 0.5) * R * 6) * dt; }
          else { o.out += dt; o.vy += R * 1.2 * dt; }
          o.vx *= Math.pow(0.4, dt); o.vy *= Math.pow(0.4, dt);
          o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt;
          var dd = Math.hypot(o.x - cx, o.y - cy), lim = R * 0.93; if (dd > lim) { o.x = cx + (o.x - cx) / dd * lim; o.y = cy + (o.y - cy) / dd * lim; o.vx *= -0.5; o.vy *= -0.5; }
          return o.out < 1.4;
        });
      }   // the glass whites over while it storms, then clears
      f.save(); glassClip(f, G, R - 1);
      f.fillStyle = '#F0F0E8';
      gSnow = gSnow.filter(function (q) {
        var age = time - q.t0; if (age > q.life || q.y > G.F + R * 0.05) return false;
        if (!reduce) {
          var drag = Math.pow(0.25, dt); q.vx *= drag; q.vy = q.vy * drag + R * 0.12 * dt;     // slows down, then drifts down gently
          if (q.calm) q.vy = Math.min(q.vy, R * 0.09);
          q.x += (q.vx + Math.sin(time * 1.3 + q.t0 * 7) * R * 0.04) * dt; q.y += q.vy * dt;
        }
        f.globalAlpha = Math.min(1, (q.life - age) / 1.2) * (q.a || 0.85);
        f.fillStyle = q.px ? '#E6E8E0' : '#F0F0E8';
        f.fillRect(q.x, q.y, q.s, q.s);
        return true;
      });
      f.globalAlpha = 1;
      flakes(f, 1);
      if (gHaze > 0.005) { f.fillStyle = 'rgba(236,238,232,' + gHaze.toFixed(3) + ')'; f.fillRect(cx - R, cy - R, R * 2, R * 2); }
      if (gStormOrn.length) { f.save(); glassClip(f, G, R - 1);
        gStormOrn.forEach(function (o) { var hh2 = o.w * o.im.height / o.im.width, cr = Math.cos(o.rot) * dk, sr = Math.sin(o.rot) * dk;
          f.globalAlpha = Math.max(0, 1 - o.out / 1.4); f.setTransform(cr, sr, -sr, cr, ox0 + o.x * dk, oy0 + o.y * dk); f.drawImage(o.im, -o.w / 2, -hh2 / 2, o.w, hh2); });
        f.setTransform(dk, 0, 0, dk, ox0, oy0); f.restore(); }
      f.globalAlpha = 1;
      f.restore();
      f.setTransform(1, 0, 0, 1, 0, 0); f.drawImage(gCache.front, 0, 0); f.setTransform(dk, 0, 0, dk, ox0, oy0);
      var bt = G.bt, pw = R * 0.23, ph = R * 0.17, px0 = cx - pw / 2, py0 = bt + R * 0.07, pulse = 0.85;
      var ga = gCache.glowAt; f.globalAlpha = pulse; f.drawImage(gCache.glow, ga.x, ga.y, ga.w, ga.h); f.globalAlpha = 1;
      f.setTransform(1, 0, 0, 1, 0, 0); f.drawImage(gCache.plate, 0, 0); f.setTransform(dk, 0, 0, dk, ox0, oy0);
      var bz = R * 0.022, rx0 = px0 - bz, ry0 = py0 - bz, rw0 = pw + bz * 2, rh0 = ph + bz * 2, rad = R * 0.055;
      if (f.createConicGradient) {                                       // a light runs around the button's rim, like the one around the panel
        var edge = (reduce ? 60 : time * 60) * Math.PI / 180, cg = f.createConicGradient(edge - Math.PI / 2, cx, ry0 + rh0 / 2);
        [[0, 'rgba(156,125,255,0)'], [200, 'rgba(156,125,255,0)'], [240, 'rgba(156,125,255,.15)'], [300, '#9C7DFF'], [330, '#F6BEFF'], [338, '#FFFFFF'], [346, 'rgba(156,125,255,.6)'], [360, 'rgba(156,125,255,0)']]
          .forEach(function (st) { cg.addColorStop(st[0] / 360, st[1]); });
        f.strokeStyle = cg;
        f.save(); f.globalAlpha = 0.45; f.lineWidth = Math.max(3, R * 0.03); rr(f, rx0, ry0, rw0, rh0, rad); f.stroke(); f.restore();   // its soft glow
        f.lineWidth = Math.max(1.5, R * 0.012); rr(f, rx0, ry0, rw0, rh0, rad); f.stroke();
      }
      var sc2 = dropB.s, rl = dropB.r.left, rt = dropB.r.top;
      var bk2 = [rl + px0 * sc2, rt + py0 * sc2, pw * sc2, ph * sc2].map(function (v) { return v.toFixed(1); }).join();
      if (bk2 !== gBtnKey) { gBtnKey = bk2;
      gHint.style.left = (rl + cx * sc2) + 'px'; gHint.style.top = (rt + (bt + R * 0.28) * sc2 + 10) + 'px';
      gBtn.style.left = (rl + px0 * sc2) + 'px'; gBtn.style.top = (rt + py0 * sc2) + 'px'; gBtn.style.width = (pw * sc2) + 'px'; gBtn.style.height = (ph * sc2) + 'px'; }
    }
    // a popping kernel: swells, bursts, then grows back
    function popScale(u) {
      if (u < 0.16) return 1 + u / 0.16 * 0.7;
      if (u < 0.5) return 0;
      if (u < 0.85) { var k = (u - 0.5) / 0.35, c1 = 1.7; return 1 + (c1 + 1) * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); }
      return 1;
    }
    var POPC = ['#FFFFFF', '#FFF1B8', '#E6DBFF', '#C9B6FF'], CONF = ['#9C7DFF', '#C9B6FF', '#F2B8FF', '#FFFFFF', '#FFE9B8', '#7F5FE6'];
    function burst(x, y, sc, kind) {
      var t0 = lastDropT || 0;
      if (kind === 'pop') {
        for (var k = 0; k < 16; k++) { var a = Math.random() * Math.PI * 2, v = sc * (6 + Math.random() * 8);
          parts.push({ kind: 'spark', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: sc * 10, drag: 0.08, s: sc * (0.09 + Math.random() * 0.08), col: POPC[k % POPC.length], t0: t0, life: 0.45 + Math.random() * 0.25, rot: 0, vr: 0 }); }
      } else {
        parts.push({ kind: 'conf', x: x, y: y, vx: (Math.random() - 0.5) * sc * 0.9, vy: -sc * (0.5 + Math.random() * 0.7), g: sc * 1.6, drag: 0.4, s: sc * (0.018 + Math.random() * 0.014),
          col: CONF[(Math.random() * CONF.length) | 0], t0: t0, life: 1.2 + Math.random() * 0.6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 });
      }
      if (parts.length > 300) parts.splice(0, parts.length - 300);
    }
    var PLACED_SIZE = 0.086, placedCache = {};
    function placedImg(k) {
      if (placedCache[k] !== undefined) return placedCache[k];
      placedCache[k] = null; crisp(ORNS[k].src, function (c) { placedCache[k] = c; });
      return null;
    }
    function ringAt(fy) {
      if (!model) return null;
      var j0 = Math.round(fy * (model.rows - 1));
      for (var dj = 0; dj < 8; dj++) {
        if (model.ring[j0 + dj]) return { j: j0 + dj, cx: model.ring[j0 + dj][0], r: model.ring[j0 + dj][1] };
        if (model.ring[j0 - dj]) return { j: j0 - dj, cx: model.ring[j0 - dj][0], r: model.ring[j0 - dj][1] };
      }
      return null;
    }
    function toCanvas(clientX, clientY) {
      var b = cv.getBoundingClientRect();
      return { x: (clientX - b.left) * cv.width / b.width, y: (clientY - b.top) * cv.height / b.height };
    }
    // where on the tree a screen point lands: height (0..1) and angle on the cone, or null if it misses
    api.spotAt = function (clientX, clientY) {
      if (!model) return null;
      var q = toCanvas(clientX, clientY), m = metrics();
      var j = Math.round((q.y - m.oy) / m.cell - 0.5);
      if (j < 0 || j >= model.rows || !model.ring[j]) return null;
      var fl = model.key === 'L' || (api.look === 'flat' && model.flatImg);
      var cx = model.ring[j][0] + (fl ? dxAt(j) : 0), r = model.ring[j][1] * 1.03 / (fl ? ff(j) : 1), u = ((q.x - m.ox) / m.cell - cx) / r;
      if (Math.abs(u) > 1) return null;
      return { fy: j / (model.rows - 1), a: Math.asin(u) - phi };
    };
    // which ornament is under a screen point (front side only)
    api.placedAt = function (clientX, clientY) {
      var q = toCanvas(clientX, clientY), best = null, bd = 1e9;
      (api.hits || []).forEach(function (h) { var d = Math.hypot(h.x - q.x, h.y - q.y); if (d < h.r && d < bd) { bd = d; best = h; } });
      return best;
    };
    // the automatic ornaments as a list of placed ones, so each can be moved, resized or removed on its own
    api.autoAsPlaced = function () {
      if (!model) return [];
      var keys = ornKeys();
      return model.orns.map(function (p) { return { k: keys[p.slot % keys.length], fy: p.j / (model.rows - 1), a: p.a, s: Math.round(p.size * api.sizeFactor * 100) / 100 }; });
    };
    function frame(t) {
      var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
      if (!reduce && !api.hold) phi += dt * 0.55;   // about 11 s per turn: a cheerful pace (held while a video is made frame by frame: it turns the tree itself)
      if (!api.hiRes) draw(t / 1000);           // while a video records, its own frames draw the tree (once a frame, not twice)
      requestAnimationFrame(frame);
    }
    api.clearDrops = function () { drops = []; };
    api.setTree = function (key, cb) { drops = []; parts = []; popS = null; var bk = api.look === 'digital' ? 'L' : key; build(bk, function (m) { if (m && key === state.tree) { model = m; size(); if (TREES[key] && TREES[key].wild) hopReq = true; if (key === '2') setTimeout(function () { if (state.tree === '2') hopReq = true; }, 2500); } if (cb) cb(); }); };   // Pirouette: a turn a couple of seconds after you pick it
    var ornToken = 0;
    api.setOrnaments = function (list) {
      var token = ++ornToken, imgs = [], left = list.length;
      list.forEach(function (src, i) {
        crisp(src, function (c) { imgs[i] = c; if (--left === 0 && token === ornToken) recolor(imgs.filter(Boolean)); });
      });
    };
    // a new theme: the ornaments that already fell (and those whirling in the globe) take its colours too
    function recolor(next) {
      var old = ornImg; ornImg = next;
      if (!next.length) return;
      var k = 0;
      function swap(o) { var i = old.indexOf(o.im); o.im = next[(i >= 0 ? i : k++) % next.length]; }
      drops.forEach(swap); gStormOrn.forEach(swap);
    }
    api.nudge = function (d) { phi += d; };
    api.setTopper = function (src) { crisp(src, function (c) { if (c) topImg = c; }); };
    // a still picture of a tree exactly as it is drawn here, for the tree chips in the panel
    // throw an ornament off the tree: from where it hung (a click) or from where it was let go (a drag), at that speed
    api.fling = function (im, x, y, w, h, vx, vy, aim) {
      if (!lastGround || !im) return;
      var g = lastGround, tx;
      landFront = null;
      if (aim) { tx = pickLanding(x, w); vx = aimAt(x, y, tx, vy, h, g.footY - g.cell); }   // a click: it lands somewhere free
      var side = vx < 0 ? -1 : 1;
      drops.push({ im: im, x: x, y: y, w: w, h: h, vx: vx, vy: vy, tx: tx, front: landFront, off: isGlobe() ? globeOff : snowTop ? (Math.random() - 0.5) * snowTop.h * 1.1 : 0, rot: 0, vr: side * (5 + Math.random() * 5),
        ground: g.footY - g.cell * (0.5 + Math.random() * 1.5), t: 0, rest: 0 });
    };
    api.toCanvas = function (cx, cy) { return toCanvas(cx, cy); };
    var candyCache = null;                                              // the Candy ornaments, for the Globe chip
    function candyImgs(cb) {
      if (candyCache) return cb(candyCache);
      var ks = themeKeys('2'), out = [], left = ks.length;
      ks.forEach(function (k, i) { crisp(ORNS[k].src, function (c) { out[i] = c; if (--left === 0) { candyCache = out.filter(Boolean); cb(candyCache); } }); });
    }
    api.preview = function (key, hpx, cb) {
      if (TREES[key] && TREES[key].globe && !api.previewCandy) {       // the Globe chip: the Popcorn tree full of Candy ornaments
        return candyImgs(function (imgs) { api.previewCandy = imgs; api.preview(key, hpx, function (u) { api.previewCandy = null; cb(u); }); });
      }
      build(key, function (m) {
        var t = TREES[key], h = hpx, w = h * t.ar;
        var c = document.createElement('canvas');
        c.width = Math.round(w * (1 + PADX * 2)); c.height = Math.round(h * (1 + PADT + PADB));
        if (!m) return;
        var keep = { cv: cv, ctx: ctx, model: model, phi: phi, b: api.baubles, l: api.lights, f: api.full, fo: api.fullOut, oi: ornImg, placed: state.placed };
        cv = c; ctx = c.getContext('2d'); model = m; phi = 0.35; api.lights = false; api.full = false; api.baubles = false; state.placed = [];
        if (api.previewCandy) { api.full = true; api.fullOut = {}; ornImg = api.previewCandy; }
        draw(0, true);
        var px = c.getContext('2d');                       // a little pixel snow in the preview
        if (api.pvPart && !api.pvPart.base) { px = { fillRect: function () {} }; }
        px.fillStyle = 'rgba(230,232,224,.75)';
        for (var f = 0; f < 34; f++) { var q = 2 + (f % 3); px.fillRect(Math.round(Math.random() * c.width), Math.round(Math.random() * c.height), q, q); }
        cv = keep.cv; ctx = keep.ctx; model = keep.model; phi = keep.phi; api.lights = keep.l; api.full = keep.f; api.fullOut = keep.fo; ornImg = keep.oi; api.baubles = keep.b; state.placed = keep.placed;
        cb(c);                                             // the canvas itself goes into the chip: no picture encoding
      });
    };
    // the chip preview in layers (each a picture of the same size), so parts of it can move on their own
    api.previewParts = function (key, hpx, parts, cb) {
      var out = [];
      (function nx(i) { if (i >= parts.length) { api.pvPart = null; return cb(out); } api.pvPart = parts[i]; api.preview(key, hpx, function (u) { out[i] = u; setTimeout(function () { nx(i + 1); }, 16); }); })(0);   // one layer a frame, never all at once
    };
    // where each tier's tip sits in such a preview, in percent: the point it rocks about
    api.tierOrigins = function (key) {
      var sp = SPECS[key]; if (!sp) return [];
      var W = 1 + PADX * 2, Hh = 1 + PADT + PADB, ar = TREES[key].ar;
      return sp.tiers.map(function (tp) { var k = 1 / sp.w; return [(PADX + tp[0] * k) / W * 100, (PADT + tp[1] * k * ar) / Hh * 100]; });
    };
    api.whenTiers = function (key, cb) { var sp = tierSpec(key, true); if (!sp || sp.ready) return cb(); (sp.wait = sp.wait || []).push(cb); };   // the chip previews wait for the tiers
    api.tierCount = function (key) { return SPECS[key] ? SPECS[key].tiers.length : 0; };
    api.resize = size;
    api.canvas = cv;
    api.pad = { x: PADX, t: PADT_MAIN, b: PADB };
    api.drawNow = function () { draw(performance.now() / 1000, true); };
    api.setHiRes = function (px) { api.hiRes = px || 0; if (model) size(); };   // px: how tall the tree is drawn in the video
    window.addEventListener('resize', size);
    requestAnimationFrame(frame);
    return api;
  })();

  var growT;

  // ---- a sparkly comet that spirals up around the tree, in front of it on the near side and behind it on the far side ----
  var orbitBack = $('orbit-back'), orbitFront = $('orbit-front'), orbitRaf = 0;
  var orbiting = false;
  function orbitTree(delay, keepStar) {
    if (reduce || !orbitBack || orbiting || document.body.classList.contains('globe-on')) return;   // one comet at a time; none around the globe
    orbiting = true;
    var head = document.createElement('span'); head.className = 'orbit-head';
    tree.starOff = performance.now() + (delay || 0);                   // the star goes dark until the comet gets there
    var T = 4300, t0 = performance.now() + (delay || 0), last = 0, TURNS = 2;
    function step(now) {
      var k = (now - t0) / T;
      if (k < 0) { orbitRaf = requestAnimationFrame(step); return; }
      if (k >= 1 || document.body.classList.contains('globe-on')) {    // done, or the globe came on: no comet around the globe
        head.remove(); orbiting = false;
        if (k < 1) [orbitBack, orbitFront].forEach(function (l) { l.innerHTML = ''; });
        return;
      }
      if (k >= 0.8 && !(tree.starLit > tree.starOff)) tree.starLit = performance.now();   // the comet reaches the tip: the star lights up
      var r = wrap.getBoundingClientRect();
      // 0-0.8: two turns spiralling up the tree, closing in on the tip at the end; then it carries on straight up and off the screen
      var SP = 0.8, kk = Math.min(1, k / SP);
      var e = (kk * kk + kk) / 2;                                      // starts gently, arrives at the tip at speed (no stop)
      var f = 0.97 - e * 0.95;                                        // from near the foot to the tip
      var th = e * TURNS * Math.PI * 2 + Math.PI / 2;
      var close = Math.max(0, (e - 0.72) / 0.28);                      // last part of the last turn: the orbit tightens onto the tip
      var rad = (r.width * (0.66 * f + 0.16) + 30) * (1 - close * close);
      var x = r.left + r.width / 2 + rad * Math.cos(th), y = r.top + r.height * f + rad * 0.18 * Math.sin(th);
      var depth = Math.sin(th);                                        // > 0: in front of the tree
      if (k > SP) {
        var q = (k - SP) / (1 - SP);
        y -= (y + 80) * (0.55 * q + 0.45 * q * q); x += Math.sin(q * 2.4) * 36; depth = 1;
      }
      var layer = depth > 0 ? orbitFront : orbitBack;
      if (head.parentNode !== layer) layer.appendChild(head);
      var sc = 0.85 + 0.3 * depth;
      head.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + sc.toFixed(2) + ')';
      head.style.opacity = (0.7 + 0.3 * Math.max(0, depth)).toFixed(2);
      if (now - last > 18) {
        last = now;
        for (var si = 0; si < 1; si++) {
        var d = document.createElement('span'); d.className = 'orbit-spark';
        d.style.left = x + 'px'; d.style.top = y + 'px';
        var small = window.innerWidth <= 720, sp = small ? 14 : 24;      // phone: the tree is small, so the trail is finer and paler
        d.style.background = small ? ['#FFFFFF', '#FFFFFF', '#F3E9FF', '#E6DCFF'][(Math.random() * 4) | 0] : ['#FFFFFF', '#F6BEFF', '#9C7DFF', '#CDBEFF'][(Math.random() * 4) | 0];
        d.style.setProperty('--dx', (Math.random() * sp - sp / 2) + 'px'); d.style.setProperty('--dy', (Math.random() * sp - sp / 2) + 'px');
        layer.appendChild(d); (function (n) { setTimeout(function () { n.remove(); }, 1100); })(d);
        }
      }
      orbitRaf = requestAnimationFrame(step);
    }
    orbitRaf = requestAnimationFrame(step);
  }
  function renderTree(animate) {
    var t = TREES[state.tree];
    wrap.style.setProperty('--ar', t.ar);
    if (img.getAttribute('src') !== t.src) img.src = t.src;
    tree.setTree(state.tree);
    renderBaubles();
    if (animate && !reduce) {
      wrap.classList.remove('grow'); void wrap.offsetWidth; wrap.classList.add('grow');
      clearTimeout(growT); growT = setTimeout(function () { wrap.classList.remove('grow'); }, 800);
      orbitTree(300);
    }
  }
  function ornKeys() { return state.orn.length ? state.orn : themeKeys(state.theme); }
  function ornList() { return ornKeys().map(function (k) { return ORNS[k].src; }); }
  function renderBaubles() {
    tree.setOrnaments(ornList());
  }

  // ---- applying the state ----------------------------------------------

  function apply() {
    var pat = PATTERNS[state.grid], bg = BGS[state.bg], light = pat ? pat.light : isLight(bg);
    stage.style.backgroundImage = pat ? 'url(' + pat.src + ')' : '';
    stage.style.backgroundSize = pat ? pat.size : ''; stage.style.backgroundRepeat = pat ? pat.repeat : ''; stage.style.backgroundPosition = pat ? 'center' : '';
    stage.style.setProperty('--bg', bg);
    document.body.classList.toggle('light', light);
    document.documentElement.style.setProperty('--ink', light ? '#262224' : '#FFFFFF');
    var gridC = GRIDS[state.grid];
    document.querySelector('.grid').classList.toggle('off', !gridC);
    if (gridC) document.documentElement.style.setProperty('--grid', rgba(gridC, light ? 0.55 : 0.32));
    var f = FONTS[state.font];
    document.documentElement.style.setProperty('--title-font', f.family);
    document.documentElement.style.setProperty('--title-weight', f.weight);
    greeting.textContent = '';
    titleLines(state.msg || DEFAULT_MSG).forEach(function (l, i) { if (i) greeting.appendChild(document.createElement('br')); greeting.appendChild(document.createTextNode(l)); });
    fitTitle();
    greeting.classList.toggle('glass', state.glass);
    if (tree.look !== state.look) { tree.look = state.look; tree.setTree(state.tree); refreshPreviews(); }
    document.body.classList.toggle('look-layered', state.look === 'digital');
    tree.base = state.base;
    document.body.classList.toggle('base-cube', state.base === 'cube');
    document.body.classList.toggle('globe-on', state.tree === '5' && state.look === 'flat');
    document.querySelectorAll('[data-base]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.base === state.base ? 'true' : 'false'); });
    document.querySelectorAll('[data-tcol]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tcol === state.tcol ? 'true' : 'false'); });
    document.querySelectorAll('[data-look]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.look === state.look ? 'true' : 'false'); });
    var AUTO_PAL = { brown: 'green', black: 'green' };
    var pal = state.tcol === 'green' ? 'green' : state.grid === 'gradient' ? 'brown' : state.grid === 'pleats' ? 'mint' : AUTO_PAL[state.bg] || 'green';
    if (tree.palette !== pal) { tree.palette = pal; if (typeof refreshPreviews === 'function') refreshPreviews(); }
    tree.fullOut = {}; state.fullOut.forEach(function (i) { tree.fullOut[i] = 1; });
    tree.full = state.full; $('orn-full').checked = !!state.full;
    tree.baubles = state.baubles; tree.lights = state.lights; tree.sizeFactor = OSZ[state.osz].factor;
    if ($('osz')) $('osz').value = state.osz;
    document.body.classList.toggle('view', state.view);
    var pnl = document.querySelector('.panel'); if (pnl) pnl.inert = !!state.view;   // behind a received card the panel is only a picture: no focus, no clicks
    if (fx) { fx.snow = state.snow; fx.light = light; fx.grid = gridC; }

    document.querySelectorAll('[data-tree]').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.tree === state.tree ? 'true' : 'false'); });
    document.querySelectorAll('[data-theme]').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.theme === state.theme ? 'true' : 'false'); });
    document.querySelectorAll('.sw').forEach(function (c) { c.setAttribute('aria-pressed', state[c.dataset.field] === c.dataset.key ? 'true' : 'false'); });
    var fcur = $('font-current'), fsel = FONTS[state.font]; fcur.textContent = fsel.name; fcur.style.fontFamily = fsel.family; fcur.style.fontWeight = Math.max(300, fsel.weight);
    document.querySelectorAll('[data-font]').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.font === state.font ? 'true' : 'false'); });
    markSongs();
    buildOrnGrid();
    document.querySelectorAll('.orn').forEach(function (b) { b.setAttribute('aria-pressed', state.orn.indexOf(b.dataset.orn) >= 0 ? 'true' : 'false'); });
    $('orn-none').hidden = !(state.baubles || state.full || state.placed.length);
    $('lights-on').checked = state.lights;
  }

  // up to 24 characters ("Happy New Year, Majooo!") stays on one line and shrinks to fit; a longer title breaks into two lines at the space closest to the middle
  var ONE_LINE = 24;
  function titleLines(msg) {
    if (msg.length <= ONE_LINE || msg.indexOf(' ') < 0) return [msg];
    var mid = msg.length / 2, best = -1;
    for (var i = 0; i < msg.length; i++) if (msg[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    return [msg.slice(0, best), msg.slice(best + 1)];
  }
  // shrink the title until it fits its space (long messages, phones)
  function fitTitle() {
    greeting.style.fontSize = '';
    var msg = state.msg || DEFAULT_MSG;
    if (greeting.childNodes.length === 1 && msg.length > 18 && greeting.scrollWidth > greeting.clientWidth + 1) {   // a long line that does not fit: break it (short ones shrink instead)
      var two = titleLines(msg, true);
      if (two.length > 1) { greeting.textContent = two[0]; greeting.appendChild(document.createElement('br')); greeting.appendChild(document.createTextNode(two[1])); }
    }
    var size = parseFloat(getComputedStyle(greeting).fontSize);
    function lines() { return Math.round(greeting.clientHeight / (size * 1.1)); }
    if (lines() > 1) { size = Math.round(window.innerWidth <= 720 ? Math.min(size * 0.82, 30) : Math.min(size * 0.58, 38)); greeting.style.fontSize = size + 'px'; }   // two lines: smaller (on a phone only a little)
    while ((greeting.scrollWidth > greeting.clientWidth + 1 || lines() > 2) && size > 12) { size -= 1; greeting.style.fontSize = size + 'px'; }
    document.body.classList.toggle('title-2', lines() > 1);       // two lines: the tree moves up a little to make room
  }
  window.addEventListener('resize', fitTitle);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitle);
  window.addEventListener('fontsin', fitTitle);                  // the font stylesheet came in late: fit the title again
  // each tree keeps how it was left: going back to a tree brings back its last ornaments, theme, lights and fill
  var treeMemo = {}, MEMO = ['theme', 'baubles', 'full', 'fullOut', 'lights', 'orn', 'placed'];
  var userPref = { full: state.full, lights: state.lights };          // Fill whole tree and Light bulbs as the user last set them (not as Popcorn turned them on)
  function set(changes) {
    var treeChanged = changes.tree && changes.tree !== state.tree, restore = false;
    if (!treeChanged) { if ('full' in changes) userPref.full = !!changes.full; if ('lights' in changes) userPref.lights = !!changes.lights; }
    if (treeChanged) {
      var mine = { batch: ornBatch }; MEMO.forEach(function (k) { mine[k] = state[k]; }); treeMemo[state.tree] = mine;
      var back = treeMemo[changes.tree];
      if (!back) {                                                      // first time on this tree: it comes decorated as it does by default, not as the last one was
        back = { batch: false, theme: state.theme, baubles: true, full: false, fullOut: [], lights: true, orn: [], placed: randomPlaced(state.theme), fresh: true };
      }
      if (!('theme' in changes) && back.theme !== state.theme) {        // the theme is the user's too: a tree left in another theme comes back in this one
        var fT = themeKeys(back.theme), tT = themeKeys(state.theme), sw = function (k) { var i = fT.indexOf(k); return i < 0 ? k : tT[i]; };
        back = Object.assign({}, back, { theme: state.theme, orn: back.orn.map(sw), placed: withSeed(back.placed.map(function (o) { return Object.assign({}, o, { k: sw(o.k) }); }), back.placed.seed) });
      }
      restore = true; ornBatch = back.batch; MEMO.forEach(function (k) { if (!(k in changes)) changes[k] = back[k]; });
      // Fill whole tree and Light bulbs are the user's: every tree follows what they set. Popcorn always comes full and lit,
      // and leaving it brings back the user's own setting
      if (changes.tree === '4') { changes.full = true; changes.lights = true; changes.baubles = true; }
      else { changes.full = userPref.full; changes.lights = userPref.lights; if (userPref.full) changes.baubles = true; }
    }
    var themeChanged = changes.theme && changes.theme !== state.theme;
    if (themeChanged && !changes.orn) changes.orn = [];               // a theme brings its own ornaments
    if (themeChanged && !changes.placed && state.placed.length) {    // the ornaments already on the tree take the new theme's look
      var from = themeKeys(state.theme), to = themeKeys(changes.theme);
      changes.placed = withSeed(state.placed.map(function (o) { var i = from.indexOf(o.k); return i < 0 ? o : Object.assign({}, o, { k: to[i] }); }), state.placed.seed);   // the same random set, in the new theme
    }
    var ornChanged = !!changes.orn;
    if (!restore && changes.tree && TREES[changes.tree] && changes.tree !== state.tree) {
      if (TREES[changes.tree].crazy) { changes.full = false; if (!state.placed.length) changes.placed = randomPlaced(changes.theme || state.theme); }   // Jelly: random ornaments, like the others
      else if (TREES[changes.tree].wild) { changes.full = true; changes.baubles = true; }   // Popcorn and the Globe come full
    }
    if ((!restore && changes.tree && changes.tree !== state.tree) || (changes.full === true && !state.full && !restore)) changes.fullOut = [];   // a new tree or a fresh fill is complete again
    for (var k in changes) state[k] = changes[k];
    if (treeChanged) {
      if (qr && qr.mode === 'qr') { renderTree(false); qr.toTree(); } else renderTree(true);
    } else if (themeChanged || ornChanged) renderBaubles();
    // while decorating, the comet runs around the tree again
    if (!treeChanged && (themeChanged || ornChanged || 'full' in changes || 'placed' in changes || 'baubles' in changes)) orbitTree(0, true);
    writeURL(); apply();
  }

  // The address bar keeps the editor link; links that are shared carry s=1 (card only).
  function cardURL(shared) {
    var p = new URLSearchParams();
    if (state.tree !== '1') p.set('tree', state.tree);
    if (state.theme !== '2') p.set('theme', state.theme);
    if (state.bg !== 'black') p.set('bg', state.bg);
    if (state.grid !== 'blue') p.set('grid', state.grid);
    if (state.font !== 'poppins') p.set('font', state.font);
    if (!state.baubles) p.set('baubles', '0');
    p.set('full', state.full ? '1' : '0');
    if (state.fullOut.length) p.set('fo', state.fullOut.join('.'));
    if (state.base === 'cube') p.set('base', 'cube');
    if (!state.lights) p.set('lights', '0');
    if (state.orn.length) p.set('orn', state.orn.join('-'));
    if (state.placed.length) {
      var sd = null, mixed = false, have = {};
      state.placed.forEach(function (o) { if (o.sd === undefined) return; if (sd === null) sd = o.sd; else if (o.sd !== sd) mixed = true; have[o.si] = 1; });
      if (sd !== null && !mixed) {                                     // the random set: its seed, which of it was taken off, and what was added
        var all = randomPlaced(state.theme, sd), gone = [];
        all.forEach(function (o) { if (!have[o.si]) gone.push(o.si.toString(36)); });
        p.set('r', sd.toString(36));
        if (gone.length) p.set('x', gone.join('.'));
        var extra = state.placed.filter(function (o) { return o.sd === undefined; });
        if (extra.length) p.set('p', packPlaced(extra));
      } else p.set('p', packPlaced(state.placed));
    }
    if (state.osz !== 'm') p.set('osz', state.osz);
    if (state.tcol === 'green') p.set('tc', 'green');
    if (state.msg) p.set('msg', state.msg);
    if (state.song) p.set('song', state.song);
    if (shared) p.set('s', '1');
    var q = p.toString();
    return location.origin + HOME + (q ? '?' + q : '');
  }
  function writeURL() {
    if (CARD_CODE && state.view) return;                                // a short link stays short in the address bar
    if (window.prewarmShort) prewarmShort();
    try { history.replaceState(null, '', cardURL(state.view)); } catch (e) { /* sandboxed preview */ }
    if (qr) qr.refresh();
  }

  $('lights-on').addEventListener('change', function (e) { set({ lights: e.target.checked }); });
  var msgCount = $('msg-count');
  function countMsg() { if (msgCount) msgCount.textContent = msgInput.value.length + '/' + MSG_MAX; }
  msgInput.value = state.msg; countMsg();
  msgInput.addEventListener('input', function () { countMsg(); set({ msg: msgInput.value.slice(0, MSG_MAX) }); });
  // phones: the editor's panel is a bottom drawer. It opens with "Make your own card" and closes with the X or a swipe down;
  // closed, the card shows full screen, with everything that was changed still on it
  function setDrawer(open) {
    if (document.body.classList.contains('drawer-open') === !!open) return;
    document.body.classList.toggle('drawer-open', !!open);
    if (!open) setMenu(false);
    window.dispatchEvent(new Event('resize'));                          // the tree fits the new stage (the top half, or the whole screen)
  }
  $('make').addEventListener('click', function () {
    if (state.view) { try { sessionStorage.setItem('elder-drawer', '1'); } catch (e) {} location.href = HOME; return; }   // a fresh card of your own: the editor as anyone starts it, drawer up
    setDrawer(true);
  });
  $('panel-close').addEventListener('click', function () { setDrawer(false); });
  try { if (sessionStorage.getItem('elder-drawer')) { sessionStorage.removeItem('elder-drawer'); if (!state.view) setDrawer(true); } } catch (e) {}
  (function swipe() {                                                   // drag the drawer down to close it: from its header, or from the content when it is scrolled to the top
    var pn = $('panel'), sc = pn.querySelector('.panel-scroll'), y0 = null, dy = 0, fromHead = false;
    pn.addEventListener('touchstart', function (e) {
      if (!isPhone() || !document.body.classList.contains('drawer-open') || e.target.closest('.orn')) return;   // dragging an ornament is not a swipe
      fromHead = !!e.target.closest('.panel-head');
      if (!fromHead && (sc.scrollTop > 0 || !sc.contains(e.target))) return;
      y0 = e.touches[0].clientY; dy = 0;
    }, { passive: true });
    pn.addEventListener('touchmove', function (e) {
      if (y0 === null) return;
      dy = e.touches[0].clientY - y0;
      if (!fromHead && dy < 0) { y0 = null; pn.style.transform = ''; return; }   // scrolling up the content: not a swipe
      if (dy > 0) { pn.style.transition = 'none'; pn.style.transform = 'translateY(' + dy + 'px)'; if (e.cancelable) e.preventDefault(); }
    }, { passive: false });
    pn.addEventListener('touchend', function () {
      if (y0 === null) return; y0 = null;
      pn.style.transition = ''; pn.style.transform = '';
      if (dy > 70) setDrawer(false);
    });
  })();   // a fresh card of your own: the editor as anyone starts it, not the card you got

  // ---- share menu -----------------------------------------------------
  var shareBtn = $('share'), menu = $('menu'), toast = $('toast'), toastT;
  function decoToast(t) { if (!state.view) showToast(t); }             // messages about decorating: only while making a card, never on a received one
  function showToast(t) { if (window.matchMedia('(max-width: 720px)').matches) return;   // no messages at all on a phone
    toast.textContent = t; toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, t.indexOf('Recording') === 0 ? 6500 : 1800); }
  function setMenu(open) { menu.hidden = !open; shareBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  function isPhone() { return window.matchMedia('(max-width: 720px)').matches; }
  shareBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (busy) return;                                                   // a video or GIF is being made: the button shows its progress
    if (menu.hidden) shortLink();                                       // start making the short link while the menu is open
    setMenu(menu.hidden);                                               // phone: Share, video, image, GIF; desktop: Copy link, video, image, GIF
  });
  // a phone shows no toasts: while a file is being made, the share button itself says how far along it is
  var busy = false, ctaLabel = 'Share your card';
  function progress(t) {
    var sp = shareBtn.querySelector('span');
    if (t) { sp.textContent = t; shareBtn.classList.add('busy'); showToast(t); }
    else { sp.textContent = ctaLabel; shareBtn.classList.remove('busy'); }
  }
  function nativeShare() {
    if (!navigator.share) {                                             // a phone without a share sheet: copy the link instead
      shortLink().then(function (u) { return navigator.clipboard.writeText(u); }).then(function () { progress('Link copied'); setTimeout(function () { progress(''); }, 1800); }, function () {});
      return;
    }
    var go = function (u) { return navigator.share({ url: u })   /* only the link: its preview shows the card */; };
    var ready = shortReady();
    if (ready) { go(ready).catch(function () {}); return; }
    shortLink().then(function (u) { return go(u); }).catch(function (err) {
      if (err && err.name === 'NotAllowedError') { progress('Link ready, tap Share again'); setTimeout(function () { progress(''); }, 4000); }   // the link took too long for the phone: it is ready now
    });
  }
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // ---- "sending" flight: a digital letter leaves the share button, loops over the card with a sparkly trail and comes back ----
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function flyLetter() {
    if (REDUCED || document.querySelector('.letter')) return;
    var r = shareBtn.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    var sx = r.left + r.width / 2, sy = r.top + r.height / 2;
    // waypoints: out over the card, a loop near the top, a swoop down and back home
    var P = [[sx, sy], [W * 0.62, H * 0.2], [W * 0.38, H * 0.12], [W * 0.22, H * 0.34], [W * 0.36, H * 0.52], [W * 0.5, H * 0.3], [W * 0.7, H * 0.5], [sx, sy]];
    function cr(a, b, c, d, t) { var t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); }
    function at(u) {   // u 0-1 along the whole path (Catmull-Rom through the waypoints)
      var n = P.length - 1, f = Math.max(0, Math.min(n - 1e-6, u * n)), i = Math.floor(f), t = f - i;
      var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)];
      return [cr(p0[0], p1[0], p2[0], p3[0], t), cr(p0[1], p1[1], p2[1], p3[1], t)];
    }
    var el = document.createElement('div'); el.className = 'letter'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<svg viewBox="0 0 56 56" width="56" height="56"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6BEFF"/><stop offset=".55" stop-color="#B59EFF"/><stop offset="1" stop-color="#9C7DFF"/></linearGradient></defs>' +
      '<rect x="1" y="1" width="54" height="54" rx="13" fill="url(#lg)" stroke="rgba(255,255,255,.75)"/>' +
      '<path d="M4 9l24 17L52 9" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" opacity=".55"/></svg>' +
      '<img src="assets/logo-e.svg" alt="">';
    document.body.appendChild(el);
    var T = 2600, t0 = performance.now(), lastTrail = 0, prev = P[0];
    function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function trail(x, y) {
      var d = document.createElement('span'); d.className = 'letter-spark';
      d.style.left = x + 'px'; d.style.top = y + 'px';
      d.style.background = ['#FFFFFF', '#F6BEFF', '#9C7DFF', '#CDBEFF'][(Math.random() * 4) | 0];
      d.style.setProperty('--dx', (Math.random() * 24 - 12) + 'px'); d.style.setProperty('--dy', (Math.random() * 24 - 12) + 'px');
      document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1100);
    }
    (function step(now) {
      var k = Math.max(0, Math.min(1, (now - t0) / T)), u = ease(k), p = at(u);
      var ang = Math.atan2(p[1] - prev[1], p[0] - prev[0]) * 180 / Math.PI; prev = p;
      // grows on the way out, shrinks back into the button
      var sc = k < 0.15 ? 0.3 + k / 0.15 * 0.9 : k > 0.85 ? 1.2 - (k - 0.85) / 0.15 * 0.95 : 1.2;
      var tilt = Math.max(-35, Math.min(35, ang > 90 || ang < -90 ? ang + 180 : ang));
      el.style.transform = 'translate(' + (p[0] - 28) + 'px,' + (p[1] - 28) + 'px) rotate(' + tilt.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
      if (now - lastTrail > 18 && k > 0.04 && k < 0.96) { trail(p[0], p[1]); lastTrail = now; }
      if (k < 1) requestAnimationFrame(step);
      else { el.remove(); shareBtn.classList.remove('landed'); void shareBtn.offsetWidth; shareBtn.classList.add('landed'); }
    })(t0);
  }
  menu.addEventListener('click', function (e) {
    var btn = e.target.closest('button'); if (!btn) return;
    var a = btn.dataset.action, url = cardURL(true), enc = encodeURIComponent;
    var line = 'Someone sent you a New Year card: ' + url;
    if (a === 'whatsapp') {
      window.open('https://wa.me/?text=' + enc(line), '_blank', 'noopener');
    } else if (a === 'viber') {
      location.href = 'viber://forward?text=' + enc(line);
    } else if (a === 'linkedin') {
      window.open('https://www.linkedin.com/sharing/share-offsite/?url=' + enc(url), '_blank', 'noopener');
    } else if (a === 'native') {
      nativeShare();
    } else if (a === 'copy') {
      var put = window.ClipboardItem && navigator.clipboard && navigator.clipboard.write
        ? navigator.clipboard.write([new ClipboardItem({ 'text/plain': shortLink().then(function (u) { return new Blob([u], { type: 'text/plain' }); }) })])   // the link is written once it is ready (Safari needs it this way)
        : shortLink().then(function (u) { return navigator.clipboard.writeText(u); });
      put.then(function () { showToast('Link copied'); }, function () { shortLink().then(function (u) { window.prompt('Copy this link', u); }); });
    } else if (a === 'video') {
      saveVideo();
    } else if (a === 'image') {
      savePNG();
    } else if (a === 'gif') {
      saveGIF();
    }
    setMenu(false);
  });
  function download(canvas, name) {
    var a = document.createElement('a');
    a.download = name; a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---- downloads: a PNG still, or a short video of the living card --------
  function loadImg(src) {
    return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; });
  }
  // crouch, spring up stretched, land squashed, settle (u: 0..1 through one hop; y is a share of the tree's height)
  function hopKeys(u) {
    var K = [[0, 0, 1, 1], [0.143, 0, 1.1, 0.84], [0.214, 0, 1.12, 0.82], [0.393, -0.022, 0.93, 1.1], [0.536, -0.026, 0.97, 1.03], [0.679, 0, 1.14, 0.8], [0.786, 0, 0.96, 1.05], [0.893, 0, 1.02, 0.98], [1, 0, 1, 1]];
    for (var i = 1; i < K.length; i++) if (u <= K[i][0]) {
      var a = K[i - 1], b = K[i], f = (u - a[0]) / (b[0] - a[0]); f = f * f * (3 - 2 * f);
      return { u: u, y: a[1] + (b[1] - a[1]) * f, sx: a[2] + (b[2] - a[2]) * f, sy: a[3] + (b[3] - a[3]) * f };
    }
    return { y: 0, sx: 1, sy: 1 };
  }
  var CARD_W = 1080, CARD_H = 1350;
  function prepareCard() {
    var f = FONTS[state.font];
    var fontLoad = document.fonts && document.fonts.load ? document.fonts.load(f.weight + ' 96px ' + f.family) : Promise.resolve();
    var pat = PATTERNS[state.grid];
    return Promise.all([null, loadImg('assets/logo-e.svg'), fontLoad.catch(function () {}), pat ? loadImg(pat.src) : null]).then(function (r) {
      var flakes = [];
      for (var i = 0; i < 190; i++) flakes.push({ x: Math.random() * CARD_W, y: Math.random() * CARD_H, s: [2, 3, 4, 6][i % 4] * 1.5, v: 40 + Math.random() * 60, ph: Math.random() * 6.28 });
      return { top: r[0], logo: r[1], flakes: flakes, pat: r[3] };
    });
  }
  // one frame of the card; t = seconds since the start (moves the snow and the top e)
  // the tree's hop in the video, the same shape as the CSS one on screen: four hops in the 12 s clip
  function hopAt(t) {
    var D = 1.54, starts = [1.2, 4.0, 7.0, 10.0], u = -1, tm = t % 12;   // a longer video (with a song): the same four hops every 12 s
    starts.forEach(function (s0) { if (tm >= s0 && tm < s0 + D) u = (tm - s0) / D; });
    if (u < 0 || reduce) return { y: 0, sx: 1, sy: 1 };
    return hopKeys(u);
  }
  function drawCard(x, a, t) {
    var W = CARD_W, H = CARD_H, tr = TREES[state.tree], bg = BGS[state.bg], pat = PATTERNS[state.grid];
    var light = pat ? pat.light : isLight(bg), f = FONTS[state.font];
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    if (pat && a.pat) {
      if (pat.repeat === 'repeat-x') { var pw = a.pat.width * H / a.pat.height; for (var px0 = (W - pw) / 2 % pw - pw; px0 < W; px0 += pw) x.drawImage(a.pat, px0, 0, pw, H); }
      else { var k = Math.max(W / a.pat.width, H / a.pat.height); x.drawImage(a.pat, (W - a.pat.width * k) / 2, (H - a.pat.height * k) / 2, a.pat.width * k, a.pat.height * k); }
    }
    var gridC = GRIDS[state.grid];
    if (gridC) {
      x.strokeStyle = rgba(gridC, light ? 0.55 : 0.32); x.lineWidth = 1.5;
      for (var gx = (W / 2) % 72; gx < W; gx += 72) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
      for (var gy = (H / 2) % 72; gy < H; gy += 72) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    }
    if (state.snow) {
      var snowAt = function (st, al) {
        x.fillStyle = light ? 'rgba(38,34,36,' + (0.42 * al).toFixed(3) + ')' : 'rgba(230,232,224,' + (0.45 * al).toFixed(3) + ')';
        a.flakes.forEach(function (fl) {
          var y = ((fl.y + fl.v * st) % (H + 20) + H + 20) % (H + 20), xx = fl.x + Math.sin(fl.ph + st * 0.8) * 12;
          x.fillRect(Math.round(xx / 3) * 3, Math.round(y / 3) * 3, fl.s, fl.s);
        });
      };
      if (a.loop) { var lk = t / a.loop; snowAt(t, 1 - lk); if (lk > 0) snowAt(t - a.loop, lk); }   // a looping GIF: the snow fades into where it started, so the loop has no seam
      else snowAt(t, 1);
    }
    if (state.look === 'digital') tr = LAYERED;
    var th = 820, tw = th * tr.ar, tx = (W - tw) / 2, ty = 200, footY = ty + th + 80;   // footY: where the snow under the tree (or the globe) ends
    tree.hopOverride = hopAt(t); tree.drawNow(); tree.hopOverride = null;   // the tree hops inside its canvas; the base stays
    var pc = tree.canvas, pd = tree.pad, gi = tree.isGlobe() && tree.globeInfo();
    x.save();
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    if (gi && gi.G && gi.B.r) {                        // the globe: glass, tree, fallen ornaments and base, scaled to fit the card
      var G = gi.G, K = 860 / (2.3 * G.R), dX = W / 2 - G.cx * K, dY = 150 - (G.cy - G.R) * K, B = gi.B;
      footY = dY + (G.bt + G.R * 0.26) * K;                              // the bottom of the globe's base
      var lay = function (c) { x.drawImage(c, 0, 0, c.width, c.height, dX - B.r.left / B.s * K, dY - B.r.top / B.s * K, c.width / B.dpr / B.s * K, c.height / B.dpr / B.s * K); };
      lay(gi.back); x.drawImage(pc, dX, dY, pc.width * K, pc.height * K); lay(gi.drops); lay(gi.front);
      if (gi.btn && a.pressAt !== undefined && t >= a.pressAt - 0.5 && t < a.pressAt + 0.9) {   // a fingertip taps the button, a ring goes out
        var bx = dX + gi.btn.x * K, by = dY + gi.btn.y * K, kp = t - a.pressAt;
        x.save();
        if (kp < 0.25) { var down = kp < 0 ? 0 : 1; x.globalAlpha = Math.min(1, (kp + 0.5) / 0.3); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(bx, by + 4 * down, 13 - 3 * down, 0, Math.PI * 2); x.fill(); }
        if (kp >= 0) { var rk = kp / 0.9; x.globalAlpha = 1 - rk; x.strokeStyle = '#E6DBFF'; x.lineWidth = 3; x.beginPath(); x.arc(bx, by, 16 + rk * 70, 0, Math.PI * 2); x.stroke(); }
        x.restore();
      }
    } else {
      var tX = tx - tw * pd.x, tY = ty - th * pd.t, tK = tw * (1 + pd.x * 2) / pc.width, gd = tree.globeInfo(), DB = gd.B;
      x.drawImage(pc, tX, tY, tw * (1 + pd.x * 2), th * (1 + pd.t + pd.b));
      // the ornaments that fell off (and those flying) live on their own layer: put them in the card too, in the same place
      if (DB && DB.r) x.drawImage(gd.drops, 0, 0, gd.drops.width, gd.drops.height, tX - DB.r.left / DB.s * tK, tY - DB.r.top / DB.s * tK, gd.drops.width / DB.dpr / DB.s * tK, gd.drops.height / DB.dpr / DB.s * tK);
    }
    x.restore();
    x.fillStyle = light ? '#262224' : '#FFFFFF';
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    // the title: one line if it fits, otherwise two balanced lines, shrunk until each fits
    var msg = state.msg || DEFAULT_MSG, size = 88, MAXW = W - 160; x.font = f.weight + ' ' + size + 'px ' + f.family;
    var lines = [msg];
    if (msg.length > ONE_LINE || x.measureText(msg).width > MAXW) {     // never more than two lines
      lines = titleLines(msg);
      if (lines.length < 2) { var cut = Math.ceil(msg.length / 2); lines = [msg.slice(0, cut), msg.slice(cut)]; }   // one long word: split in the middle
      size = 56; x.font = f.weight + ' ' + size + 'px ' + f.family;
    }
    function widest() { return Math.max.apply(null, lines.map(function (l) { return x.measureText(l).width; })); }
    while (widest() > MAXW && size > 20) { size -= 2; x.font = f.weight + ' ' + size + 'px ' + f.family; }
    // in the middle of the space between the foot of the tree and the bottom of the card
    var midY = (footY + H) / 2; x.textBaseline = 'middle';
    lines.forEach(function (l, li) { x.fillText(l, W / 2, midY + (li - (lines.length - 1) / 2) * size * 1.12); });
    x.textBaseline = 'alphabetic';
    if (a.logo) { x.save(); if (light) x.filter = 'invert(1) brightness(.2)'; x.drawImage(a.logo, 56, 56, 64, 64 * a.logo.height / a.logo.width); x.restore(); }
  }
  // the image: the card alone (background, tree, title), never the panel, 1080 x 1350
  function savePNG() {
    if (busy) return;
    busy = true; progress('Making the image…');
    prepareCard().then(function (a) {
      var c = document.createElement('canvas'); c.width = CARD_W; c.height = CARD_H;
      tree.setHiRes(820 * 1.2);
      try { drawCard(c.getContext('2d'), a, 0); } finally { tree.setHiRes(false); }
      return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(); }, 'image/png'); });
    }).then(function (b) { busy = false; progress(''); saveBlob(b, 'png', 'Image saved'); }, function () { busy = false; progress(''); showToast('Could not make the image'); });
  }
  // MP4 where the browser can record it (Chrome, Safari), otherwise WebM (Firefox)
  function videoType(withSound) {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null;
    var types = withSound ? ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.4d0028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'] : ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.4d0028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    for (var i = 0; i < types.length; i++) if (MediaRecorder.isTypeSupported(types[i])) return types[i];
    return null;
  }
  var recording = false;
  // ---- short links: the card's settings and a preview picture go to Supabase under a code made from the settings ------
  // (the same card always gets the same code; Supabase out of reach: the long link still works)
  var SB_URL = 'https://athapbbjretjaoahndzs.supabase.co', SB_KEY = 'sb_publishable_gTbYvKeraNVTRjmYNyv4Pw_xMhY5uK0';
  var SHORT_PATH = !!document.querySelector('meta[name="card-short-path"]');   // this site serves /c/CODE itself (with the card's own preview)
  var shortCache = {}, shortDone = {}, prewarmT = 0;
  function cardQuery() { return cardURL(true).split('?')[1] || ''; }
  function shortURLFor(code) { return SHORT_PATH ? location.origin + HOME.replace(/\/?$/, '/') + 'c/' + code : location.origin + HOME + '?c=' + code; }
  function codeFor(q) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(q)).then(function (buf) {
      var b = new Uint8Array(buf), A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', out = '';
      for (var i = 0; i < 8; i++) out += A[b[i] % 62];
      return out;
    });
  }
  function shortReady() { return shortDone[cardQuery()] || null; }
  function shortLink() {
    var q = cardQuery(), long = cardURL(true);
    if (!window.crypto || !crypto.subtle || !window.fetch || !window.TextEncoder) return Promise.resolve(long);
    if (shortCache[q]) return shortCache[q];
    var p = codeFor(q).then(function (code) {
      var row = fetch(SB_URL + '/rest/v1/cards', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ code: code, params: q }) })
        .then(function (r) { if (!r.ok && r.status !== 409) throw new Error('card ' + r.status); });   // 409: this card is already there
      var pic = previewBlob().then(function (blob) {
        return fetch(SB_URL + '/storage/v1/object/previews/' + code + '.jpg', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'image/jpeg', 'x-upsert': 'false' }, body: blob });
      }).catch(function () {});                                         // no picture only means the generic preview
      return Promise.all([row, pic]).then(function () { var u = shortURLFor(code); shortDone[q] = u; return u; });
    }).catch(function () { delete shortCache[q]; return long; });
    shortCache[q] = p; return p;
  }
  // on a phone the share sheet must open right after the tap: the link is made ahead, once the card has stood still for a moment
  window.prewarmShort = function () {
    clearTimeout(prewarmT);
    if (state.view || !document.body.classList.contains('drawer-open')) return;
    prewarmT = setTimeout(function () { if (!recording) shortLink(); }, 2500);
  };
  // the picture in a link's preview: the card itself (tree, ornaments, theme, grid, text), 1200 x 630
  function previewBlob() {
    return prepareCard().then(function (a) {
      var card = document.createElement('canvas'); card.width = CARD_W; card.height = CARD_H;
      tree.setHiRes(600);
      try { drawCard(card.getContext('2d'), a, 0); } finally { tree.setHiRes(false); }
      var PW = 1200, PH = 630, top = 110, bot = CARD_H - 40, k = PH / (bot - top), ox = PW / 2 - CARD_W / 2 * k, oy = -top * k;
      var c = document.createElement('canvas'); c.width = PW; c.height = PH; var x = c.getContext('2d');
      var bg = BGS[state.bg], pat = PATTERNS[state.grid], light = pat ? pat.light : isLight(bg), gridC = GRIDS[state.grid];
      x.fillStyle = bg; x.fillRect(0, 0, PW, PH);
      if (gridC) {                                                      // the card's grid, carried on out to the sides
        x.strokeStyle = rgba(gridC, light ? 0.55 : 0.32); x.lineWidth = 1.5 * k;
        for (var n = -40; n <= 40; n++) {
          var gx = ox + (CARD_W / 2 + n * 72) * k, gy = oy + (CARD_H / 2 + n * 72) * k;
          if (gx >= 0 && gx <= PW) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, PH); x.stroke(); }
          if (gy >= 0 && gy <= PH) { x.beginPath(); x.moveTo(0, gy); x.lineTo(PW, gy); x.stroke(); }
        }
        x.fillStyle = light ? 'rgba(38,34,36,.42)' : 'rgba(230,232,224,.45)';
        for (var f = 0; f < 70; f++) { var sx = Math.random() * PW; if (Math.abs(sx - PW / 2) < CARD_W * k / 2) continue; x.fillRect(sx, Math.random() * PH, 3, 3); }
      }
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(card, ox, oy, CARD_W * k, CARD_H * k);
      return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(); }, 'image/jpeg', 0.86); });
    });
  }

  function saveBlob(blob, ext, msg) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a'); link.download = 'elder-new-year-card.' + ext; link.href = url;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);    // long enough for a phone to finish saving it
    showToast(msg || 'Video saved (' + ext.toUpperCase() + ')');
  }
  // the video: with a song, as long as the song (played once); without one, 12 s.
  // Made frame by frame where the browser can (WebCodecs + mp4-muxer): every frame exactly 1/30 s apart, so it never stutters,
  // and the song goes in straight from its file. Elsewhere it is filmed live (MediaRecorder)
  function saveVideo() {
    if (recording || busy) return;
    busy = true; progress('Making the video…');
    var AC = window.AudioContext || window.webkitAudioContext, song = state.song && SONGS[state.song] ? SONGS[state.song] : null, actx = null;
    if (song && AC) { actx = new AC(); if (actx.resume) actx.resume(); }   // for the live way: made inside the tap, so the browser lets it play
    recording = true;
    bakeVideo(song).then(function (done) {
      recording = false;
      if (done) { if (actx) actx.close(); return; }
      liveVideo(song, actx);
    });
  }
  var muxLib = null;
  function loadMuxer() {
    if (window.Mp4Muxer) return Promise.resolve();
    if (!muxLib) muxLib = new Promise(function (res, rej) {
      var sc = document.createElement('script'); sc.src = 'assets/vendor/mp4-muxer.js?v=1';
      sc.onload = res; sc.onerror = function () { muxLib = null; rej(new Error('muxer')); };
      document.head.appendChild(sc);
    });
    return muxLib;
  }
  // resolves true once the video is saved, false when this browser cannot make it this way (then it is filmed live)
  function bakeVideo(song) {
    if (!window.VideoEncoder || !window.VideoFrame || (song && (!window.AudioEncoder || !window.OfflineAudioContext))) return Promise.resolve(false);
    var FPS = 30, codecs = ['avc1.640028', 'avc1.4d0028', 'avc1.640032', 'avc1.4d0032'];
    function pickVideo(i) {
      if (i >= codecs.length) return Promise.resolve(null);
      var cfg = { codec: codecs[i], width: CARD_W, height: CARD_H, bitrate: 16000000, framerate: FPS, latencyMode: 'quality', avc: { format: 'avc' } };
      return VideoEncoder.isConfigSupported(cfg).then(function (r) { return r.supported ? cfg : pickVideo(i + 1); }, function () { return pickVideo(i + 1); });
    }
    var sound = !song ? Promise.resolve(null) : fetch(song.src).then(function (r) { if (!r.ok) throw new Error('song'); return r.arrayBuffer(); })
      .then(function (buf) { var oc = new OfflineAudioContext(2, 1, 48000); return new Promise(function (res, rej) { var p = oc.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); }); });
    var acfg = null;
    var ready = Promise.all([pickVideo(0), sound, loadMuxer()]).then(function (r) {
      if (!r[0] || (song && !r[1])) return null;
      if (!song) return r;
      acfg = { codec: 'mp4a.40.2', sampleRate: r[1].sampleRate, numberOfChannels: r[1].numberOfChannels, bitrate: 160000 };
      return AudioEncoder.isConfigSupported(acfg).then(function (q) { return q.supported ? r : null; }, function () { return null; });
    }).catch(function () { return null; });
    return ready.then(function (r) {
      if (!r) return false;
      return prepareCard().then(function (a) { return bake(a, r[0], r[1]); });
    });
    function bake(a, vcfg, audio) {
      var SECONDS = audio ? audio.duration : 12, N = Math.round(SECONDS * FPS), failed = null, i = 0;
      var target = new Mp4Muxer.ArrayBufferTarget();
      var muxer = new Mp4Muxer.Muxer({ target: target, video: { codec: 'avc', width: CARD_W, height: CARD_H, frameRate: FPS },
        audio: audio ? { codec: 'aac', numberOfChannels: audio.numberOfChannels, sampleRate: audio.sampleRate } : undefined, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
      var venc = new VideoEncoder({ output: function (ch, meta) { muxer.addVideoChunk(ch, meta); }, error: function (e) { failed = e; } });
      venc.configure(vcfg);
      var aenc = null;
      if (audio) {                                                      // the whole song, a second at a time
        aenc = new AudioEncoder({ output: function (ch, meta) { muxer.addAudioChunk(ch, meta); }, error: function (e) { failed = e; } });
        aenc.configure(acfg);
        var CH = audio.numberOfChannels, SR = audio.sampleRate;
        for (var off = 0; off < audio.length; off += SR) {
          var n = Math.min(SR, audio.length - off), data = new Float32Array(n * CH);
          for (var k = 0; k < CH; k++) data.set(audio.getChannelData(k).subarray(off, off + n), k * n);
          var ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: CH, timestamp: Math.round(off / SR * 1e6), data: data });
          aenc.encode(ad); ad.close();
        }
      }
      // the card's own clock follows the video's: the snow, the hops, the globe's whirl and falling ornaments move 1/30 s each frame
      var realNow = performance.now.bind(performance), base = realNow(), vt = 0, ownNow = Object.prototype.hasOwnProperty.call(performance, 'now'), oldNow = performance.now;
      performance.now = function () { return base + vt * 1000; };
      tree.hold = true; tree.setHiRes(820 * 1.2);
      var c = document.createElement('canvas'); c.width = CARD_W; c.height = CARD_H; var x = c.getContext('2d');
      var isG = tree.isGlobe(), stormEnd = 0, presses = [];
      for (var pt = 1.6; pt < SECONDS - 3; pt += 6) presses.push(pt);   // the globe is shaken every 6 s
      if (isG) { a.pressAt = presses.shift(); a.shakeAt = undefined; }
      var restored = false;
      function restore() {
        if (restored) return; restored = true;
        if (ownNow) performance.now = oldNow; else delete performance.now;
        tree.hold = false; if (isG) tree.stormGlobe(false); a.pressAt = a.shakeAt = undefined; tree.setHiRes(false);
      }
      function frames() {
        var until = realNow() + 40;                                       // a few frames at a time, then let the page breathe
        while (i < N && realNow() < until && venc.encodeQueueSize < 8) {
          if (failed) throw failed;
          var t = i / FPS; vt = t;
          if (isG && a.shakeAt === undefined && a.pressAt !== undefined && t >= a.pressAt) { a.shakeAt = t; tree.stormGlobe(true); stormEnd = t + 2.6; }
          if (isG && stormEnd && t >= stormEnd) { stormEnd = 0; tree.stormGlobe(false); if (presses.length) { a.pressAt = presses.shift(); a.shakeAt = undefined; } }
          if (i && !reduce) tree.nudge(0.55 / FPS);                       // the slow turn, as on screen
          drawCard(x, a, t);
          var fr = new VideoFrame(c, { timestamp: Math.round(t * 1e6), duration: Math.round(1e6 / FPS) });
          venc.encode(fr, { keyFrame: i % (FPS * 2) === 0 }); fr.close();
          i++;
        }
        progress('Making the video… ' + Math.round(i / N * 100) + '%');
        if (i < N) return new Promise(function (res) { setTimeout(res, 0); }).then(frames);
      }
      return Promise.resolve().then(frames)
        .then(function () { return venc.flush(); })
        .then(function () { return aenc ? aenc.flush() : null; })
        .then(function () {
          if (failed) throw failed;
          restore(); muxer.finalize(); venc.close(); if (aenc) aenc.close();
          busy = false; progress('');
          saveBlob(new Blob([target.buffer], { type: 'video/mp4' }), 'mp4');
          return true;
        })
        .catch(function () {                                            // something gave way: film it live instead
          restore();
          try { venc.close(); } catch (e) {} try { if (aenc) aenc.close(); } catch (e) {}
          return false;
        });
    }
  }
  // ---- the GIF: 6 s on a loop, small enough to attach to an email -------------------------
  // 440 x 550 (about 2.5 MB), 12.5 fps, one shared palette of 128 colours, and each frame keeps only the pixels that changed (the rest is see-through),
  // so the still background costs nothing. The tree makes one whole turn and the snow fades back to where it began: no seam
  var gifLib = null;
  function loadGif() {
    if (window.GifEnc) return Promise.resolve();
    if (!gifLib) gifLib = new Promise(function (res, rej) {
      var sc = document.createElement('script'); sc.src = 'assets/vendor/gifenc.js?v=1';
      sc.onload = res; sc.onerror = function () { gifLib = null; rej(new Error('gifenc')); };
      document.head.appendChild(sc);
    });
    return gifLib;
  }
  function saveGIF() {
    if (recording || busy) return;
    busy = true; progress('Making the GIF…');
    var SECONDS = 6, FPS = 12.5, N = 75, GW = 440, GH = 550, restore = function () {};   // 12.5 fps: 8/100 s a frame, a delay a GIF can hold exactly
    Promise.all([prepareCard(), loadGif()]).then(function (r) {
      var a = r[0], G = window.GifEnc, enc = G.GIFEncoder();
      a.loop = SECONDS; a.flakes = a.flakes.slice(0, 95);   // half the snow: every flake costs bytes in every frame
      var realNow = performance.now.bind(performance), base = realNow(), vt = 0, ownNow = Object.prototype.hasOwnProperty.call(performance, 'now'), oldNow = performance.now;
      performance.now = function () { return base + vt * 1000; };      // the card's clock follows the GIF's
      tree.hold = true; tree.setHiRes(820);
      var restored = false;
      restore = function () { if (restored) return; restored = true; if (ownNow) performance.now = oldNow; else delete performance.now; tree.hold = false; tree.setHiRes(false); a.loop = 0; };
      var big = document.createElement('canvas'); big.width = CARD_W; big.height = CARD_H; var bx = big.getContext('2d');
      var sm = document.createElement('canvas'); sm.width = GW; sm.height = GH; var sx = sm.getContext('2d', { willReadFrequently: true });
      sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = 'high';
      var TURN = reduce ? 0 : Math.PI * 2 / N, at = 0, clock = 0;
      function frameAt(i) {                                             // the card as it is i frames into the loop
        if (!reduce) tree.nudge(TURN * (((i - at) % N) + N) % N); at = i;
        vt = clock + i / FPS;
        drawCard(bx, a, i / FPS);
        sx.drawImage(big, 0, 0, GW, GH);
        return sx.getImageData(0, 0, GW, GH).data;
      }
      // a palette from six frames spread through the loop (the tree's other side has other ornaments)
      var px = GW * GH, pick = [0, 1, 2, 3, 4, 5].map(function (k) { return Math.round(k * N / 6); }), sample = new Uint8Array(px * 4 * pick.length);
      pick.forEach(function (f, k) { sample.set(frameAt(f), k * px * 4); });
      frameAt(0); clock = 10;                                           // back at the start of the turn
      var palette = G.quantize(sample, 128, { format: 'rgb565' }); sample = null;   // 128 colours; the last slot stays free for see-through
      var CLEAR = palette.length, colours = palette.slice(); palette.push([0, 0, 0]);
      // then every frame in turn, written as soon as it is drawn: only the pixels that changed since the one before
      var prev = null, j = 0, delay = Math.round(1000 / FPS);
      function write() {
        var until = realNow() + 40;
        while (j < N && realNow() < until) {
          var rgba = frameAt(j), idx = G.applyPalette(rgba, colours, 'rgb565'), out = idx;
          if (prev) { out = new Uint8Array(idx); for (var p = 0; p < px; p++) if (idx[p] === prev[p]) out[p] = CLEAR; }
          prev = idx;
          enc.writeFrame(out, GW, GH, j ? { delay: delay, transparent: true, transparentIndex: CLEAR, dispose: 1 }
                                        : { palette: palette, delay: delay, repeat: 0, dispose: 1 });
          j++;
        }
        progress('Making the GIF… ' + Math.round(j / N * 100) + '%');
        if (j < N) return new Promise(function (res) { setTimeout(res, 0); }).then(write);
      }
      return Promise.resolve().then(write).then(function () {
        frameAt(N); restore();                                          // the tree ends where it began
        enc.finish();
        busy = false; progress('');
        saveBlob(new Blob([enc.bytes()], { type: 'image/gif' }), 'gif', 'GIF saved');
      });
    }).catch(function () { restore(); busy = false; progress(''); showToast('Could not make the GIF'); });
  }
  function liveVideo(song, actx) {
    if (!actx) song = null;
    var type = videoType(!!song) || (song = null, videoType(false));
    if (!type) { if (actx) actx.close(); busy = false; progress(''); showToast('This browser cannot record video, try Chrome'); return; }
    recording = true;
    var SECONDS = 12, src = null;
    // with a song: the video lasts as long as the song; without one, 12 s
    var sound = !song ? Promise.resolve(null) : fetch(song.src).then(function (r) { if (!r.ok) throw new Error('song'); return r.arrayBuffer(); })
      .then(function (buf) { return new Promise(function (res, rej) { var p = actx.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); }); })
      .catch(function () { return null; });                            // the song cannot be had: a silent 12 s video
    Promise.all([prepareCard(), sound]).then(function (r) {
      var a = r[0], audio = r[1];
      if (audio) SECONDS = audio.duration; else if (actx) { actx.close(); actx = null; }
      tree.setHiRes(820 * 1.2);
      var c = document.createElement('canvas'); c.width = CARD_W; c.height = CARD_H;
      var x = c.getContext('2d'), chunks = [], t0 = performance.now(), raf = 0, stream = c.captureStream(30);
      if (audio) {                                                      // the song goes into the video only, not out of the speakers
        var dest = actx.createMediaStreamDestination();
        src = actx.createBufferSource(); src.buffer = audio; src.connect(dest);
        dest.stream.getAudioTracks().forEach(function (tr) { stream.addTrack(tr); });
      } else if (song) type = videoType(false);
      var rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 24000000, audioBitsPerSecond: 160000 });   // a high bitrate: ornaments and snow stay crisp
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        cancelAnimationFrame(raf); recording = false;
        if (src) try { src.stop(); } catch (e) {}
        if (actx) actx.close();
        if (tree.isGlobe()) tree.stormGlobe(false); a.pressAt = a.shakeAt = undefined; tree.setHiRes(false);
        busy = false; progress('');
        saveBlob(new Blob(chunks, { type: type.split(';')[0] }), type.indexOf('mp4') >= 0 ? 'mp4' : 'webm');
      };
      var isG = tree.isGlobe(), stormEnd = 0, presses = [];
      for (var pt = 1.6; pt < SECONDS - 3; pt += 6) presses.push(pt);   // the globe is shaken every 6 s if (isG) { a.pressAt = presses.shift(); a.shakeAt = undefined; }
      function step() {
        var t = (performance.now() - t0) / 1000;
        if (isG && a.shakeAt === undefined && t >= a.pressAt) { a.shakeAt = t; tree.stormGlobe(true); stormEnd = t + 2.6; }   // every globe video: the button is held and everything whirls inside
        if (isG && stormEnd && t >= stormEnd) { stormEnd = 0; tree.stormGlobe(false); if (presses.length) { a.pressAt = presses.shift(); a.shakeAt = undefined; } }   // 12 s: the globe is shaken twice
        drawCard(x, a, t);
        if (t < SECONDS) raf = requestAnimationFrame(step); else if (rec.state !== 'inactive') rec.stop();
      }
      drawCard(x, a, 0);
      rec.start(500);
      if (src) src.start();
      t0 = performance.now();
      progress('Recording a ' + Math.round(SECONDS) + ' second video…');
      step();
    }).catch(function () { recording = false; busy = false; progress(''); tree.setHiRes(false); if (actx) actx.close(); showToast('Could not record the video'); });
  }

  // ---- background: pixel snow + tiny twinkling squares (digital look) --
  fx = (function () {
    var cv = $('fx'), ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, flakes = [], dots = [];
    var api = { snow: true, light: false, grid: '#6196FF' };
    function resize() {
      dpr = 1;                                   // whole-pixel squares: drawn at 1x, scaled up crisp (image-rendering)
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      flakes = []; dots = [];
      var n = Math.round(Math.min(230, (W * H) / 5800));
      for (var i = 0; i < n; i++) flakes.push(make(true));
      var m = Math.round(Math.min(90, (W * H) / 14000));
      for (var j = 0; j < m; j++) dots.push(dot());
    }
    function make(anywhere) {
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -10, s: [2, 2, 3, 3, 4, 4, 6][(Math.random() * 7) | 0],
        a: 0.35 + Math.random() * 0.65, vy: 18 + Math.random() * 34, sway: 6 + Math.random() * 14, ph: Math.random() * 6.28, w: (0.9 + Math.random() * 0.9) * (Math.random() < 0.5 ? -1 : 1) };
    }
    // tiny squares sitting on the grid, fading in and out
    function dot() {
      var cell = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cell')) || 60;
      var cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
      var ox = (W / 2) % cell, oy = (H / 2) % cell;
      return { x: ox + ((Math.random() * cols) | 0) * cell + (Math.random() < 0.5 ? 0 : cell / 2), y: oy + ((Math.random() * rows) | 0) * cell + (Math.random() < 0.5 ? 0 : cell / 2),
        s: Math.random() < 0.7 ? 3 : 5, t: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.4 };
    }
    var last = 0;
    function frame(t) {
      var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var dotC = api.grid || '#E6E8E0';
      ctx.fillStyle = dotC;
      for (var j = 0; j < dots.length; j++) {
        var d = dots[j];
        if (!reduce) d.t += dt * d.sp;
        var a = Math.max(0, Math.sin(d.t)); if (a < 0.02 && Math.random() < 0.02) dots[j] = dot();
        ctx.globalAlpha = a * 0.3;
        ctx.fillRect(Math.round(d.x - d.s / 2), Math.round(d.y - d.s / 2), d.s, d.s);
      }
      if (api.snow) {
        ctx.fillStyle = api.light ? '#262224' : '#E6E8E0';
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          if (!reduce) { f.y += f.vy * dt; f.ph += dt * f.w; }
          if (f.y > H + 10) { flakes[i] = make(false); continue; }
          var x = f.x + Math.sin(f.ph) * f.sway * 1.6, fy = f.y + Math.cos(f.ph) * f.sway * 0.9;   // falls in small loops, not straight down
          ctx.globalAlpha = f.a * 0.5; // up to 50%
          // snap to a 3px raster for a pixel feel
          ctx.fillRect(Math.round(x / 3) * 3, Math.round(fy / 3) * 3, f.s, f.s);
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    window.addEventListener('resize', resize);
    resize(); requestAnimationFrame(frame);
    return api;
  })();

  // ---- the tree builds itself out of pixels; a click turns it into its QR code (Elder lilac) --
  qr = (function () {
    var LILAC = '#9C7DFF', DARK = '#262224';
    var cv = $('qr'), ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, url = '', parts = [], pts = null, ptsKey = '';
    var api = { mode: 'tree' }, p = 1, raf = 0, plate = false; // p: 0 = start (QR or scattered pixels), 1 = tree

    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    function matrix(text) {
      var q = qrcode(0, 'M'); q.addData(text); q.make();
      var c = q.getModuleCount(), m = [];
      for (var r = 0; r < c; r++) { m.push([]); for (var k = 0; k < c; k++) m[r].push(q.isDark(r, k)); }
      return m;
    }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = stage.clientWidth; H = stage.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    function geo() {
      var s = stage.getBoundingClientRect(), t = wrap.getBoundingClientRect();
      var side = Math.min(t.width * 1.05, t.height * 0.78, W - 32);
      var cx = t.left - s.left + t.width / 2, cy = t.top - s.top + t.height / 2;
      return { x: cx - side / 2, y: cy - side / 2, side: side, t: { x: t.left - s.left, y: t.top - s.top, w: t.width, h: t.height } };
    }
    function treePoints(g) {
      var key = img.src + '|' + Math.round(g.t.w) + 'x' + Math.round(g.t.h);
      if (pts && ptsKey === key) return pts;
      var out = [];
      try {
        var w = Math.max(1, Math.round(g.t.w)), h = Math.max(1, Math.round(g.t.h));
        var oc = document.createElement('canvas'); oc.width = w; oc.height = h;
        var octx = oc.getContext('2d'); octx.drawImage(img, 0, 0, w, h);
        var d = octx.getImageData(0, 0, w, h).data;
        for (var y = 0; y < h; y += 4) for (var x = 0; x < w; x += 4) { var q = (y * w + x) * 4; if (d[q + 3] > 140) out.push([x, y, 0.3 * d[q] + 0.59 * d[q + 1] + 0.11 * d[q + 2]]); }
      } catch (e) { /* image not ready */ }
      if (!out.length) for (var i = 0; i < 400; i++) { var yy = Math.random(), xx = 0.5 + (Math.random() - 0.5) * yy; out.push([xx * g.t.w, yy * g.t.h]); }
      ptsKey = key; pts = out; return out;
    }
    var Q = 3; // lilac quiet zone, in modules
    function buildQR() {
      url = cardURL(true);
      var mods = matrix(url), n = mods.length, N = n + Q * 2, g = geo(), m = g.side / N, tp = treePoints(g);
      parts = [];
      // the light (lilac) cells fly; the dark modules are the plate showing through
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var rr = r - Q, cc = c - Q;
        if (rr >= 0 && cc >= 0 && rr < n && cc < n && mods[rr][cc]) continue;
        var q = tp[(Math.random() * tp.length) | 0];
        parts.push({ x0: g.x + c * m, y0: g.y + r * m, x1: g.t.x + q[0], y1: g.t.y + q[1], s0: m + 0.4, s1: 3, col: LILAC,
          d: (1 - r / N) * 0.3 + Math.random() * 0.12, arc: (Math.random() - 0.5) * 60, fade: false });
      }
      api.g = g; plate = true;
    }
    // opening: squares appear scattered around and settle into the tree, bottom row first
    function buildIntro() {
      url = cardURL(true);
      var g = geo(), tp = treePoints(g), cols = ['#73DB57', '#9BEE6C', '#52C447', '#CCFF9A', '#9C7DFF', '#6196FF'];
      parts = [];
      var count = Math.min(900, tp.length);
      for (var i = 0; i < count; i++) {
        var q = tp[(Math.random() * tp.length) | 0];
        // start anywhere on the screen (a little beyond its edges too), so the pixels gather from everywhere
        var sx = -W * 0.08 + Math.random() * W * 1.16, sy = -H * 0.08 + Math.random() * H * 1.16;
        var sz = [3, 4, 5, 6, 8][(Math.random() * 5) | 0];
        parts.push({ x0: Math.round(sx / 4) * 4, y0: Math.round(sy / 4) * 4, x1: g.t.x + q[0], y1: g.t.y + q[1], s0: sz, s1: 3,
          col: cols[(Math.random() * cols.length) | 0], d: Math.random() * 0.4, arc: (Math.random() - 0.5) * 60, fade: true });
      }
      api.g = g; plate = false;
    }
    function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      wrap.style.opacity = ease(clamp((p - 0.5) / 0.5));
      if (p >= 1 || !parts.length) return;
      var g = api.g;
      if (plate) {
        ctx.globalAlpha = 1 - clamp(p / 0.35);
        ctx.fillStyle = DARK; ctx.fillRect(g.x, g.y, g.side, g.side);
      }
      for (var i = 0; i < parts.length; i++) {
        var o = parts[i], l = ease(clamp((p - o.d) / 0.55));
        var s = o.s0 + (o.s1 - o.s0) * l;
        var x = o.x0 + (o.x1 - o.x0) * l + Math.sin(l * Math.PI) * o.arc;
        var y = o.y0 + (o.y1 - o.y0) * l;
        var a = 1 - clamp((l - 0.6) / 0.4);
        if (o.fade) a *= clamp((p - o.d * 0.5) / 0.12); // pixels blink into existence before they move
        ctx.globalAlpha = a;
        ctx.fillStyle = o.col;
        ctx.fillRect(o.fade ? Math.round(x) : x, o.fade ? Math.round(y) : y, s, s);
      }
      ctx.globalAlpha = 1;
    }
    function run(to, ms, done) {
      cancelAnimationFrame(raf);
      if (reduce) { p = to; draw(); if (done) done(); return; }
      var from = p, t0 = 0;
      function step(t) {
        if (!t0) t0 = t;
        var k = clamp((t - t0) / ms);
        p = from + (to - from) * k; draw();
        if (k < 1) raf = requestAnimationFrame(step); else if (done) done();
      }
      raf = requestAnimationFrame(step);
    }
    api.intro = function () { api.mode = 'tree'; buildIntro(); p = 0; draw(); run(1, 2000); };
    api.show = function () { cancelAnimationFrame(raf); api.mode = 'tree'; p = 1; draw(); };
    api.toTree = function () { api.mode = 'tree'; wrap.setAttribute('aria-label', 'Show the QR code'); if (!plate) buildQR(); run(1, 1500); apply(); };
    api.toQR = function () { api.mode = 'qr'; wrap.setAttribute('aria-label', 'Show the tree'); buildQR(); p = Math.min(p, 1); run(0, 1300); apply(); };
    api.toggle = function () { if (api.mode === 'qr') api.toTree(); else api.toQR(); };
    api.refresh = function () { if (api.mode === 'qr' && cardURL(true) !== url) { buildQR(); draw(); } };
    api.relayout = function () { size(); pts = null; if (api.mode === 'qr') buildQR(); draw(); };
    api.freeze = function (v, intro) { cancelAnimationFrame(raf); if (intro) buildIntro(); else buildQR(); api.mode = intro ? 'tree' : 'qr'; p = v; draw(); apply(); };
    api.download = function () {
      var m = matrix(cardURL(true)), c = m.length, quiet = 4, px = Math.max(8, Math.floor(1024 / (c + quiet * 2)));
      var oc = document.createElement('canvas'), side = (c + quiet * 2) * px;
      oc.width = oc.height = side;
      var o = oc.getContext('2d');
      o.fillStyle = LILAC; o.fillRect(0, 0, side, side);
      o.fillStyle = DARK;
      for (var r = 0; r < c; r++) for (var k = 0; k < c; k++) if (m[r][k]) o.fillRect((k + quiet) * px, (r + quiet) * px, px, px);
      download(oc, 'elder-new-year-qr.png');
      showToast('QR code saved');
    };

    // the QR code is switched off for now: the tree no longer turns into it on click
    window.addEventListener('resize', function () { api.relayout(); });
    size(); wrap.style.opacity = 0;
    return api;
  })();

  // ---- drag & drop: drop any ornament onto the tree; drag a placed one to move it, or off the tree to remove it --
  var blockClickUntil = 0;
  (function () {
    var drag = null;
    function ghostFor(key) {
      var g = document.createElement('img');
      g.src = ORNS[key].src; g.alt = ''; g.className = 'drag-ghost';
      document.body.appendChild(g); return g;
    }
    function move(e) {
      if (!drag) return;
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.on && Math.hypot(dx, dy) > 6) {
        drag.on = true;
        drag.ghost = ghostFor(drag.key);
        if (drag.full) { tree.fullOut[drag.full.full] = 1; }               // it leaves the tree as soon as it is picked up
        if (drag.from >= 0) { var list = state.placed.slice(); list.splice(drag.from, 1); state.placed = list; }
        document.body.classList.add('dragging');
      }
      if (drag.on) {
        e.preventDefault();
        drag.ghost.style.transform = 'translate(' + (e.clientX - 24) + 'px,' + (e.clientY - 24) + 'px)';
        var nowT = performance.now(), dtM = Math.max(8, nowT - (drag.lt || nowT - 16));   // how fast it is moving, to throw it
        drag.vx = (e.clientX - (drag.lx || e.clientX)) / dtM * 1000; drag.vy = (e.clientY - (drag.ly || e.clientY)) / dtM * 1000;
        drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = nowT;
      }
    }
    function end(e) {
      if (!drag) return;
      var d = drag; drag = null;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', end);
      document.removeEventListener('pointercancel', end);
      if (d.full) {                               // an ornament of the full tree
        var h0 = d.full, out = state.fullOut.concat([h0.full]);
        if (d.ghost) { d.ghost.remove(); document.body.classList.remove('dragging'); }
        blockClickUntil = Date.now() + 350;
        var spot = d.on && e.type === 'pointerup' ? tree.spotAt(e.clientX, e.clientY) : null;
        if (spot) {                                // moved to another spot on the tree
          set({ fullOut: out, placed: state.placed.concat([{ k: d.key, fy: spot.fy, a: spot.a, s: OSZ[state.osz].w }]).slice(-100) });
        } else {                                   // a click pops it off; a drag throws it the way it was going
          var sc = tree.canvas.width / tree.canvas.getBoundingClientRect().width, q = d.on ? tree.toCanvas(e.clientX, e.clientY) : { x: h0.x, y: h0.y };
          var side = d.on ? (d.vx || 0) : (Math.random() < 0.5 ? -1 : 1) * 300;
          tree.fling(h0.im, q.x, q.y, h0.w, h0.h, side * sc, d.on ? Math.min(0, d.vy || 0) * sc : tapVy(), !d.on);
          set({ fullOut: out });
          if (!window.matchMedia('(max-width: 720px)').matches) decoToast('Ornament thrown out');   // no message on a phone, nor on a received card
        }
        return;
      }
      if (!d.on) {
        if (d.from >= 0) {                       // a plain click on an ornament on the tree: size or remove
          blockClickUntil = Date.now() + 350;
          if (e.pointerType === 'touch' || window.matchMedia('(max-width: 720px)').matches) {   // on a phone: a tap takes it off at once
            if (d.hit) tree.fling(d.hit.im, d.hit.x, d.hit.y, d.hit.w, d.hit.h, 0, tapVy(), true);   // thrown off, like the full tree's
            var lt = state.placed.slice(); lt.splice(d.from, 1); set({ placed: lt });
          } else openOrnMenu(d.from, e.clientX, e.clientY);
        }
        return;
      }
      blockClickUntil = Date.now() + 350;
      d.ghost.remove(); document.body.classList.remove('dragging');
      var hit = e.type === 'pointerup' ? tree.spotAt(e.clientX, e.clientY) : null;
      var list = state.placed.slice();
      if (hit) list.push({ k: d.key, fy: hit.fy, a: hit.a, s: d.s || OSZ[state.osz].w });
      else if (d.from >= 0) decoToast('Ornament removed');
      set({ placed: list.slice(-MAXP) });
    }
    function start(e, key, from) {
      if (e.button > 0 || (qr && qr.mode === 'qr')) return;
      closeOrnMenu();
      drag = { key: key, from: from, s: from >= 0 ? state.placed[from].s : 0, x0: e.clientX, y0: e.clientY, on: false };
      document.addEventListener('pointermove', move, { passive: false });
      document.addEventListener('pointerup', end);
      document.addEventListener('pointercancel', end);
    }
    $('orn-sections').addEventListener('pointerdown', function (e) { var b = e.target.closest('.orn'); if (b) start(e, b.dataset.orn, -1); });
    $('orn-sections').addEventListener('dragstart', function (e) { e.preventDefault(); });
    // drag on the tree itself to turn it a little (gentle, and it keeps turning on its own afterwards)
    function spinStart(e) {
      if (e.button > 0) return;
      var x0 = e.clientX, used = 0, moved = false;
      function mv(ev) {
        var dx = ev.clientX - x0; x0 = ev.clientX;
        var step = Math.max(-1.2 - used, Math.min(1.2 - used, dx * 0.006));   // at most ~70 degrees per drag
        used += step; if (Math.abs(dx) > 1) moved = true;
        tree.nudge(step);
      }
      function up() {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
        if (moved) blockClickUntil = Date.now() + 300;
      }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    }
    // small menu next to a clicked ornament: S / M / L / Remove
    var menuEl = $('orn-menu'), menuIdx = -1;
    // a tap throws an ornament off: on a phone mostly out to the side, only now and then up high
    function tapVy() {
      var sc = tree.canvas.width / tree.canvas.getBoundingClientRect().width, phone = window.matchMedia('(max-width: 720px)').matches;
      return (phone && Math.random() > 0.2 ? -(60 + Math.random() * 90) : -420) * sc;
    }
    function openOrnMenu(i, x, y) {
      menuIdx = i;
      var cur = state.placed[i] && state.placed[i].s, near = 'm';
      ['s', 'm'].forEach(function (k) { if (cur && Math.abs(OSZ[k].w - cur) < Math.abs(OSZ[near].w - cur)) near = k; });
      menuEl.querySelectorAll('[data-size]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.size === near ? 'true' : 'false'); });
      menuEl.hidden = false;
      var r = menuEl.getBoundingClientRect();
      menuEl.style.left = Math.max(8, Math.min(window.innerWidth - r.width - 8, x - r.width / 2)) + 'px';
      menuEl.style.top = Math.max(8, y - r.height - 18) + 'px';
    }
    function closeOrnMenu() { menuEl.hidden = true; menuIdx = -1; }
    window.closeOrnMenu = closeOrnMenu;
    menuEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || menuIdx < 0) return;
      var list = state.placed.slice();
      if (b.dataset.size === 'x') { list.splice(menuIdx, 1); decoToast('Ornament removed'); closeOrnMenu(); }
      else { list[menuIdx] = Object.assign({}, list[menuIdx], { s: OSZ[b.dataset.size].w }); openOrnMenu(menuIdx, parseFloat(menuEl.style.left) + menuEl.offsetWidth / 2, parseFloat(menuEl.style.top) + menuEl.offsetHeight + 18); }
      set({ placed: list });
    });
    document.addEventListener('pointerdown', function (e) { if (!menuEl.hidden && !menuEl.contains(e.target)) closeOrnMenu(); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOrnMenu(); });

    wrap.addEventListener('pointerdown', function (e) {
      var h = tree.placedAt(e.clientX, e.clientY);
      if (!h) { spinStart(e); return; }
      if (h.full !== undefined) {               // an ornament of the full tree: click to pop it off, drag to move or throw it
        if (e.button > 0) return;
        closeOrnMenu();
        var keys = ornKeys();
        drag = { key: keys[h.slot % keys.length], from: -1, full: h, x0: e.clientX, y0: e.clientY, on: false };
        document.addEventListener('pointermove', move, { passive: false });
        document.addEventListener('pointerup', end);
        document.addEventListener('pointercancel', end);
        return;
      }
      var i = h.idx;
      if (h.auto !== undefined) {               // take over the automatic ornaments as individual ones
        var autos = tree.autoAsPlaced();
        i = h.auto;
        set({ placed: autos.concat(state.placed).slice(0, 100), baubles: false });
      }
      start(e, state.placed[i].k, i);
      if (drag && h.im) drag.hit = h;                // so a tap on a phone can throw it off
    });
  })();

  // ---- custom cursor: lilac pixel + fading lilac line (mouse only) -----
  (function () {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var cv = $('trail'), ctx = cv.getContext('2d'), dpr = 1, W = 0, H = 0;
    var pts = [], mouse = null, overUI = false, LIFE = 0.55; // seconds a piece of line stays
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = window.innerWidth; H = window.innerHeight; drawnKey = "";
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    window.addEventListener('resize', size); size();
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      overUI = !!(e.target.closest && e.target.closest('.panel, .viewer-bar, .brand, .menu, .sound-btn'));
      mouse = { x: e.clientX, y: e.clientY };
      if (!reduce) pts.push({ x: e.clientX, y: e.clientY, t: performance.now() / 1000 });
    });
    document.addEventListener('pointerleave', function () { mouse = null; });
    document.documentElement.addEventListener('mouseleave', function () { mouse = null; });
    var drawnKey = '';
    function frame() {
      var now = performance.now() / 1000;
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      var k0 = pts.length ? 'x' + now : (mouse && !overUI ? Math.round(mouse.x) + ',' + Math.round(mouse.y) : '');
      if (k0 === drawnKey) { requestAnimationFrame(frame); return; }   // nothing changed: leave it
      drawnKey = k0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var i = 1; i < pts.length; i++) {
        var k = 1 - (now - pts[i].t) / LIFE;           // 1 = fresh, 0 = gone
        ctx.strokeStyle = 'rgba(156,125,255,' + (k * 0.9).toFixed(3) + ')';
        ctx.lineWidth = 1 + k * 3;
        ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
      }
      if (mouse && !overUI) {
        ctx.fillStyle = '#9C7DFF';
        ctx.fillRect(Math.round(mouse.x) - 5, Math.round(mouse.y) - 5, 10, 10);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  // tree chips in the panel show the real trees, in the chosen look
  // heavy work is never done while the opening plays; previews are made one tree at a time when the page is idle
  var introBusy = true, previewQueued = false, previewGen = 0;
  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
  function refreshPreviews() {
    if (introBusy) { previewQueued = true; return; }
    var keys = Object.keys(TREES), gen = ++previewGen;
    (function next() {
      var k = keys.shift(); if (!k || gen !== previewGen) return;
      idle(function () {
        if (gen !== previewGen) return;
        var go = function () {
          var holder = document.querySelector('[data-tree="' + k + '"]');
          var layered = tree.look === 'flat' && (k === '1' || k === '2' || k === '3') && tree.tierCount(k);
          if (!layered) return tree.preview(k, 150, function (url) { setChipPics(holder, [url], []); next(); });
          var n = tree.tierCount(k), parts, cls;
          if (k === '2') { parts = [{ base: 1, tiers: function () { return false; } }, { tiers: function () { return true; }, star: 1 }]; cls = ['', 'spin']; }   // Pirouette: only the tree turns, the snow stays
          else { parts = []; cls = [];                                     // Classic: the top tier and the third from the top rock
            for (var ti = 0; ti < n; ti++) (function (ti) { parts.push({ base: ti === 0, tiers: function (i) { return i === ti; }, star: ti === n - 1 }); cls.push(k === '3' ? (ti === n - 1 ? 'bend' : ti === n - 2 ? 'bend2' : ti === n - 3 ? 'bend3' : '') : ti === n - 1 ? 'wig' : ti === n - 3 ? 'wig2' : ''); })(ti); }   // Crazy: the top bends over, the tiers under it follow
          tree.previewParts(k, 150, parts, function (urls) { setChipPics(holder, urls, cls, tree.tierOrigins(k)); next(); });
        };
        if (tree.look === 'flat') tree.loadFlat(k, function () { tree.whenTiers(k, go); }); else go();
      });
    })();
  }
  function setChipPics(holder, urls, cls, origins) {
    if (!holder) return;
    var old = holder.querySelector('.pv') || holder.querySelector('img'), pv = document.createElement('span');
    pv.className = 'pv';
    urls.forEach(function (u, i) {
      var im = u; if (typeof u === 'string') { im = document.createElement('img'); im.src = u; im.alt = ''; } else im.setAttribute('aria-hidden', 'true');
      if (cls[i]) im.className = cls[i];
      if (origins && cls[i] && cls[i] !== 'spin') { var o = /^bend/.test(cls[i]) ? origins[Math.max(0, origins.length - 4)] : origins[i]; if (o) im.style.transformOrigin = o[0].toFixed(1) + '% ' + o[1].toFixed(1) + '%'; }
      pv.appendChild(im);
    });
    if (old) old.replaceWith(pv); else holder.insertBefore(pv, holder.firstChild);
  }
  function introDone() { introBusy = false; if (previewQueued) { previewQueued = false; refreshPreviews(); } }
  document.querySelectorAll('[data-tcol]').forEach(function (b) { b.addEventListener('click', function () { set({ tcol: b.dataset.tcol }); }); });
  document.querySelectorAll('[data-base]').forEach(function (b) { b.addEventListener('click', function () { set({ base: b.dataset.base }); }); });
  // phones: the panel's own scroll bar (a lilac line that shows where you are; native ones hide on phones)
  (function () {
    var sc = document.querySelector('.panel-scroll'), pn = document.querySelector('.panel'); if (!sc || !pn) return;
    var bar = document.createElement('div'), th = document.createElement('i'); bar.className = 'sbar'; bar.setAttribute('aria-hidden', 'true'); bar.appendChild(th); pn.appendChild(bar);
    function upd() {
      bar.style.top = (sc.offsetTop + 8) + 'px'; bar.style.bottom = (pn.clientHeight - sc.offsetTop - sc.offsetHeight + 8) + 'px';   // beside the content only, between the header and the footer
      var h = sc.clientHeight, H = sc.scrollHeight, tr = bar.clientHeight;
      bar.hidden = H <= h + 2; if (bar.hidden || !tr) return;
      var tH = Math.max(28, tr * h / H); th.style.height = tH + 'px'; th.style.transform = 'translateY(' + ((tr - tH) * sc.scrollTop / (H - h)) + 'px)';
    }
    sc.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
    if (window.ResizeObserver) new ResizeObserver(upd).observe(sc.firstElementChild || sc);
    setTimeout(upd, 300); upd();
  })();
  tree.look = state.look; tree.setTree(state.tree); refreshPreviews();
  document.body.classList.toggle('look-layered', state.look === 'digital');
  // a short link opened where the page could not put the card in itself (?c=CODE on another site): fetch it, reload once with it
  if (CARD_PENDING) {
    fetch(SB_URL + '/rest/v1/rpc/get_card', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ c: CARD_CODE }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (q) {
        if (typeof q === 'string' && q) { try { sessionStorage.setItem('elder-card:' + CARD_CODE, q); location.reload(); return; } catch (e) { location.replace(location.origin + HOME + '?' + q); return; } }
        cardMissing();
      }, cardMissing);
  } else if (CARD_CODE && window.__CARD_MISSING) cardMissing();
  function cardMissing() {                                              // an unknown code: a fresh card of your own
    document.documentElement.classList.remove('card-loading');
    try { history.replaceState(null, '', location.origin + HOME); } catch (e) {}
    CARD_CODE = null; writeURL();
    showToast("This card couldn't be found. Make your own!");
  }
  renderTree(false);
  orbitTree(900);
  setInterval(function () { if (!document.hidden) orbitTree(0); }, 8000);   // the comet keeps coming round every few seconds
  apply();
  // colour transitions only after the first paint, so a card opens in its own colours
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add('ready'); }); });
  // open: the tree assembles itself out of pixels
  var freeze = /[#&]p=([\d.]+)(i?)/.exec(location.hash); // dev aid: #p=0.5 freezes the QR morph, #p=0.5i the opening
  var treeReady = new Promise(function (res) {
    tree.setTree(state.tree, function () { if (state.look === 'flat') tree.loadFlat(state.tree, res); else res(); });
    setTimeout(res, 3000);                           // slow network: start anyway rather than leave the page empty
  });
  Promise.all([(img.decode ? img.decode() : Promise.resolve()).catch(function () {}), treeReady]).then(function () {
    tree.drawNow();                                  // build glyph atlas etc. before the animation starts
    if (freeze) { qr.freeze(+freeze[1], !!freeze[2]); introDone(); return; }
    qr.show(); tree.build(); setTimeout(introDone, 2600);     // the tree builds itself: tiers, ornaments, lights, star
  });
})();
