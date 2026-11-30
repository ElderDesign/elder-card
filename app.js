/*
 * Elder New Year card — page logic.
 * The card's settings live in the page URL (?tree=2&snow=0&baubles=0&msg=...),
 * so a link is the whole card: whoever opens it sees exactly what was made.
 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  // ---- trees (Figma: Holiday Campaign / elementi_dark / Jelka 1-3) -------
  // Bauble spots are fractions of the tree box: x, y, size (of tree width), ornament file.
  var TREES = {
    '1': { name: 'Classic', src: 'assets/trees/tree1.svg', ar: 662.595 / 853.193, spots: [
      [0.60, 0.20, 0.11, 7], [0.40, 0.31, 0.10, 6], [0.56, 0.43, 0.12, 3], [0.33, 0.52, 0.12, 1],
      [0.72, 0.60, 0.10, 5], [0.46, 0.66, 0.11, 2], [0.22, 0.80, 0.11, 8], [0.62, 0.84, 0.13, 4], [0.84, 0.86, 0.10, 7] ] },
    '2': { name: 'Swirl', src: 'assets/trees/tree2.svg', ar: 769.033 / 920.129, spots: [
      [0.56, 0.17, 0.09, 6], [0.42, 0.29, 0.10, 7], [0.66, 0.38, 0.11, 3], [0.36, 0.50, 0.12, 5],
      [0.70, 0.56, 0.10, 1], [0.50, 0.66, 0.11, 2], [0.24, 0.73, 0.10, 8], [0.66, 0.82, 0.12, 4], [0.86, 0.90, 0.09, 7] ] },
    '3': { name: 'Wave', src: 'assets/trees/tree3.svg', ar: 643.046 / 888.681, spots: [
      [0.50, 0.17, 0.10, 6], [0.38, 0.30, 0.10, 4], [0.62, 0.36, 0.11, 7], [0.46, 0.48, 0.12, 5],
      [0.74, 0.54, 0.10, 1], [0.30, 0.62, 0.11, 2], [0.58, 0.70, 0.12, 3], [0.22, 0.86, 0.11, 8], [0.74, 0.88, 0.12, 6] ] }
  };
  var ORDER = ['1', '2', '3'];
  var DEFAULT_MSG = 'Happy New Year';

  // ---- state from the URL ---------------------------------------------
  var params = new URLSearchParams(location.search);
  var state = {
    tree: TREES[params.get('tree')] ? params.get('tree') : null,
    snow: params.get('snow') !== '0',
    baubles: params.get('baubles') !== '0',
    msg: (params.get('msg') || '').slice(0, 40)
  };

  var qr = null; // set up below
  var wrap = $('tree-wrap'), img = $('tree-img'), layer = $('baubles-layer');
  var hint = $('hint'), msgInput = $('msg'), greeting = $('greeting');

  // ---- tree chips -----------------------------------------------------
  ORDER.forEach(function (key) {
    var t = TREES[key];
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.tree = key;
    b.setAttribute('aria-label', t.name);
    b.innerHTML = '<img src="' + t.src + '" alt=""><span>' + t.name + '</span>';
    b.addEventListener('click', function () { pickTree(key); });
    $('trees').appendChild(b);
  });

  function renderTree(animate) {
    var key = state.tree || '1';
    var t = TREES[key];
    wrap.style.setProperty('--ar', t.ar);
    img.src = t.src;
    layer.innerHTML = '';
    t.spots.forEach(function (s, i) {
      var o = document.createElement('img');
      o.className = 'bauble';
      o.src = 'assets/orn/' + s[3] + '.svg';
      o.alt = '';
      o.style.left = (s[0] * 100) + '%';
      o.style.top = (s[1] * 100) + '%';
      o.style.width = (s[2] * 100) + '%';
      o.style.animationDelay = (-i * 0.9) + 's';
      layer.appendChild(o);
    });
    if (animate) { wrap.classList.remove('grow'); void wrap.offsetWidth; wrap.classList.add('grow'); }
  }

  function syncUI() {
    document.querySelectorAll('.chip').forEach(function (c) {
      c.setAttribute('aria-pressed', c.dataset.tree === (state.tree || '1') ? 'true' : 'false');
    });
    $('tree-name').textContent = TREES[state.tree || '1'].name;
    hint.textContent = qr && qr.mode === 'qr' ? 'Scan it, or click to see the tree' : 'Click the tree for its QR code';
    layer.classList.toggle('off', !state.baubles);
    $('snow-on').checked = state.snow;
    $('baubles-on').checked = state.baubles;
    snow.on = state.snow;
    $('snow').classList.toggle('off', !state.snow);
    greeting.textContent = state.msg || DEFAULT_MSG;
  }

  function cardURL() {
    var p = new URLSearchParams();
    if (state.tree) p.set('tree', state.tree);
    if (!state.snow) p.set('snow', '0');
    if (!state.baubles) p.set('baubles', '0');
    if (state.msg) p.set('msg', state.msg);
    var q = p.toString();
    return location.origin + location.pathname + (q ? '?' + q : '');
  }
  function writeURL() {
    try { history.replaceState(null, '', cardURL()); } catch (e) { /* sandboxed preview */ }
    if (qr) qr.refresh();
  }

  function pickTree(key) {
    var changed = key !== state.tree;
    state.tree = key;
    if (qr && qr.mode !== 'tree') { renderTree(false); writeURL(); qr.toTree(); syncUI(); return; }
    if (changed) renderTree(true);
    writeURL(); syncUI();
  }

  $('snow-on').addEventListener('change', function (e) { state.snow = e.target.checked; writeURL(); syncUI(); });
  $('baubles-on').addEventListener('change', function (e) { state.baubles = e.target.checked; writeURL(); syncUI(); });
  msgInput.value = state.msg;
  msgInput.addEventListener('input', function () { state.msg = msgInput.value.slice(0, 40); writeURL(); syncUI(); });

  // ---- share menu -----------------------------------------------------
  var shareBtn = $('share'), menu = $('menu'), toast = $('toast'), toastT;
  function showToast(t) { toast.textContent = t; toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 1800); }
  function setMenu(open) { menu.hidden = !open; shareBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  shareBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(menu.hidden); });
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  menu.addEventListener('click', function (e) {
    var btn = e.target.closest('button'); if (!btn) return;
    var url = cardURL(), text = 'A New Year card for you, from Elder';
    var a = btn.dataset.action;
    if (a === 'copy') {
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(
        function () { showToast('Link copied'); }, function () { window.prompt('Copy this link', url); });
    } else if (a === 'whatsapp') {
      window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
    } else if (a === 'email') {
      location.href = 'mailto:?subject=' + encodeURIComponent(text) + '&body=' + encodeURIComponent(url);
    } else if (a === 'qr') {
      qr.download();
    } else if (a === 'linkedin') {
      window.open('https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url), '_blank', 'noopener');
    }
    setMenu(false);
  });

  // ---- snow (Figma "pahulja": thin grey asterisks + soft blurred dots) --
  var snow = (function () {
    var cv = $('snow'), ctx = cv.getContext('2d');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = 0, H = 0, dpr = 1, flakes = [];
    var api = { on: true };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var n = Math.round(Math.min(110, (W * H) / 11000));
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push(make(true));
    }
    function make(anywhere) {
      var star = Math.random() < 0.6;
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : -20,
        r: star ? 4 + Math.random() * 9 : 2 + Math.random() * 3.5,
        star: star, blur: Math.random() < 0.35,
        a: 0.25 + Math.random() * 0.45,
        vy: 12 + Math.random() * 26, sway: 8 + Math.random() * 18, ph: Math.random() * 6.28,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.6
      };
    }
    function drawStar(f) {
      // 8 thin spikes, like the Figma snowflake
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
      ctx.beginPath();
      for (var k = 0; k < 16; k++) {
        var ang = k * Math.PI / 8, rr = k % 2 ? f.r * 0.28 : f.r;
        ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    var last = 0;
    function frame(t) {
      var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (api.on) {
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          if (!reduce) { f.y += f.vy * dt; f.ph += dt * 0.8; f.rot += f.vr * dt; }
          var x = f.x + Math.sin(f.ph) * f.sway;
          if (f.y > H + 20) { flakes[i] = make(false); continue; }
          ctx.globalAlpha = f.a;
          ctx.fillStyle = '#B9B6BA';
          ctx.filter = f.blur ? 'blur(' + (f.star ? 1.6 : 2.2) + 'px)' : 'none';
          if (f.star) { var ox = f.x; f.x = x; drawStar(f); f.x = ox; }
          else { ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.283); ctx.fill(); }
        }
        ctx.filter = 'none'; ctx.globalAlpha = 1;
      }
      requestAnimationFrame(frame);
    }
    window.addEventListener('resize', resize);
    resize(); requestAnimationFrame(frame);
    return api;
  })();


  // ---- QR code (Elder lilac): the tree grows out of it, a click turns it back --
  qr = (function () {
    var LILAC = '#9C7DFF', BG = '#262224';
    var cv = $('qr'), ctx = cv.getContext('2d'), stage = $('stage');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = 0, H = 0, dpr = 1, mods = null, n = 0, url = '', parts = [], pts = null, ptsKey = '';
    var api = { mode: 'tree' }, p = 0, raf = 0; // p: 0 = QR, 1 = tree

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
    // QR square centred on the tree
    function geo() {
      var s = stage.getBoundingClientRect(), t = wrap.getBoundingClientRect();
      var side = Math.min(t.width * 1.05, t.height * 0.78, W - 32);
      var cx = t.left - s.left + t.width / 2, cy = t.top - s.top + t.height / 2;
      return { x: cx - side / 2, y: cy - side / 2, side: side, t: { x: t.left - s.left, y: t.top - s.top, w: t.width, h: t.height } };
    }
    // points inside the tree drawing, where the QR pixels fly to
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
    function build() {
      url = cardURL(); mods = matrix(url); n = mods.length;
      var N = n + Q * 2, g = geo(), m = g.side / N, tp = treePoints(g);
      parts = [];
      // the light (lilac) cells fly; the dark ones are the background showing through
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var rr = r - Q, cc = c - Q;
        var dark = rr >= 0 && cc >= 0 && rr < n && cc < n && mods[rr][cc];
        if (dark) continue;
        var q = tp[(Math.random() * tp.length) | 0];
        parts.push({ x0: g.x + c * m, y0: g.y + r * m, x1: g.t.x + q[0], y1: g.t.y + q[1],
          d: (1 - r / N) * 0.3 + Math.random() * 0.12, arc: (Math.random() - 0.5) * 60 });
      }
      api.g = g; api.m = m;
    }
    function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      wrap.style.opacity = ease(clamp((p - 0.45) / 0.55));
      if (p >= 1 || !parts.length) return;
      var g = api.g, m = api.m;
      // plain dark plate under the code so the grid lines do not cross the dark modules
      ctx.globalAlpha = 1 - clamp(p / 0.35);
      ctx.fillStyle = BG; ctx.fillRect(g.x, g.y, g.side, g.side);
      ctx.fillStyle = LILAC;
      for (var i = 0; i < parts.length; i++) {
        var o = parts[i], l = ease(clamp((p - o.d) / 0.55));
        var s = m * (1 - l) + 3 * l + 0.4 * (1 - l); // a hair of overlap keeps the QR seamless
        var x = o.x0 + (o.x1 - o.x0) * l + Math.sin(l * Math.PI) * o.arc;
        var y = o.y0 + (o.y1 - o.y0) * l;
        ctx.globalAlpha = 1 - clamp((l - 0.6) / 0.4);
        ctx.fillRect(x, y, s, s);
      }
      ctx.globalAlpha = 1;
    }
    function run(to, ms) {
      cancelAnimationFrame(raf);
      if (reduce) { p = to; draw(); return; }
      var from = p, t0 = 0;
      function step(t) {
        if (!t0) t0 = t;
        var k = clamp((t - t0) / ms);
        p = from + (to - from) * k; draw();
        if (k < 1) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }
    api.toTree = function () { api.mode = 'tree'; wrap.setAttribute('aria-label', 'Show the QR code'); build(); run(1, 1500); syncUI(); };
    api.toQR = function () { api.mode = 'qr'; wrap.setAttribute('aria-label', 'Show the tree'); build(); run(0, 1300); syncUI(); };
    api.freeze = function (v) { cancelAnimationFrame(raf); build(); p = v; draw(); };
    api.toggle = function () { if (api.mode === 'qr') api.toTree(); else api.toQR(); };
    api.refresh = function () { if (cardURL() !== url) { build(); draw(); } };
    api.download = function () {
      var m = matrix(cardURL()), c = m.length, quiet = 4, px = Math.max(8, Math.floor(1024 / (c + quiet * 2)));
      var oc = document.createElement('canvas'), side = (c + quiet * 2) * px;
      oc.width = oc.height = side;
      var o = oc.getContext('2d');
      o.fillStyle = LILAC; o.fillRect(0, 0, side, side);
      o.fillStyle = BG;
      for (var r = 0; r < c; r++) for (var k = 0; k < c; k++) if (m[r][k]) o.fillRect((k + quiet) * px, (r + quiet) * px, px, px);
      var a = document.createElement('a');
      a.download = 'elder-new-year-qr.png'; a.href = oc.toDataURL('image/png');
      document.body.appendChild(a); a.click(); a.remove();
      showToast('QR code saved');
    };

    wrap.addEventListener('click', api.toggle);
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); api.toggle(); } });
    window.addEventListener('resize', function () { size(); pts = null; build(); draw(); });
    size(); wrap.style.opacity = 0;
    return api;
  })();

  renderTree(false);
  syncUI();
  // open as a QR code, then let the tree grow out of it
  qr.mode = 'qr'; syncUI();
  var freeze = /[#&]p=([\d.]+)/.exec(location.hash); // dev aid: #p=0.5 freezes the morph
  (img.decode ? img.decode() : Promise.resolve()).catch(function () {}).then(function () {
    qr.refresh(); qr.toQR();
    if (freeze) { qr.freeze(+freeze[1]); return; }
    setTimeout(qr.toTree, 1100);
  });
})();
