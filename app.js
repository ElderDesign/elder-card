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
    hint.textContent = state.tree ? 'Share it with someone' : 'Pick a tree';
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
  }

  function pickTree(key) {
    var changed = key !== state.tree;
    state.tree = key;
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

  renderTree(false);
  syncUI();
})();
