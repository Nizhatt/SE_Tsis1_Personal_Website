/*
 * ski.js — "Winter descent" on the Interests page.
 *
 * The section is pinned (position: sticky) while the visitor scrolls through it. Scroll progress
 * p (0…1) drives everything, forwards and backwards:
 *   - a chase camera behind a drawn pair of skis (inline SVG): wide opening view → closer while
 *     descending → leaning in the turns → fast run → slowing down and pulling back over the valley;
 *   - layered winter scenery (sky, far range, haze, valley, near range with forest, slope, mist)
 *     moving at different speeds, and side trees / snow waves placed with a simple perspective
 *     projection, so it feels like moving through space and not like a picture sliding up;
 *   - the skis themselves: side to side opposite each caption, curved crossings, a spin and a jump,
 *     a snow plough, three ski designs and a coloured glow;
 *   - a canvas with falling snow (runs on its own clock) and snow powder thrown out in the turns.
 * Captions (.ski-cap with data-from / data-to) fade in and out, a big title splits apart at the
 * start, fog thickens between chapters, a small ring shows progress.
 *
 * Smoothness: the shown progress eases towards the scroll position (like a "scrub"); the skis and the
 * camera follow with a little inertia; every moving element changes only transform / opacity.
 * No animation library: the site has no dependencies (docs/03_design.md, DD-04).
 * Phones: fewer trees and snowflakes, no speed lines. prefers-reduced-motion: one still view,
 * captions shown as a list.
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function mix(a, b, t) { return a + (b - a) * t; }
  /* write a style only when it really changed: fewer style recalculations per frame */
  function put(el, prop, v) {
    var c = el.__c || (el.__c = {});
    if (c[prop] === v) return;
    c[prop] = v;
    if (prop.charAt(0) === "-") el.style.setProperty(prop, v); else el.style[prop] = v;
  }
  function ease(t) { t = clamp(t, 0, 1); return 0.5 - 0.5 * Math.cos(Math.PI * t); }   // sine: soft start and stop
  function track(K, p, arc) {
    var i = 0;
    while (i < K.length - 2 && p > K[i + 1][0]) i++;
    var a = K[i], b = K[i + 1], u = seg(p, a[0], b[0]), t = ease(u), o = [];
    for (var j = 1; j < a.length; j++) o.push(mix(a[j], b[j], t));
    if (arc && Math.abs(b[1] - a[1]) > 0.1) o[1] += Math.sin(Math.PI * u) * 0.06;   // crossing: a curve, not a straight line
    return o;
  }

  /* Skis. Holds match the captions (side opposite the text); moves happen between them.
     p, x (share of width from centre), y (share of height), rotate (deg, cumulative),
     spread, toe (deg, + = tips together), scale, glow colour, ski design */
  var SKI = [
    [0.000,  0.00,  0.36,   0, 1.0,  0, 0.62, 0, 0],   // standing at the top
    [0.100,  0.00,  0.33,   0, 1.0,  0, 0.66, 0, 0],
    [0.155,  0.22,  0.20, -10, 1.0,  0, 0.85, 1, 0],
    [0.215,  0.22,  0.20, -10, 1.0,  0, 0.85, 1, 0],
    [0.280, -0.22,  0.20, 374, 1.0,  0, 0.85, 2, 0],   // a full spin on the way across
    [0.345, -0.22,  0.20, 374, 1.0,  0, 0.85, 2, 0],
    [0.410,  0.24,  0.21, 352, 2.4,  4, 0.85, 3, 1],   // snow plough, new skis
    [0.475,  0.24,  0.21, 352, 2.4,  4, 0.85, 3, 1],
    [0.540, -0.24,  0.20, 370, 0.85, 0, 0.85, 0, 1],
    [0.605, -0.24,  0.20, 370, 0.85, 0, 0.85, 0, 1],
    [0.640,  0.00,  0.10, 537, 1.0,  0, 1.05, 1, 1],   // jump: up, bigger, spinning
    [0.680,  0.22,  0.20, 704, 1.0,  0, 0.85, 1, 1],
    [0.735,  0.22,  0.20, 704, 1.0,  0, 0.85, 1, 1],
    [0.800, -0.22,  0.20, 732, 1.1, -6, 0.85, 2, 2],   // tips apart, aurora skis
    [0.865, -0.22,  0.20, 732, 1.1, -6, 0.85, 2, 2],
    [0.950,  0.00,  0.39, 720, 0.9,  0, 0.34, 4, 2],   // small, far ahead on the slope, under the last caption
    [1.000,  0.00,  0.39, 720, 0.9,  0, 0.34, 4, 2]
  ];
  /* Camera: p, horizon (share of height), zoom, speed (slope units per unit of p) */
  var CAM = [
    [0.00, 0.56, 1.00, 0.0],   // 1 · mountain start: wide view
    [0.10, 0.56, 1.00, 0.0],
    [0.22, 0.47, 1.07, 1.0],   // 2 · first descent: closer, picking up speed
    [0.36, 0.45, 1.09, 1.1],
    [0.50, 0.44, 1.10, 1.4],   // 3 · turns
    [0.62, 0.44, 1.10, 1.5],
    [0.69, 0.42, 1.15, 2.6],   // 4 · fast descent
    [0.86, 0.42, 1.15, 2.6],
    [0.97, 0.60, 0.96, 0.0],   // 5 · slowing down, pulling back over the valley
    [1.00, 0.60, 0.96, 0.0]
  ];
  /* distance down the slope for every p (sum of the speed), so the scenery never jumps */
  var DN = 400, DIST = [0];
  for (var di = 1; di <= DN; di++) DIST.push(DIST[di - 1] + track(CAM, (di - 0.5) / DN)[2] / DN);
  var RUN = 64 / DIST[DN];
  function dist(p) { var x = clamp(p, 0, 1) * DN, i = Math.min(DN - 1, Math.floor(x)); return mix(DIST[i], DIST[i + 1], x - i) * RUN; }

  function init() {
    var scene = document.getElementById("ski-scene");
    if (!scene) return;
    var sticky = scene.querySelector(".ski-sticky");
    var caps = [].map.call(scene.querySelectorAll(".ski-cap"), function (c) {
      return { el: c, from: parseFloat(c.getAttribute("data-from")), to: parseFloat(c.getAttribute("data-to")) };
    });

    /* "Skip the animation": fast-forward through the pinned scene (see siteFastForward in main.js) */
    var skip = scene.querySelector(".kin-skip");
    var after = skip && document.getElementById(skip.getAttribute("href").slice(1));
    if (skip && after) skip.addEventListener("click", function (e) {
      e.preventDefault();
      window.siteFastForward(after);
    });

    if (reduceMotion) { scene.classList.add("is-static"); return; }

    var $ = function (s) { return scene.querySelector(s); };
    var world = $(".ski-world"), dawn = $(".ski-sky-dawn"), far = $(".ski-far"), haze = $(".ski-haze"),
        valley = $(".ski-valley"), mid = $(".ski-mid"), slope = $(".ski-slope"), mist = $(".ski-mist"),
        treesBox = $(".ski-trees"), speedEl = $(".ski-speed"), canvas = $(".ski-snow"), rig = $(".ski-rig");
    var skis = [].slice.call(scene.querySelectorAll(".ski-one"));
    var skins = skis.map(function (s) { return [].slice.call(s.querySelectorAll(".ski-skin")); });
    var glows = [].slice.call(scene.querySelectorAll(".ski-glow span"));

    var W = 1, H = 1, narrow = false, tablet = false, skiW = 40, skiH = 400, leverH = 300;
    var lever = $(".ski-lever"), knob = $(".ski-lever-knob"), lfill = $(".ski-lever-fill"), ltrack = $(".ski-lever-track");
    var dragging = false, glide = false, gv = 0;          // gv: speed of the lever ride (progress per second)
    var OMEGA = 2.4, RIDE = 0.45;                           // lever ride: a soft spring that catches up in about 2 s, never faster than the whole run in ~2 s
    var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    function measure() {
      W = sticky.clientWidth; H = sticky.clientHeight;
      narrow = W <= 820; tablet = !narrow && (W <= 1100 || coarse);
      skiW = skis[0].offsetWidth || 40; skiH = skis[0].offsetHeight || 400;
      if (ltrack) leverH = ltrack.clientHeight || 300;
    }
    measure();

    /* side trees and snow waves: x in half-widths of the run, z = distance from the camera */
    var NS = "http://www.w3.org/2000/svg", SPAN = 14, Z0 = 0.5;
    var objs = [];
    function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }   // fixed "random": same scene every visit
    var perSide = narrow ? 6 : tablet ? 9 : 13;
    for (var t = 0; t < perSide * 2; t++) {
      var el = document.createElementNS(NS, "svg");
      el.setAttribute("class", "ski-tree");
      el.setAttribute("viewBox", "0 0 120 240");
      el.setAttribute("focusable", "false");
      var u = document.createElementNS(NS, "use");
      u.setAttribute("href", "#ski-tree-" + "abc".charAt(t % 3));
      el.appendChild(u);
      treesBox.appendChild(el);
      var side = t % 2 ? 1 : -1;
      objs.push({ el: el, x: side * (1.25 + rnd(t) * 1.9), z0: rnd(t + 50) * SPAN, s: 0.75 + rnd(t + 90) * 0.5, tree: true, zi: -1 });
    }
    for (var b = 0; b < (narrow ? 4 : 7); b++) {
      var be = document.createElement("span");
      be.className = "ski-bump";
      treesBox.insertBefore(be, treesBox.firstChild);
      objs.push({ el: be, x: (rnd(b + 200) - 0.5) * 1.6, z0: rnd(b + 300) * SPAN, s: 0.7 + rnd(b + 400) * 0.6, tree: false, zi: -1 });
    }

    function target() {
      var rect = scene.getBoundingClientRect();
      var top = parseFloat(getComputedStyle(sticky).top) || 0;
      var total = rect.height - sticky.offsetHeight;
      if (total <= 0) return 0;
      return clamp((top - rect.top) / total, 0, 1);
    }

    var pt = target(), pv = pt, running = false, last = 0;
    var S = null, settled = true, rdt = 1, jump = true;     // S: what is shown, follows the pose with inertia
    var view = { cx: 0, cy: 0, ang: 180, sc: 1, vx: 0, hz: 0.5, D: 0, p: 0, carve: 0 };   // shared with the snow canvas

    var word = $(".ski-word"), fog = $(".ski-fog"), ring = $(".ski-ring");
    var gaps = [];
    for (var g = 0; g + 1 < caps.length; g++) gaps.push((caps[g].to + caps[g + 1].from) / 2);

    function render(p) {
      scene.setAttribute("data-progress", p.toFixed(3));
      if (word) put(word, "--split", smooth(seg(p, 0.01, 0.1)).toFixed(3));
      if (ring) put(ring, "--p", p.toFixed(3));
      var flare = 0;
      gaps.forEach(function (m) { flare = Math.max(flare, 1 - Math.abs(p - m) / 0.045); });
      flare = smooth(flare);
      if (fog) {
        put(fog, "--fog", (0.3 * flare).toFixed(3));
        put(fog, "--drift", (p * 8).toFixed(2));   // small: the fog sheets must not slide far enough to show an edge
      }
      caps.forEach(function (c) {
        var show = (c.from <= 0 ? 1 : smooth(seg(p, c.from, c.from + 0.02))) * (1 - smooth(seg(p, c.to - 0.02, c.to)));
        put(c.el, "--show", show.toFixed(3));
      });

      /* target pose of the skis and the camera */
      var o = track(SKI, p, true), cam = track(CAM, p, false);
      var carve = smooth(seg(p, 0.1, 0.16)) * (1 - smooth(seg(p, 0.88, 0.94)));
      var th = p * Math.PI * 2 * 9;
      o[0] += Math.sin(th) * 0.03 * carve;
      o[2] -= Math.cos(th) * 7 * carve;
      if (narrow) {                                          // captions sit at the bottom on phones: skis stay above them
        o[0] *= 0.3;
        o[1] = mix(o[1], o[1] * 0.45 - 0.02, carve);       // only while the captions are at the bottom
        o[5] *= 0.75;
      }
      o.push(cam[0], cam[1]);                               // camera horizon and zoom get the same inertia
      if (!S) S = o.slice();
      var f = jump ? 1 : 1 - Math.pow(1 - 0.12, rdt);
      settled = true;
      for (var i = 0; i < o.length; i++) {
        var d = o[i] - S[i];
        S[i] = Math.abs(d) < 0.0005 ? o[i] : S[i] + d * f;
        if (S[i] !== o[i]) settled = false;
      }
      var vx = (o[0] - S[0]) * W;                           // how fast the skis are crossing: lean into it
      var bank = clamp(-vx * 0.12, -16, 16);
      var hz = S[8] - (narrow ? 0.15 : 0), zoom = S[9], base = narrow ? 0.41 : 0.56;
      var D = dist(p);

      /* camera: follows the skis a little, tilts in the turns, zooms */
      var pan = S[0] * 0.35;
      var tilt = clamp(bank * 0.22, -3.5, 3.5);
      put(world, "transform", "rotate(" + tilt.toFixed(2) + "deg) scale(" + (1 + Math.max(0, zoom - 1) * 0.6 + Math.abs(tilt) * 0.022).toFixed(4) + ")");   // never below 1: no empty edges
      var dh = (hz - base) * H;
      put(far, "transform", "translate3d(" + (-pan * W * 0.05).toFixed(1) + "px," + (dh * 0.85).toFixed(1) + "px,0) scale(" + (1 + (narrow ? 0 : D * 0.0012) + (zoom - 1) * 0.3).toFixed(4) + ")");
      put(mid, "transform", "translate3d(" + (-pan * W * 0.12).toFixed(1) + "px," + dh.toFixed(1) + "px,0) scale(" + (1 + (narrow ? 0 : D * 0.003) + (zoom - 1) * 0.6).toFixed(4) + ")");
      var open = smooth(seg(p, 0.86, 0.97));                // the forest thins out, the valley opens
      put(valley, "transform", "translate3d(" + (-pan * W * 0.08).toFixed(1) + "px," + (dh * 0.95).toFixed(1) + "px,0)");
      put(valley, "opacity", open.toFixed(3));
      put(haze, "transform", "translate3d(0," + (dh * 0.9).toFixed(1) + "px,0)");
      put(haze, "opacity", (0.65 + 0.35 * flare).toFixed(3));
      put(mist, "transform", "translate3d(0," + dh.toFixed(1) + "px,0)");
      var groundH = H * (1 - hz);
      var shift = -pan * W * 0.6;                          // vanishing point stays, the near snow slides: perspective changes
      put(slope, "transform", "translate3d(0," + dh.toFixed(1) + "px,0) skewX(" + (Math.atan2(shift, groundH) * 57.3).toFixed(2) + "deg)");
      put(dawn, "opacity", (0.15 + 0.7 * open).toFixed(3));
      if (speedEl && !narrow) put(speedEl, "opacity", (0.55 * smooth(seg(cam[2], 1.8, 2.6))).toFixed(3));

      var hzPx = hz * H, cx = W / 2, unit = (narrow ? 0.62 : 0.34) * W, zs = zoom;
      objs.forEach(function (ob) {
        var z = ((((ob.z0 - D) % SPAN) + SPAN) % SPAN) + Z0;
        var k = 0.9 / z;
        var x = cx + (ob.x * (1 + open * (ob.tree ? 1.4 : 0)) * unit - pan * W * 0.6) * k * zs;
        var y = hzPx + groundH * k * zs;
        var sc = ob.tree ? (H * 0.95 / 240) * k * ob.s * zs : k * ob.s * 2.2 * zs;
        var a = clamp((SPAN + Z0 - z) / 3, 0, 1) * (ob.tree ? 1 - open : 0.6) * clamp(z * 2 - 0.9, 0, 1);
        if (y - (ob.tree ? 236 : 45) * sc > H || a <= 0) { put(ob.el, "opacity", "0"); return; }   // out of view: no work
        put(ob.el, "transform", "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + sc.toFixed(4) + ")");
        put(ob.el, "opacity", a.toFixed(3));
        var zi = Math.round(1000 - z * 60);
        if (zi !== ob.zi) { ob.zi = zi; ob.el.style.zIndex = zi; }
      });

      /* the skis: tips point away from the camera (rotated 180°) */
      var ang = 180 + S[2] + bank;
      put(rig, "transform", "translate3d(" + (S[0] * W).toFixed(1) + "px," + (S[1] * H).toFixed(1) + "px,0) rotate(" + ang.toFixed(2) + "deg) scale(" + S[5].toFixed(3) + ")");
      var gap = skiW * 0.95 * S[3];
      skis.forEach(function (s, n) {
        var side = n ? 1 : -1;
        put(s, "transform", "translate3d(" + (side * gap).toFixed(1) + "px,0,0) rotate(" + (side * S[4]).toFixed(2) + "deg)");
        skins[n].forEach(function (k, i) { put(k, "opacity", clamp(1 - Math.abs(S[7] - i), 0, 1).toFixed(3)); });
      });
      var lit = 0.45 + 0.5 * flare;
      glows.forEach(function (gl, i) { put(gl, "opacity", (lit * clamp(1 - Math.abs(S[6] - i), 0, 1)).toFixed(3)); });

      /* the lever: under the finger while dragging, otherwise it shows where the run is */
      if (lever) {
        var lp = dragging || glide ? pt : p;               // the grip stays where it was left; the fill shows how far the ride has got
        put(knob, "transform", "translate3d(0," + (lp * leverH).toFixed(1) + "px,0)");
        put(lfill, "transform", "scaleY(" + p.toFixed(4) + ")");
        var now = String(Math.round(pt * 100));
        if (lever.getAttribute("aria-valuenow") !== now) lever.setAttribute("aria-valuenow", now);
      }

      view.cx = W / 2 + S[0] * W; view.cy = H / 2 + S[1] * H; view.ang = ang; view.sc = S[5];
      view.vx = vx; view.hz = hz; view.D = D; view.p = p; view.carve = carve;
    }

    function frame(now) {
      var dt = last ? clamp((now - last) / 16.67, 0.5, 8) : 1; last = now;
      var diff = pt - pv;
      if (glide) {
        /* lever ride: a critically damped spring, so the run speeds up and slows down softly
           (like a camera on a dolly) but is there in about two seconds, even after a fast pull */
        var sec = dt / 60;
        gv += (OMEGA * OMEGA * diff - 2 * OMEGA * gv) * sec;
        gv = clamp(gv, -RIDE, RIDE);
        pv += gv * sec;
        if (Math.abs(diff) < 0.0004 && Math.abs(gv) < 0.004) { pv = pt; gv = 0; }
      } else {
        gv = 0;
        pv = Math.abs(diff) < 0.0003 ? pt : pv + diff * (1 - Math.pow(1 - 0.14, dt));
      }
      rdt = dt; jump = false;
      render(pv);
      if (pv !== pt || !settled) requestAnimationFrame(frame);
      else { running = false; last = 0; if (!dragging) glide = false; gv = 0; }
    }
    function kick() {
      pt = target();
      if (!running) { running = true; requestAnimationFrame(frame); }
    }

    /* lever: pulling it scrolls the page to that point of the run; the scene then glides there */
    function goTo(p) {
      var rect = scene.getBoundingClientRect();
      var top = parseFloat(getComputedStyle(sticky).top) || 0;
      var y = window.pageYOffset + rect.top - top + (rect.height - sticky.offsetHeight) * clamp(p, 0, 1);
      var html = document.documentElement, prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      window.scrollTo(0, Math.round(y));
      html.style.scrollBehavior = prev;
      glide = true;
      kick();
    }
    function leverAt(clientY) {
      var r = ltrack.getBoundingClientRect();
      return clamp((clientY - r.top) / r.height, 0, 1);
    }
    if (lever) {
      lever.addEventListener("pointerdown", function (e) {
        if (e.button > 0) return;
        e.preventDefault();
        lever.focus({ preventScroll: true });
        if (lever.setPointerCapture) lever.setPointerCapture(e.pointerId);
        dragging = true;
        lever.classList.add("is-drag", "is-used");
        goTo(leverAt(e.clientY));
      });
      lever.addEventListener("pointermove", function (e) { if (dragging) goTo(leverAt(e.clientY)); });
      var stop = function () { dragging = false; lever.classList.remove("is-drag"); kick(); };
      lever.addEventListener("pointerup", stop);
      lever.addEventListener("pointercancel", stop);
      lever.addEventListener("keydown", function (e) {
        var step = { ArrowDown: 0.03, ArrowRight: 0.03, ArrowUp: -0.03, ArrowLeft: -0.03, PageDown: 0.15, PageUp: -0.15 }[e.key];
        var to = e.key === "Home" ? 0 : e.key === "End" ? 1 : step !== undefined ? pt + step : null;
        if (to === null) return;
        e.preventDefault();
        lever.classList.add("is-used");
        goTo(to);
      });
      window.addEventListener("wheel", function () { glide = false; }, { passive: true });
      window.addEventListener("touchstart", function (e) { if (!lever.contains(e.target)) glide = false; }, { passive: true });
    }

    /* "Play the run": the page scrolls through the scene by itself at a calm pace (about 28 s for the
       whole run), easing in and out; wheel, touch, keys or the lever take control back at once */
    var playBtn = $(".ski-play"), playing = false, ap = 0, apv = 0, apLast = 0, FULL = 28;
    function label(key) {
      var l = playBtn.querySelector(".ski-play-label");
      var dict = window.I18N && window.I18N[document.documentElement.lang];
      l.setAttribute("data-i18n", "interests." + key);
      if (dict && dict.interests && dict.interests[key]) l.textContent = dict.interests[key];
    }
    function stopPlay() {
      if (!playing) return;
      playing = false;
      playBtn.setAttribute("aria-pressed", "false");
      label("play");
    }
    function playStep(now) {
      if (!playing) return;
      var sec = apLast ? Math.min(0.05, (now - apLast) / 1000) : 0.016; apLast = now;
      var top = 1 / FULL;
      var want = ap > 0.985 ? top * 0.4 : top;              // eases into the last metres
      apv += (want - apv) * Math.min(1, sec * 1.5);           // and starts softly
      ap = Math.min(1, ap + apv * sec);
      goTo(ap);
      if (ap >= 1) { stopPlay(); return; }
      requestAnimationFrame(playStep);
    }
    if (playBtn) {
      playBtn.addEventListener("click", function () {
        if (playing) { stopPlay(); return; }
        ap = pt;
        if (ap > 0.995) { ap = 0; goTo(0); pv = pt; jump = true; render(pv); }   // at the end: start again from the top
        apv = 0; apLast = 0; playing = true;
        playBtn.setAttribute("aria-pressed", "true");
        label("pause");
        requestAnimationFrame(playStep);
      });
      var interrupt = function () { stopPlay(); };
      window.addEventListener("wheel", interrupt, { passive: true });
      window.addEventListener("touchstart", function (e) { if (!playBtn.contains(e.target)) stopPlay(); }, { passive: true });
      window.addEventListener("keydown", function (e) { if (e.target !== playBtn) stopPlay(); });
      if (lever) lever.addEventListener("pointerdown", interrupt);
    }

    /* ---------- snowfall and snow powder (canvas, own clock) ---------- */
    var ctx = canvas.getContext && canvas.getContext("2d");
    var dpr = 1, flakes = [], powder = [], visible = false, snowOn = false, lastT = 0, lastD = 0, camV = 0, clock = 0;
    function sizeCanvas() {
      if (!ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, narrow || coarse ? 1 : 1.5);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    function newFlake(f, anywhere) {
      f.d = 0.2 + Math.random() * 0.8;                       // depth: near flakes are bigger, faster, brighter
      f.x = Math.random(); f.y = anywhere ? Math.random() : -0.03;
      f.ph = Math.random() * 6.28; f.age = anywhere ? 1 : 0;
      return f;
    }
    if (ctx) {
      sizeCanvas();
      var count = narrow ? 60 : tablet ? 100 : 160;
      for (var n = 0; n < count; n++) flakes.push(newFlake({}, true));
    }
    function snow(now) {
      if (!visible) { snowOn = false; return; }
      var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016; lastT = now; clock += dt;
      /* camera speed through the snow, from the distance travelled */
      var v = (view.D - lastD) / Math.max(dt, 0.001); lastD = view.D;
      camV += (clamp(Math.abs(v), 0, 30) - camV) * Math.min(1, dt * 4);
      var flow = clamp(camV / 12, 0, 1.6);
      var vpx = 0.5, vpy = view.hz;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#eaf3fc"; ctx.strokeStyle = "#eaf3fc"; ctx.lineCap = "round";
      var streaks = !narrow && flow > 0.45;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.age = Math.min(1, f.age + dt * 1.5);
        var fx = Math.sin(clock * 0.7 + f.ph) * 0.012 * f.d + 0.006;
        var fy = 0.035 + 0.08 * f.d;
        var dx = f.x - vpx, dy = f.y - vpy;
        var rx = dx * flow * 0.9 * f.d, ry = dy * flow * 0.9 * f.d;   // moving through the snow: flakes stream away from the vanishing point
        f.x += (fx + rx) * dt; f.y += (fy + ry) * dt;
        if (f.y > 1.04 || f.x < -0.04 || f.x > 1.04) {
          newFlake(f, false);
          if (flow > 0.3) { f.x = vpx + (Math.random() - 0.5) * 0.7; f.y = vpy + (Math.random() - 0.6) * 0.35; }
        }
        var r = (0.5 + 2.1 * f.d) * (narrow ? 0.9 : 1);
        ctx.globalAlpha = (0.25 + 0.6 * f.d) * f.age;
        var px = f.x * W, py = f.y * H;
        if (streaks && f.d > 0.45) {                         // light motion blur at speed
          var len = flow * f.d * 22;
          var m = Math.sqrt(dx * dx + dy * dy) || 1;
          ctx.lineWidth = r * 1.4;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - dx / m * len, py - dy / m * len); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(px, py, r, 0, 6.283); ctx.fill();
        }
      }
      /* powder from the tails: thrown out of the turn, rising then settling and fading */
      var turn = Math.abs(view.vx) / 6 + view.carve * 0.35 * Math.abs(Math.sin(view.p * Math.PI * 18)) * Math.min(1, flow * 3) + flow * 0.25;
      var emit = Math.min(narrow ? 3 : 6, turn * (narrow ? 2 : 4));
      var a = view.ang * Math.PI / 180, L = skiH * 0.42 * view.sc;
      var tx = view.cx + Math.sin(a) * L, ty = view.cy - Math.cos(a) * L;   // where the tails are on screen
      var dir = view.vx > 0.5 ? -1 : view.vx < -0.5 ? 1 : (Math.random() < 0.5 ? -1 : 1);
      for (var e = 0; e < emit && powder.length < 260; e++) {
        powder.push({ x: tx + (Math.random() - 0.5) * skiW * 2.2, y: ty + (Math.random() - 0.5) * 10,
                      vx: dir * (40 + Math.random() * 200), vy: -(30 + Math.random() * 150) + flow * 80,
                      r: 0.6 + Math.random() * 1.6, life: 0, max: 0.6 + Math.random() * 0.8 });
      }
      for (var j = powder.length - 1; j >= 0; j--) {
        var q = powder[j];
        q.life += dt;
        if (q.life > q.max) { powder.splice(j, 1); continue; }
        q.vx *= 1 - dt * 1.8; q.vy += 260 * dt; q.vy *= 1 - dt * 1.2;
        q.x += q.vx * dt; q.y += q.vy * dt;
        var k = q.life / q.max;
        ctx.globalAlpha = 0.5 * (1 - k) * Math.min(1, q.life * 8);
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (1 + k * 1.5), 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(snow);
    }
    if (ctx && "IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !snowOn) { snowOn = true; lastT = 0; lastD = view.D; requestAnimationFrame(snow); }
      }).observe(scene);
    }

    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", function () { measure(); sizeCanvas(); jump = true; render(pv); kick(); });
    render(pv);
    lastD = view.D;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
