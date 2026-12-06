/* Run the live span to today, plot each part in as it arrives, mark the
   part crossing the middle of the viewport in the sheet index, and open the
   credential rows while the sheet prints. Everything else on this page is
   HTML and CSS: the credential rows are native <details>, the
   opening is a CSS animation gated by the two-line script in the <head>,
   and the sheet reads correctly with this file blocked. */
(function () {
  'use strict';

  /* The live span runs to today: the axis is January 2019 to January 2027,
     so a month is 1/96 of it. Without this script it runs to the axis end. */
  var live = document.querySelector('.lane[data-state="live"]');
  if (live) {
    var now = new Date();
    var months = (now.getFullYear() - 2019) * 12 + now.getMonth() + now.getDate() / 31;
    live.style.setProperty('--to', Math.min(100, months / 96 * 100).toFixed(2) + '%');
  }

  /* Plot each part as it reaches the reader. Armed only when the tab is
     visible, motion is welcome and the observer exists; otherwise nothing
     waits and the finished sheet is what loads. An element plots once. */
  var root = document.documentElement;
  var plots = Array.prototype.slice.call(document.querySelectorAll('[data-plot]'));
  function land(el) { el.classList.add('is-in'); }
  if (plots.length && 'IntersectionObserver' in window && !document.hidden &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var po = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        land(entry.target);
        po.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    plots.forEach(function (el) { po.observe(el); });
    root.classList.add('is-armed');
  }

  /* The showroom. With motion welcome it is a walk: the page scroll moves a
     camera down the aisle, each exhibit drawn from the vanishing point,
     presented, then passing by. The x-ray layer is a fixed copy of every
     exhibit laid exactly over the original each frame, shown through a
     lens at the cursor, or over the whole room with the X-ray button or
     the X key. */
  var show = document.getElementById('showroom');
  if (show) (function () {
    var exs = Array.prototype.slice.call(show.querySelectorAll('.ex'));
    var walkEl = show.querySelector('.walk');
    var stage = show.querySelector('.stage');
    var hall = show.querySelector('.hud__hall');
    var btn = document.querySelector('.xbtn');
    var walk = root.classList.contains('can-walk');
    var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    var R = 120, SP = 1000, D0 = 900;
    var px = -999, py = -999, inside = false, full = false, queued = false;

    if (walk) { show.style.setProperty('--n', exs.length); show.classList.add('is-walk'); }

    var xr = document.createElement('div');
    xr.className = 'xray';
    xr.setAttribute('aria-hidden', 'true');
    var twins = exs.map(function (ex) { var t = ex.cloneNode(true); xr.appendChild(t); return t; });
    var ring = document.createElement('div');
    ring.className = 'xray-lens';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(xr);
    document.body.appendChild(ring);
    if (btn) btn.hidden = false;
    if (!fine) {
      /* no cursor to carry the lens: point at the button instead */
      Array.prototype.forEach.call(show.querySelectorAll('.board__hint, .hud__hint'), function (el) {
        el.textContent = el.classList.contains('hud__hint') ? 'Scroll to walk · tap X-ray' : 'Scroll to walk in · tap X-ray';
      });
    }

    function frame() {
      queued = false;
      var vw = innerWidth, vh = innerHeight;
      var sr = show.getBoundingClientRect();
      var seen = sr.bottom > 0 && sr.top < vh;

      if (walk) {
        var r = walkEl.getBoundingClientRect();
        var p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
        var cam = p * (exs.length - 1) * SP;
        var off = vw < 720 ? vw * 0.05 : Math.min(vw * 0.24, 420), hor = vh * 0.42, drop = vh * 0.44;
        var best = null, bd = Infinity;
        stage.style.setProperty('--floor', (cam * 0.36).toFixed(1) + 'px');
        exs.forEach(function (ex, i) {
          var d = D0 + i * SP - cam;
          if (d < 80 || d > 5200) { ex.style.visibility = 'hidden'; return; }
          var sc = Math.min(2.4, D0 / d);
          var x = vw / 2 + (+ex.dataset.side) * off * sc, y = hor + drop * sc;
          ex.style.visibility = 'visible';
          ex.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-100%) scale(' + sc.toFixed(4) + ')';
          ex.style.opacity = (Math.min(1, (d - 80) / 320) * Math.min(1, (5200 - d) / 1800)).toFixed(3);
          ex.style.zIndex = Math.round(6000 - d);
          if (Math.abs(d - D0) < bd) { bd = Math.abs(d - D0); best = ex; }
        });
        if (best && hall) hall.textContent = best.querySelector('.ex__plate b').textContent;
      }

      exs.forEach(function (ex, i) {
        var t = twins[i], w = ex.offsetWidth, b = ex.getBoundingClientRect();
        if (!seen || !w || b.bottom < 0 || b.top > vh || getComputedStyle(ex).visibility === 'hidden') { t.style.display = 'none'; return; }
        t.style.display = '';
        t.style.width = w + 'px';
        t.style.transform = 'translate(' + b.left.toFixed(1) + 'px,' + b.top.toFixed(1) + 'px) scale(' + (b.width / w).toFixed(4) + ')';
        t.style.opacity = ex.style.opacity || '';
        t.style.zIndex = ex.style.zIndex;
      });

      var on = seen && (full || (fine && inside));
      if (!on) xr.style.clipPath = 'circle(0px at -999px -999px)';
      else if (full) xr.style.clipPath = 'inset(' + Math.max(0, sr.top).toFixed(0) + 'px 0 ' + Math.max(0, vh - sr.bottom).toFixed(0) + 'px 0)';
      else xr.style.clipPath = 'circle(' + R + 'px at ' + px + 'px ' + py + 'px)';
      ring.classList.toggle('is-on', on && !full);
      ring.style.transform = 'translate(' + (px - R) + 'px,' + (py - R) + 'px)';
    }
    function req() { if (!queued) { queued = true; requestAnimationFrame(frame); } }

    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    addEventListener('load', req);
    if (document.fonts) document.fonts.ready.then(req);
    show.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      px = e.clientX; py = e.clientY; inside = true; req();
    });
    show.addEventListener('pointerleave', function () { inside = false; req(); });
    function toggle() { full = !full; if (btn) btn.setAttribute('aria-pressed', String(full)); req(); }
    if (btn) btn.addEventListener('click', toggle);
    addEventListener('keydown', function (e) {
      var t = e.target;
      if ((e.key === 'x' || e.key === 'X') && !e.metaKey && !e.ctrlKey && !e.altKey &&
          !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !t.isContentEditable) toggle();
    });
    req();
  })();

  /* Print every credential in full. A closed <details> cannot be opened by
     CSS alone, so open the rows for the print run and close them after. */
  var opened = [];
  window.addEventListener('beforeprint', function () {
    plots.forEach(land);
    opened = Array.prototype.filter.call(
      document.querySelectorAll('details'),
      function (d) { return !d.open; }
    );
    opened.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    opened.forEach(function (d) { d.open = false; });
    opened = [];
  });

  var links = Array.prototype.slice.call(
    document.querySelectorAll('.index a[href^="#"]')
  );
  if (!links.length || !('IntersectionObserver' in window)) return;

  var byId = {};
  var targets = [];

  links.forEach(function (link) {
    var el = document.getElementById(link.hash.slice(1));
    if (!el) return;
    byId[el.id] = link;
    targets.push(el);
  });
  if (!targets.length) return;

  var current = null;
  var hit = null;

  function mark(el) {
    if (el === current) return;
    if (current) byId[current.id].removeAttribute('aria-current');
    current = el;
    if (current) byId[current.id].setAttribute('aria-current', 'true');
  }

  /* A phone shows three of the six entries; the rest are display:none. A part
     with no entry on screen is marked by the nearest entry above it that is,
     so the underline always names the stretch of the page the reader is in
     and a hidden link is never the one that carries the mark. */
  function nearestShown(el) {
    var i = targets.indexOf(el);
    while (i >= 0 && !byId[targets[i].id].getClientRects().length) i--;
    return i >= 0 ? targets[i] : null;
  }

  function sync() {
    mark(nearestShown(hit));
  }

  var seen = Object.create(null);

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      seen[entry.target.id] = entry.isIntersecting;
    });
    hit = null;
    targets.forEach(function (el) {
      if (seen[el.id]) hit = el;
    });
    sync();
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  targets.forEach(function (el) { io.observe(el); });

  /* Turning the phone across the 720px query shows or hides entries. */
  window.addEventListener('resize', sync);
})();
