/*
 * Elder New Year card — page logic.
 * The card's settings live in the page URL (?tree=2&theme=3&bg=forest&...), so a link is the whole card.
 * A shared link carries s=1: whoever opens it sees only the card and a "Make your own card" button.
 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- options (Figma: Holiday Campaign / elementi_dark, e.colors.) ----
  // Bauble spots are fractions of the tree box: x, y, size (of tree width).
  var TREES = {
    '1': { name: 'Classic', src: 'assets/trees/tree1.svg', ar: 662.595 / 853.193, spots: [
      [0.40, 0.31, 0.10], [0.56, 0.43, 0.12], [0.33, 0.52, 0.12], [0.72, 0.60, 0.10],
      [0.46, 0.66, 0.11], [0.22, 0.80, 0.11], [0.62, 0.84, 0.13], [0.84, 0.86, 0.10] ] },
    '2': { name: 'Swirl', src: 'assets/trees/tree2.svg', ar: 769.033 / 920.129, spots: [
      [0.42, 0.29, 0.10], [0.66, 0.38, 0.11], [0.36, 0.50, 0.12], [0.70, 0.56, 0.10],
      [0.50, 0.66, 0.11], [0.24, 0.73, 0.10], [0.66, 0.82, 0.12], [0.86, 0.90, 0.09] ] },
    '3': { name: 'Wave', src: 'assets/trees/tree3.svg', ar: 643.046 / 888.681, spots: [
      [0.38, 0.30, 0.10], [0.62, 0.36, 0.11], [0.46, 0.48, 0.12], [0.74, 0.54, 0.10],
      [0.30, 0.62, 0.11], [0.58, 0.70, 0.12], [0.22, 0.86, 0.11], [0.74, 0.88, 0.12] ] }
  };
  // Figma "Tema 1-3": the "e" goes on top of the tree, two glass ornaments hang on it
  var THEMES = {
    '1': { name: 'Theme 1', top: 'assets/top/t1.svg', orn: ['assets/orn/t1a.svg', 'assets/orn/t1b.svg'] },
    '2': { name: 'Theme 2', top: 'assets/top/t2.svg', orn: ['assets/orn/t2a.svg', 'assets/orn/t2b.svg'] },
    '3': { name: 'Theme 3', top: 'assets/top/t3.svg', orn: ['assets/orn/t3a.svg', 'assets/orn/t3b.svg'] }
  };
  var BGS = { graphite: '#262224', black: '#000000', forest: '#20332D', wine: '#7F003A', blue: '#6196FF', lilac: '#9C7DFF', bone: '#E6E8E0' };
  var GRIDS = { blue: '#6196FF', lilac: '#9C7DFF', lime: '#D7F4AE', pink: '#F6BEFF', bone: '#E6E8E0', off: null };
  var FONTS = {
    poppins: { name: 'Poppins', family: '"Poppins", system-ui, sans-serif', weight: 200 },
    junge: { name: 'Junge', family: '"Junge", Georgia, serif', weight: 400 },
    jura: { name: 'Jura', family: '"Jura", system-ui, sans-serif', weight: 300 }
  };
  // Figma "ORNAMENTI NORMAL" / "ORNAMENTI GLASS" (node 18041-67), in the order they are laid out there
  var ORN_NAMES = ['Pink star', 'Orange star', 'Lilac bauble', 'Blue bauble', 'Wine sparkle', 'Yellow sparkle',
    'Red diamond', 'Lilac diamond', 'Lilac flower', 'Wine flower', 'Blue e', 'Yellow e'];
  var ORNS = {};
  ['1', '2', '3'].forEach(function (t) { ['a', 'b'].forEach(function (x) { ORNS['t' + t + x] = { src: 'assets/orn/t' + t + x + '.svg', name: 'theme ornament' }; }); });
  ['n', 'g'].forEach(function (pre) {
    ORN_NAMES.forEach(function (nm, i) { ORNS[pre + (i + 1)] = { src: 'assets/orn/' + pre + (i + 1) + '.svg', name: (pre === 'g' ? 'Glass ' : '') + nm.toLowerCase() }; });
  });
  var LIGHT_COLORS = ['#E24A6A', '#FFB368', '#FFE885', '#9C7DFF', '#6196FF'];
  var DEFAULT_MSG = 'Happy New Year!';

  // ---- state from the URL ---------------------------------------------
  var params = new URLSearchParams(location.search);
  function pick(name, table, dflt) { var v = params.get(name); return Object.prototype.hasOwnProperty.call(table, v) ? v : dflt; }
  var state = {
    tree: pick('tree', TREES, '1'),
    theme: pick('theme', THEMES, '1'),
    bg: pick('bg', BGS, 'graphite'),
    grid: pick('grid', GRIDS, 'blue'),
    font: pick('font', FONTS, 'poppins'),
    snow: params.get('snow') !== '0',
    baubles: params.get('baubles') !== '0',
    lights: params.get('lights') !== '0',
    msg: (params.get('msg') || '').slice(0, 40),
    orn: (params.get('orn') || '').split('-').filter(function (k) { return ORNS[k]; }).slice(0, 24),
    placed: (params.get('pl') || '').split('_').map(function (t) {
      var q = t.split('~'), o = { k: q[0], fy: +q[1], a: +q[2] }; if (q[3]) o.s = Math.min(0.2, Math.max(0.04, +q[3]) || 0.1); return o;
    }).filter(function (o) { return ORNS[o.k] && isFinite(o.fy) && isFinite(o.a) && o.fy >= 0 && o.fy <= 1; }).slice(0, 40),
    view: params.get('s') === '1'
  };

  var wrap = $('tree-wrap'), img = $('tree-img'), topper = $('topper');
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
    b.innerHTML = inner + '<span>' + label + '</span>';
    b.addEventListener('click', function () { onPick(key); });
    parent.appendChild(b);
  }
  Object.keys(TREES).forEach(function (k) {
    chip($('trees'), k, TREES[k].name, '<img src="' + TREES[k].src + '" alt="">', function (key) { set({ tree: key }); }, 'tree');
  });
  Object.keys(THEMES).forEach(function (k) {
    var t = THEMES[k];
    chip($('themes'), k, t.name, '<span class="trio"><img src="' + t.top + '" alt=""><img src="' + t.orn[0] + '" alt=""><img src="' + t.orn[1] + '" alt=""></span>',
      function (key) { set({ theme: key }); }, 'theme');
  });
  function swatches(parent, table, field, labelFn) {
    Object.keys(table).forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sw' + (table[k] ? '' : ' none'); b.dataset.key = k; b.dataset.field = field;
      if (table[k]) b.style.setProperty('--c', table[k]);
      else b.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 19L19 5"/></svg>';
      b.setAttribute('aria-label', labelFn(k));
      b.addEventListener('click', function () { var o = {}; o[field] = k; set(o); });
      parent.appendChild(b);
    });
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  swatches($('bgs'), BGS, 'bg', function (k) { return 'Background: ' + cap(k); });
  swatches($('grids'), GRIDS, 'grid', function (k) { return k === 'off' ? 'No grid' : 'Grid: ' + cap(k); });
  Object.keys(FONTS).forEach(function (k) {
    var f = FONTS[k], b = document.createElement('button');
    b.type = 'button'; b.className = 'font-btn'; b.dataset.font = k;
    b.style.fontFamily = f.family; b.style.fontWeight = Math.max(300, f.weight);
    b.textContent = f.name;
    b.addEventListener('click', function () { set({ font: k }); });
    $('fonts').appendChild(b);
  });

  // ---- ornaments dropdown: pick any of the Figma ornaments --------------
  ['n', 'g'].forEach(function (pre) {
    for (var i = 1; i <= 12; i++) (function (key) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'orn'; b.dataset.orn = key;
      b.setAttribute('aria-label', ORNS[key].name);
      b.innerHTML = '<img src="' + ORNS[key].src + '" alt="">';
      b.addEventListener('click', function () {
        if (Date.now() < blockClickUntil) return;
        var list = state.orn.slice(), at = list.indexOf(key);
        if (at >= 0) list.splice(at, 1); else list.push(key);
        set({ orn: list, baubles: true });
      });
      $('orn-grid-' + pre).appendChild(b);
    })(pre + i);
  });
  $('orn-btn').addEventListener('click', function () {
    var pop = $('orn-pop'), open = pop.hidden;
    pop.hidden = !open; this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $('orn-reset').addEventListener('click', function () { set({ orn: [] }); });
  $('orn-clear').addEventListener('click', function () { set({ placed: [] }); });
  $('orn-none').addEventListener('click', function () { set({ placed: [], baubles: false }); showToast('All ornaments removed'); });

  // ---- the tree: the Figma tree re-drawn as pixels on a slowly turning cone --
  // Each row of the drawing becomes a ring of pixels; turning the rings gives the 3D spin.
  // Ornaments and lights sit on the same rings, so they turn with the tree and hide behind it.
  var tree = (function () {
    var cv = $('tree-cv'), ctx = cv.getContext('2d');
    var COLS = 46, PADX = 0.17, PADY = 0.04, FLARE = 0.3; // FLARE: how much wider the bottom gets
    // ASCII look (like the reference): characters from sparse to dense, on a vivid green ramp
    // current ASCII marks mixed with the letters of e-l-d-e-r (capitals on the brightest spots)
    var GLYPHS = [['.', ':', '.'], [':', '-', '\u00b7'], ['=', '+', 'l'], ['+', '*', 'r'], ['*', 'e', 'l'], ['%', 'e', 'd'], ['#', 'd', 'e'], ['@', 'E', 'R']];
    var GREENS = ['#1E5B23', '#25732B', '#2F8F33', '#3CAA3C', '#52C447', '#73DB57', '#9BEE6C', '#CCFF9A'];
    var atlas = null, atlasCell = 0;
    function buildAtlas(cell) {
      atlas = []; atlasCell = cell;
      var S = Math.ceil(cell * 2.2), font = '700 ' + Math.max(7, cell * 1.12).toFixed(1) + 'px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
      for (var b = 0; b < GLYPHS.length; b++) {
        atlas.push(GLYPHS[b].map(function (ch) {
          var c = document.createElement('canvas'); c.width = c.height = S;
          var g = c.getContext('2d');
          g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.shadowColor = GREENS[b]; g.shadowBlur = cell * (0.15 + b * 0.07);   // soft glow, stronger on bright glyphs
          g.fillStyle = GREENS[b]; g.fillText(ch, S / 2, S / 2);
          return c;
        }));
      }
      var w = document.createElement('canvas'); w.width = w.height = S;
      var wg = w.getContext('2d'); wg.font = font; wg.textAlign = 'center'; wg.textBaseline = 'middle';
      wg.shadowColor = '#E6FFD0'; wg.shadowBlur = cell; wg.fillStyle = '#F4FFE6'; wg.fillText('@', S / 2, S / 2);
      atlas.spark = w;
    }
    var model = null, ornImg = [], glow = {}, phi = 0.35, last = 0, dpr = 1, cache = {};
    var api = { baubles: true, lights: true };

    function sprite(col) {
      if (glow[col]) return glow[col];
      var s = document.createElement('canvas'); s.width = s.height = 64;
      var g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, rgba(col, 0.85)); gr.addColorStop(0.3, rgba(col, 0.35)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      return (glow[col] = s);
    }
    function build(key, done) {
      if (cache[key]) return done(cache[key]);
      var t = TREES[key], im = new Image();
      im.onload = function () {
        var cols = COLS, rows = Math.round(cols / t.ar);
        var oc = document.createElement('canvas'); oc.width = cols; oc.height = rows;
        var o = oc.getContext('2d'); o.drawImage(im, 0, 0, cols, rows);
        var d; try { d = o.getImageData(0, 0, cols, rows).data; } catch (e) { return; }
        var pts = [], ring = [];
        for (var j = 0; j < rows; j++) {
          var L = -1, R = -1;
          for (var i = 0; i < cols; i++) if (d[(j * cols + i) * 4 + 3] > 120) { if (L < 0) L = i; R = i; }
          if (L < 0) { ring.push(null); continue; }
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
        // texture brightness 0..1 across this tree, so the tiers and shading of the Figma drawing still read
        var lo = 255, hi = 0;
        pts.forEach(function (p) { if (p.lum < lo) lo = p.lum; if (p.lum > hi) hi = p.lum; });
        pts.forEach(function (p) { p.lum = (p.lum - lo) / Math.max(1, hi - lo); });
        function nearest(j) { for (var dj = 0; dj < 6; dj++) { if (ring[j + dj]) return j + dj; if (ring[j - dj]) return j - dj; } return -1; }
        // ornaments: the Figma spots on the front, and the same number on the back
        var orns = [];
        t.spots.forEach(function (sp, i) {
          var j = nearest(Math.round(sp[1] * rows)); if (j < 0) return;
          var cx = ring[j][0], r = ring[j][1];
          var a = Math.asin(Math.max(-1, Math.min(1, (sp[0] * cols - cx) / r)));
          orns.push({ a: a, j: j, cx: cx, r: r * 1.03, size: sp[2], slot: i * 2, ph: i * 0.9 });
          orns.push({ a: a + Math.PI + 0.4, j: j, cx: cx, r: r * 1.03, size: sp[2], slot: i * 2 + 1, ph: i * 1.3 });
        });
        // lights: four garlands around the tree, bulbs hanging between the wire's anchor points
        var bulbs = [], wire = [], n = 0;
        [0.30, 0.50, 0.69, 0.87].forEach(function (fy) {
          var j = nearest(Math.round(fy * rows)); if (j < 0) return;
          var cx = ring[j][0], r = ring[j][1] * 1.02, m = Math.max(7, Math.round(Math.PI * 2 * r / 4.6));
          for (var k = 0; k < m; k++) {
            var a = ((k + 0.5) / m) * Math.PI * 2;
            bulbs.push({ a: a, j: j + 2.2, cx: cx, r: r, col: LIGHT_COLORS[n % LIGHT_COLORS.length], ph: n * 1.7 }); n++;
          }
          for (var w = 0; w < m * 6; w++) {
            var aw = (w / (m * 6)) * Math.PI * 2;
            wire.push({ a: aw, j: j + 2.2 * Math.abs(Math.sin(aw * m / 2)), cx: cx, r: r });
          }
        });
        cache[key] = { cols: cols, rows: rows, pts: pts, orns: orns, bulbs: bulbs, wire: wire, ring: ring };
        done(cache[key]);
      };
      im.src = t.src;
    }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = wrap.clientWidth, h = wrap.clientHeight;
      cv.width = Math.round(w * (1 + PADX * 2) * dpr); cv.height = Math.round(h * (1 + PADY * 2) * dpr);
    }
    function draw(time, force) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!model || (!force && wrap.style.opacity === '0')) return;
      var treeW = cv.width / (1 + PADX * 2), cell = treeW / model.cols;
      var ox = treeW * PADX, oy = (cv.height / (1 + PADY * 2)) * PADY;
      var sz = Math.max(1, cell), i, p, ang, c, x, y;
      if (!atlas || Math.abs(atlasCell - cell) > 0.25) buildAtlas(cell);
      var S = atlas[0][0].width, top = GLYPHS.length - 1;
      // tree glyphs: sides first, front last; brightness = texture x how much the spot faces us
      for (var pass = 0; pass < 2; pass++) {
        for (i = 0; i < model.pts.length; i++) {
          p = model.pts[i]; ang = p.a + phi; c = Math.cos(ang);
          if (c < 0 || (c < 0.45) !== (pass === 0)) continue;
          x = ox + (p.cx + p.r * Math.sin(ang)) * cell; y = oy + (p.j + 0.5) * cell;
          var b = (0.25 + 0.75 * p.lum) * (0.35 + 0.65 * c);
          var spr = (!reduce && Math.random() < 0.0025) ? atlas.spark : atlas[Math.min(top, b * (top + 1) | 0)][p.v];
          ctx.drawImage(spr, Math.round(x - S / 2), Math.round(y - S / 2));
        }
      }
      if (api.lights) {
        ctx.fillStyle = '#3B4A2A';
        var ws = Math.max(1, cell * 0.38);
        for (i = 0; i < model.wire.length; i++) {
          p = model.wire[i]; ang = p.a + phi; c = Math.cos(ang); if (c < 0.05) continue;
          ctx.globalAlpha = Math.min(1, c * 4);
          ctx.fillRect(ox + (p.cx + p.r * Math.sin(ang)) * cell - ws / 2, oy + p.j * cell + sz * 0.5, ws, ws);
        }
        for (i = 0; i < model.bulbs.length; i++) {
          p = model.bulbs[i]; ang = p.a + phi; c = Math.cos(ang); if (c < 0.05) continue;
          var b = reduce ? 1 : 0.3 + 0.7 * Math.max(0, Math.sin(time * 2.4 + p.ph));
          x = ox + (p.cx + p.r * Math.sin(ang)) * cell; y = oy + p.j * cell + sz;
          var fade = Math.min(1, c * 4), g = cell * 4.4;
          ctx.globalAlpha = fade * b;
          ctx.drawImage(sprite(p.col), x - g / 2, y - g / 2, g, g);
          ctx.globalAlpha = fade * (0.45 + 0.55 * b);
          ctx.fillStyle = p.col;
          var bs = Math.ceil(cell * 1.05);
          ctx.fillRect(Math.round(x - bs / 2), Math.round(y - bs / 2), bs, Math.ceil(bs * 1.3));
        }
        ctx.globalAlpha = 1;
      }
      api.hits = [];
      if (api.baubles && ornImg.length) {
        for (i = 0; i < model.orns.length; i++) {
          p = model.orns[i]; ang = p.a + phi; c = Math.cos(ang); if (c < 0.08) continue;
          var im = ornImg[p.slot % ornImg.length], w = p.size * treeW * (0.82 + 0.18 * c), h = w * im.height / im.width;
          x = ox + (p.cx + p.r * Math.sin(ang)) * cell;
          y = oy + p.j * cell + (reduce ? 0 : Math.sin(time * 1.3 + p.ph) * cell * 0.7);
          ctx.globalAlpha = Math.min(1, (c - 0.08) * 5);
          ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
          if (c > 0.3) api.hits.push({ auto: i, x: x, y: y, r: w * 0.55 });
        }
        ctx.globalAlpha = 1;
      }
      // ornaments the person dragged onto the tree
      state.placed.forEach(function (o, idx) {
        var im = placedImg(o.k), g = ringAt(o.fy); if (!im || !g) return;
        var an = o.a + phi, cc = Math.cos(an); if (cc < 0.08) return;
        var w = (o.s || PLACED_SIZE) * treeW * (0.82 + 0.18 * cc), h = w * im.height / im.width;
        var px = ox + (g.cx + g.r * 1.03 * Math.sin(an)) * cell;
        var py = oy + (g.j + 0.5) * cell + (reduce ? 0 : Math.sin(time * 1.3 + idx) * cell * 0.5);
        ctx.globalAlpha = Math.min(1, (cc - 0.08) * 5);
        ctx.drawImage(im, px - w / 2, py - h / 2, w, h);
        if (cc > 0.3) api.hits.push({ idx: idx, x: px, y: py, r: w * 0.55 });
      });
      ctx.globalAlpha = 1;
    }
    var PLACED_SIZE = 0.1, placedCache = {};
    function placedImg(k) {
      if (placedCache[k]) return placedCache[k].naturalWidth ? placedCache[k] : null;
      var im = new Image(); im.src = ORNS[k].src; placedCache[k] = im; return null;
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
    function metrics() {
      var treeW = cv.width / (1 + PADX * 2);
      return { cell: treeW / model.cols, ox: treeW * PADX, oy: (cv.height / (1 + PADY * 2)) * PADY };
    }
    // where on the tree a screen point lands: height (0..1) and angle on the cone, or null if it misses
    api.spotAt = function (clientX, clientY) {
      if (!model) return null;
      var q = toCanvas(clientX, clientY), m = metrics();
      var j = Math.round((q.y - m.oy) / m.cell - 0.5);
      if (j < 0 || j >= model.rows || !model.ring[j]) return null;
      var cx = model.ring[j][0], r = model.ring[j][1] * 1.03, u = ((q.x - m.ox) / m.cell - cx) / r;
      if (Math.abs(u) > 1) return null;
      return { fy: j / (model.rows - 1), a: Math.asin(u) - phi };
    };
    // which placed ornament is under a screen point (front side only)
    api.placedAt = function (clientX, clientY) {
      var q = toCanvas(clientX, clientY), best = null, bd = 1e9;
      (api.hits || []).forEach(function (h) { var d = Math.hypot(h.x - q.x, h.y - q.y); if (d < h.r && d < bd) { bd = d; best = h; } });
      return best;
    };
    // the automatic ornaments as a list of placed ones, so each can be moved or removed on its own
    api.autoAsPlaced = function () {
      if (!model) return [];
      var keys = ornKeys();
      return model.orns.map(function (p) { return { k: keys[p.slot % keys.length], fy: p.j / (model.rows - 1), a: p.a, s: p.size }; });
    };
    function frame(t) {
      var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
      if (!reduce) phi += dt * 0.2;             // about 30 s per turn
      draw(t / 1000);
      requestAnimationFrame(frame);
    }
    api.setTree = function (key, cb) { build(key, function (m) { if (key === state.tree) { model = m; size(); } if (cb) cb(); }); };
    var ornToken = 0;
    api.setOrnaments = function (list) {
      var token = ++ornToken, imgs = [], left = list.length;
      list.forEach(function (src, i) {
        var im = new Image();
        im.onload = im.onerror = function () { imgs[i] = im.naturalWidth ? im : null; if (--left === 0 && token === ornToken) ornImg = imgs.filter(Boolean); };
        im.src = src;
      });
    };
    api.resize = size;
    api.canvas = cv;
    api.pad = { x: PADX, y: PADY };
    api.drawNow = function () { draw(performance.now() / 1000, true); };
    window.addEventListener('resize', size);
    requestAnimationFrame(frame);
    return api;
  })();

  var growT;
  function renderTree(animate) {
    var t = TREES[state.tree];
    wrap.style.setProperty('--ar', t.ar);
    if (img.getAttribute('src') !== t.src) img.src = t.src;
    tree.setTree(state.tree);
    renderBaubles();
    if (animate && !reduce) {
      wrap.classList.remove('grow'); void wrap.offsetWidth; wrap.classList.add('grow');
      clearTimeout(growT); growT = setTimeout(function () { wrap.classList.remove('grow'); }, 800);
    }
  }
  function ornKeys() { return state.orn.length ? state.orn : ['t' + state.theme + 'a', 't' + state.theme + 'b']; }
  function ornList() { return ornKeys().map(function (k) { return ORNS[k].src; }); }
  function renderBaubles() {
    tree.setOrnaments(ornList());
    topper.src = THEMES[state.theme].top;
  }

  // ---- applying the state ----------------------------------------------
  function apply() {
    var bg = BGS[state.bg], light = isLight(bg);
    stage.style.setProperty('--bg', bg);
    document.body.classList.toggle('light', light);
    document.documentElement.style.setProperty('--ink', light ? '#262224' : '#FFFFFF');
    var gridC = GRIDS[state.grid];
    document.querySelector('.grid').classList.toggle('off', !gridC);
    if (gridC) document.documentElement.style.setProperty('--grid', rgba(gridC, light ? 0.55 : 0.32));
    var f = FONTS[state.font];
    document.documentElement.style.setProperty('--title-font', f.family);
    document.documentElement.style.setProperty('--title-weight', f.weight);
    greeting.textContent = state.msg || DEFAULT_MSG;
    tree.baubles = state.baubles; tree.lights = state.lights;
    document.body.classList.toggle('view', state.view);
    if (fx) { fx.snow = state.snow; fx.light = light; fx.grid = gridC; }

    document.querySelectorAll('[data-tree]').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.tree === state.tree ? 'true' : 'false'); });
    document.querySelectorAll('[data-theme]').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.theme === state.theme ? 'true' : 'false'); });
    document.querySelectorAll('.sw').forEach(function (c) { c.setAttribute('aria-pressed', state[c.dataset.field] === c.dataset.key ? 'true' : 'false'); });
    document.querySelectorAll('[data-font]').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.font === state.font ? 'true' : 'false'); });
    document.querySelectorAll('.orn').forEach(function (b) { b.setAttribute('aria-pressed', state.orn.indexOf(b.dataset.orn) >= 0 ? 'true' : 'false'); });
    var thumbs = ornList().slice(0, 4);
    $('orn-thumbs').innerHTML = thumbs.map(function (src) { return '<img src="' + src + '" alt="">'; }).join('');
    $('orn-summary').textContent = state.orn.length ? state.orn.length + ' selected' : 'Theme ornaments';
    $('orn-reset').hidden = !state.orn.length;
    $('orn-clear').hidden = !state.placed.length;
    $('orn-none').hidden = !(state.baubles || state.placed.length);
    $('snow-on').checked = state.snow; $('baubles-on').checked = state.baubles; $('lights-on').checked = state.lights;
  }

  function set(changes) {
    var treeChanged = changes.tree && changes.tree !== state.tree;
    var themeChanged = changes.theme && changes.theme !== state.theme;
    if (themeChanged && !changes.orn) changes.orn = [];               // a theme brings its own ornaments
    var ornChanged = !!changes.orn;
    for (var k in changes) state[k] = changes[k];
    if (treeChanged) {
      if (qr && qr.mode === 'qr') { renderTree(false); qr.toTree(); } else renderTree(true);
    } else if (themeChanged || ornChanged) renderBaubles();
    writeURL(); apply();
  }

  // The address bar keeps the editor link; links that are shared carry s=1 (card only).
  function cardURL(shared) {
    var p = new URLSearchParams();
    if (state.tree !== '1') p.set('tree', state.tree);
    if (state.theme !== '1') p.set('theme', state.theme);
    if (state.bg !== 'graphite') p.set('bg', state.bg);
    if (state.grid !== 'blue') p.set('grid', state.grid);
    if (state.font !== 'poppins') p.set('font', state.font);
    if (!state.snow) p.set('snow', '0');
    if (!state.baubles) p.set('baubles', '0');
    if (!state.lights) p.set('lights', '0');
    if (state.orn.length) p.set('orn', state.orn.join('-'));
    if (state.placed.length) p.set('pl', state.placed.map(function (o) { return o.k + '~' + o.fy.toFixed(3) + '~' + o.a.toFixed(2) + (o.s ? '~' + o.s.toFixed(2) : ''); }).join('_'));
    if (state.msg) p.set('msg', state.msg);
    if (shared) p.set('s', '1');
    var q = p.toString();
    return location.origin + location.pathname + (q ? '?' + q : '');
  }
  function writeURL() {
    try { history.replaceState(null, '', cardURL(state.view)); } catch (e) { /* sandboxed preview */ }
    if (qr) qr.refresh();
  }

  $('snow-on').addEventListener('change', function (e) { set({ snow: e.target.checked }); });
  $('baubles-on').addEventListener('change', function (e) { set({ baubles: e.target.checked }); });
  $('lights-on').addEventListener('change', function (e) { set({ lights: e.target.checked }); });
  msgInput.value = state.msg;
  msgInput.addEventListener('input', function () { set({ msg: msgInput.value.slice(0, 40) }); });
  $('make').addEventListener('click', function () { set({ view: false }); requestAnimationFrame(function () { if (qr) qr.relayout(); }); });

  // ---- share menu -----------------------------------------------------
  var shareBtn = $('share'), menu = $('menu'), toast = $('toast'), toastT;
  function showToast(t) { toast.textContent = t; toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, t.indexOf('Recording') === 0 ? 6500 : 1800); }
  function setMenu(open) { menu.hidden = !open; shareBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  shareBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(menu.hidden); });
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  menu.addEventListener('click', function (e) {
    var btn = e.target.closest('button'); if (!btn) return;
    var a = btn.dataset.action, url = cardURL(true);
    if (a === 'copy') {
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(
        function () { showToast('Link copied'); }, function () { window.prompt('Copy this link', url); });
    } else if (a === 'png') {
      savePNG();
    } else if (a === 'video') {
      saveVideo();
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
  var CARD_W = 1080, CARD_H = 1350;
  function prepareCard() {
    var f = FONTS[state.font];
    var fontLoad = document.fonts && document.fonts.load ? document.fonts.load(f.weight + ' 96px ' + f.family) : Promise.resolve();
    return Promise.all([loadImg(THEMES[state.theme].top), loadImg('assets/logo-e.svg'), fontLoad.catch(function () {})]).then(function (r) {
      var flakes = [];
      for (var i = 0; i < 120; i++) flakes.push({ x: Math.random() * CARD_W, y: Math.random() * CARD_H, s: [2, 3, 4, 6][i % 4] * 1.5, v: 40 + Math.random() * 60, ph: Math.random() * 6.28 });
      return { top: r[0], logo: r[1], flakes: flakes };
    });
  }
  // one frame of the card; t = seconds since the start (moves the snow and the top e)
  function drawCard(x, a, t) {
    var W = CARD_W, H = CARD_H, tr = TREES[state.tree], bg = BGS[state.bg], light = isLight(bg), f = FONTS[state.font];
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    var gridC = GRIDS[state.grid];
    if (gridC) {
      x.strokeStyle = rgba(gridC, light ? 0.55 : 0.32); x.lineWidth = 1.5;
      for (var gx = (W / 2) % 72; gx < W; gx += 72) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
      for (var gy = (H / 2) % 72; gy < H; gy += 72) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    }
    if (state.snow) {
      x.fillStyle = light ? 'rgba(38,34,36,.3)' : 'rgba(230,232,224,.3)';
      a.flakes.forEach(function (fl) {
        var y = (fl.y + fl.v * t) % (H + 20), xx = fl.x + Math.sin(fl.ph + t * 0.8) * 12;
        x.fillRect(Math.round(xx / 3) * 3, Math.round(y / 3) * 3, fl.s, fl.s);
      });
    }
    var th = 880, tw = th * tr.ar, tx = (W - tw) / 2, ty = 210;
    tree.drawNow();
    var pc = tree.canvas, px = tree.pad.x, py = tree.pad.y;
    x.imageSmoothingEnabled = false; // keep the pixels crisp
    x.drawImage(pc, tx - tw * px, ty - th * py, tw * (1 + px * 2), th * (1 + py * 2));
    x.imageSmoothingEnabled = true;
    if (a.top) {
      var w2 = 0.06 * tw, h2 = w2 * a.top.height / a.top.width, bob = Math.sin(t * 1.7) * 5;
      x.drawImage(a.top, tx + tw / 2 - w2 / 2, ty - h2 * 0.72 + bob, w2, h2);
    }
    x.fillStyle = light ? '#262224' : '#FFFFFF';
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    var size = 96; x.font = f.weight + ' ' + size + 'px ' + f.family;
    while (x.measureText(state.msg || DEFAULT_MSG).width > W - 120 && size > 40) { size -= 4; x.font = f.weight + ' ' + size + 'px ' + f.family; }
    x.fillText(state.msg || DEFAULT_MSG, W / 2, H - 80);
    if (a.logo) { x.save(); if (light) x.filter = 'invert(1) brightness(.2)'; x.drawImage(a.logo, 56, 56, 64, 64 * a.logo.height / a.logo.width); x.restore(); }
  }
  function savePNG() {
    prepareCard().then(function (a) {
      var c = document.createElement('canvas'); c.width = CARD_W; c.height = CARD_H;
      drawCard(c.getContext('2d'), a, 0);
      download(c, 'elder-new-year-card.png');
      showToast('Image saved');
    });
  }
  // MP4 where the browser can record it (Chrome, Safari), otherwise WebM (Firefox)
  function videoType() {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null;
    var types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    for (var i = 0; i < types.length; i++) if (MediaRecorder.isTypeSupported(types[i])) return types[i];
    return null;
  }
  var recording = false;
  function saveVideo() {
    var type = videoType();
    if (!type) { showToast('This browser cannot record video, try Chrome'); return; }
    if (recording) return;
    recording = true;
    var SECONDS = 6;
    prepareCard().then(function (a) {
      var c = document.createElement('canvas'); c.width = CARD_W; c.height = CARD_H;
      var x = c.getContext('2d'), chunks = [], t0 = performance.now(), raf = 0;
      var rec = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 8000000 });
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        cancelAnimationFrame(raf); recording = false;
        var ext = type.indexOf('mp4') >= 0 ? 'mp4' : 'webm';
        var url = URL.createObjectURL(new Blob(chunks, { type: type.split(';')[0] }));
        var link = document.createElement('a'); link.download = 'elder-new-year-card.' + ext; link.href = url;
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        showToast('Video saved (' + ext.toUpperCase() + ')');
      };
      function step() {
        var t = (performance.now() - t0) / 1000;
        drawCard(x, a, t);
        if (t < SECONDS) raf = requestAnimationFrame(step); else if (rec.state !== 'inactive') rec.stop();
      }
      drawCard(x, a, 0);
      rec.start(500);
      showToast('Recording a ' + SECONDS + ' second video…');
      step();
    }).catch(function () { recording = false; showToast('Could not record the video'); });
  }

  // ---- background: pixel snow + tiny twinkling squares (digital look) --
  fx = (function () {
    var cv = $('fx'), ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, flakes = [], dots = [];
    var api = { snow: true, light: false, grid: '#6196FF' };
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      flakes = []; dots = [];
      var n = Math.round(Math.min(130, (W * H) / 9000));
      for (var i = 0; i < n; i++) flakes.push(make(true));
      var m = Math.round(Math.min(90, (W * H) / 14000));
      for (var j = 0; j < m; j++) dots.push(dot());
    }
    function make(anywhere) {
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -10, s: [2, 2, 3, 3, 4, 6][(Math.random() * 6) | 0],
        a: 0.3 + Math.random() * 0.5, vy: 16 + Math.random() * 30, sway: 6 + Math.random() * 14, ph: Math.random() * 6.28 };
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
          if (!reduce) { f.y += f.vy * dt; f.ph += dt * 0.7; }
          if (f.y > H + 10) { flakes[i] = make(false); continue; }
          var x = f.x + Math.sin(f.ph) * f.sway;
          ctx.globalAlpha = f.a * 0.3 / 0.8; // at most 30%
          // snap to a 3px raster for a pixel feel
          ctx.fillRect(Math.round(x / 3) * 3, Math.round(f.y / 3) * 3, f.s, f.s);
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
        for (var y = 0; y < h; y += 4) for (var x = 0; x < w; x += 4) if (d[(y * w + x) * 4 + 3] > 140) out.push([x, y]);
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
        var q = tp[(Math.random() * tp.length) | 0], fy = q[1] / g.t.h;
        var sx = g.t.x + g.t.w / 2 + (Math.random() - 0.5) * Math.max(g.t.w * 2.2, 500);
        var sy = g.t.y + (Math.random() * 1.3 - 0.15) * g.t.h;
        var sz = [3, 4, 5, 6, 8][(Math.random() * 5) | 0];
        parts.push({ x0: Math.round(sx / 4) * 4, y0: Math.round(sy / 4) * 4, x1: g.t.x + q[0], y1: g.t.y + q[1], s0: sz, s1: 3,
          col: cols[(Math.random() * cols.length) | 0], d: (1 - fy) * 0.32 + Math.random() * 0.12, arc: (Math.random() - 0.5) * 40, fade: true });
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
        if (drag.from >= 0) { var list = state.placed.slice(); list.splice(drag.from, 1); state.placed = list; }
        document.body.classList.add('dragging');
      }
      if (drag.on) {
        e.preventDefault();
        drag.ghost.style.transform = 'translate(' + (e.clientX - 24) + 'px,' + (e.clientY - 24) + 'px)';
        var hit = tree.spotAt(e.clientX, e.clientY);
        wrap.classList.toggle('drop-ok', !!hit);
      }
    }
    function end(e) {
      if (!drag) return;
      var d = drag; drag = null;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', end);
      document.removeEventListener('pointercancel', end);
      if (!d.on) {
        if (d.from >= 0) {                       // a plain click on an ornament on the tree removes it
          blockClickUntil = Date.now() + 350;
          var rest = state.placed.slice(); rest.splice(d.from, 1);
          set({ placed: rest }); showToast('Ornament removed');
        }
        return;
      }
      blockClickUntil = Date.now() + 350;
      d.ghost.remove(); document.body.classList.remove('dragging'); wrap.classList.remove('drop-ok');
      var hit = e.type === 'pointerup' ? tree.spotAt(e.clientX, e.clientY) : null;
      var list = state.placed.slice();
      if (hit) list.push({ k: d.key, fy: hit.fy, a: hit.a });
      else if (d.from >= 0) showToast('Ornament removed');
      set({ placed: list.slice(-40) });
    }
    function start(e, key, from) {
      if (e.button > 0 || (qr && qr.mode === 'qr')) return;
      drag = { key: key, from: from, x0: e.clientX, y0: e.clientY, on: false };
      document.addEventListener('pointermove', move, { passive: false });
      document.addEventListener('pointerup', end);
      document.addEventListener('pointercancel', end);
    }
    document.querySelectorAll('.orn').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { start(e, b.dataset.orn, -1); });
      b.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
    wrap.addEventListener('pointerdown', function (e) {
      var h = tree.placedAt(e.clientX, e.clientY);
      if (!h) return;
      var i = h.idx;
      if (h.auto !== undefined) {               // take over the automatic ornaments as individual ones
        var autos = tree.autoAsPlaced();
        i = h.auto;
        set({ placed: autos.concat(state.placed).slice(0, 40), baubles: false });
      }
      start(e, state.placed[i].k, i);
    });
  })();

  // ---- custom cursor: lilac pixel + fading lilac line (mouse only) -----
  (function () {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var cv = $('trail'), ctx = cv.getContext('2d'), dpr = 1, W = 0, H = 0;
    var pts = [], mouse = null, overUI = false, LIFE = 0.55; // seconds a piece of line stays
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    window.addEventListener('resize', size); size();
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      overUI = !!(e.target.closest && e.target.closest('.panel, .viewer-bar, .brand, .menu'));
      mouse = { x: e.clientX, y: e.clientY };
      if (!reduce) pts.push({ x: e.clientX, y: e.clientY, t: performance.now() / 1000 });
    });
    document.addEventListener('pointerleave', function () { mouse = null; });
    document.documentElement.addEventListener('mouseleave', function () { mouse = null; });
    function frame() {
      var now = performance.now() / 1000;
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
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

  renderTree(false);
  apply();
  // colour transitions only after the first paint, so a card opens in its own colours
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add('ready'); }); });
  // open: the tree assembles itself out of pixels
  var freeze = /[#&]p=([\d.]+)(i?)/.exec(location.hash); // dev aid: #p=0.5 freezes the QR morph, #p=0.5i the opening
  (img.decode ? img.decode() : Promise.resolve()).catch(function () {}).then(function () {
    if (freeze) { qr.freeze(+freeze[1], !!freeze[2]); return; }
    qr.intro();
  });
})();
