/* The line. Three things, all optional to reading the page:
   1. The rain: Matrix glyphs falling on a canvas behind the city.
   2. The ride: as each stop is read, the camera flies over the tilted map
      to its station, the tram follows the line, and the building there
      rises.
   3. The decode: each heading resolves out of glyphs as its stop arrives.
   With reduced motion the rain is a still frame, the camera cuts between
   stations and nothing decodes. Without this file the page is the stops
   over a still overview of the line. */
(function () {
  'use strict';

  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789';

  /* ---- 1. the rain ------------------------------------------------------ */
  var cv = document.querySelector('.rain');
  if (cv && cv.getContext) (function () {
    var cx = cv.getContext('2d'), fs = 18, W, H, drops = [], last = 0;
    function size() {
      W = cv.width = innerWidth; H = cv.height = innerHeight;
      var cols = Math.ceil(W / fs);
      drops = [];
      for (var i = 0; i < cols; i++) drops.push(-Math.random() * H / fs);
      cx.fillStyle = '#010803'; cx.fillRect(0, 0, W, H);
    }
    function step() {
      cx.fillStyle = 'rgba(1, 8, 3, 0.14)';
      cx.fillRect(0, 0, W, H);
      cx.font = fs + 'px monospace';
      for (var i = 0; i < drops.length; i++) {
        var y = drops[i] * fs;
        var ch = GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
        cx.fillStyle = Math.random() < 0.08 ? '#d4ffe2' : '#00ff66';
        cx.fillText(ch, i * fs, y);
        if (y > H && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 1;
      }
    }
    function loop(t) {
      if (!document.hidden && t - last > 45) { last = t; step(); }
      requestAnimationFrame(loop);
    }
    size();
    addEventListener('resize', function () { size(); if (still) for (var i = 0; i < 60; i++) step(); });
    if (still) { for (var i = 0; i < 60; i++) step(); }
    else requestAnimationFrame(loop);
  })();

  /* ---- 3. the decode (set up before the ride, which triggers it) -------- */
  var decs = {};
  Array.prototype.forEach.call(document.querySelectorAll('[data-decode]'), function (el) {
    var text = el.textContent;
    el.textContent = '';
    var sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text;
    var dec = document.createElement('span'); dec.className = 'dec'; dec.setAttribute('aria-hidden', 'true'); dec.textContent = text;
    el.appendChild(sr); el.appendChild(dec);
    var stop = el.closest('.stop');
    if (stop) decs[stop.dataset.key] = { el: dec, text: text, done: false };
  });
  function decode(d) {
    if (!d || d.done || still) return;
    d.done = true;
    var start = performance.now(), dur = 700;
    d.el.classList.add('is-scrambling');
    (function tick(now) {
      var p = Math.min(1, (now - start) / dur), n = Math.floor(p * d.text.length), out = '';
      for (var i = 0; i < d.text.length; i++) {
        var c = d.text.charAt(i);
        out += (i < n || c === ' ') ? c : GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
      }
      d.el.textContent = out;
      if (p < 1) requestAnimationFrame(tick);
      else { d.el.textContent = d.text; d.el.classList.remove('is-scrambling'); }
    })(start);
  }

  /* ---- 2. the ride ------------------------------------------------------ */
  var world = document.querySelector('.world');
  var tram = document.querySelector('.tram');
  var stops = Array.prototype.slice.call(document.querySelectorAll('.stop'));
  if (!world || !stops.length) return;

  var stns = {};
  Array.prototype.forEach.call(document.querySelectorAll('.stn'), function (s) { stns[s.dataset.key] = s; });
  var barStop = document.querySelector('.bar__stop');
  if (barStop) barStop.previousElementSibling.textContent = 'Next stop';
  var bar = document.querySelector('.bar');

  /* The tram's route, in map units: the line, then down the after-hours
     branch and back, then out along the dashed line to the last stop. */
  var route = [[300, 1250], [600, 1250], [850, 1000], [1150, 1000], [1400, 750], [1600, 750], [1800, 750],
    [1800, 1050], [1400, 1050], [1800, 1050], [1800, 750], [2050, 500], [2300, 500]];
  var len = [0];
  for (var i = 1; i < route.length; i++) {
    len.push(len[i - 1] + Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]));
  }
  function along(d) {
    for (var i = 1; i < route.length; i++) {
      if (d <= len[i] || i === route.length - 1) {
        var t = (d - len[i - 1]) / (len[i] - len[i - 1] || 1);
        return [route[i - 1][0] + (route[i][0] - route[i - 1][0]) * t, route[i - 1][1] + (route[i][1] - route[i - 1][1]) * t];
      }
    }
  }

  /* where the camera looks for each stop: map point, zoom, spin, route index */
  var CAM = {
    hero: [1300, 900, 0.42, -12, 0], trinity: [300, 1250, 1, -16, 0], rmit: [600, 1250, 1, 10, 1],
    myer: [850, 1000, 1, -14, 2], azured: [1150, 1000, 1, 12, 3], trs: [1400, 750, 0.95, -10, 4],
    certs: [1600, 750, 0.85, 6, 5], iph: [1800, 750, 1.05, -8, 6], poker: [1800, 1050, 1, 14, 7],
    offclock: [1400, 1050, 1, -12, 8], next: [2200, 560, 0.8, 4, 12]
  };
  var keys = stops.map(function (s) { return s.dataset.key; });
  var queued = false, current = null;

  function frame() {
    queued = false;
    var vw = innerWidth, vh = innerHeight, wide = vw > 800, mid = vh * 0.5;
    var centers = stops.map(function (s) { var r = s.getBoundingClientRect(); return r.top + r.height / 2; });
    var i = 0, f = 0;
    if (centers[0] >= mid) { i = 0; f = 0; }
    else if (centers[centers.length - 1] <= mid) { i = centers.length - 2; f = 1; }
    else {
      for (var k = 0; k < centers.length - 1; k++) {
        if (centers[k] <= mid && centers[k + 1] > mid) { i = k; f = (mid - centers[k]) / (centers[k + 1] - centers[k]); break; }
      }
    }
    var t = still ? (f < 0.5 ? 0 : 1) : f * f * (3 - 2 * f);
    var a = CAM[keys[i]], b = CAM[keys[i + 1]] || a;
    var x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
    var z = a[2] + (b[2] - a[2]) * t, rz = a[3] + (b[3] - a[3]) * t;
    var ox = vw * (wide ? 0.68 : 0.5), oy = vh * (wide ? 0.58 : 0.36);
    var zoom = z * (wide ? 1 : 0.6);
    world.style.setProperty('--rz', rz.toFixed(2));
    world.style.transform = 'translate(' + ox.toFixed(1) + 'px,' + oy.toFixed(1) + 'px) rotateX(56deg) rotateZ(' + rz.toFixed(2) +
      'deg) scale(' + zoom.toFixed(4) + ') translate(' + (-x).toFixed(1) + 'px,' + (-y).toFixed(1) + 'px)';

    var p = along(len[a[4]] + (len[b[4]] - len[a[4]]) * t);
    if (tram) tram.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px) translateZ(6px)';

    var near = keys[f < 0.5 ? i : i + 1] || keys[i];
    if (near !== current) {
      current = near;
      Object.keys(stns).forEach(function (key) { stns[key].classList.toggle('is-on', key === near); });
      var sign = stns[near] && stns[near].querySelector('.sign b');
      if (barStop) {
        barStop.textContent = near === 'hero' ? 'Trinity College' : (sign ? sign.textContent : '');
        barStop.previousElementSibling.textContent = near === 'hero' ? 'Next stop' : 'Now at';
      }
      decode(decs[near]);
    }
    if (bar) bar.style.setProperty('--ride', ((i + f) / (stops.length - 1)).toFixed(4));
  }
  function req() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  req();
})();
