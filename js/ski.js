/*
 * ski.js — "Mountain Journey": scroll-driven ski scene on the Interests page.
 *
 * The section is pinned (position: sticky) while the visitor scrolls through it.
 * Scroll progress p (0…1) is split into five stages, like a short film:
 *   1. Start   0.00–0.15  wide view of the mountain, the skier stands on the summit
 *   2. Descent 0.15–0.40  the camera follows; far mountains move slower, near trees faster
 *   3. Turns   0.40–0.65  the skier leans into each turn, snow sprays from the skis, the camera tilts
 *   4. Jump    0.65–0.85  a small kicker, time slows down in the air, landing
 *   5. Finish  0.85–1.00  the skier stops; the camera pulls back to a sunset panorama
 *
 * Everything is drawn in code (SVG); no images. The skier is a dark-navy silhouette
 * built from a tiny "skeleton" (hip, knee, shoulder, elbow…) so the pose can change smoothly.
 * prefers-reduced-motion: a single static frame, no pinning, no particles.
 */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var STAGES = [0, 0.15, 0.40, 0.65, 0.85, 1];

  /* ---------- small helpers ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function rng(seed) { // deterministic random, so the mountains look the same on every visit
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, t) {
    var x = hex(a), y = hex(b);
    return "rgb(" + Math.round(lerp(x[0], y[0], t)) + "," + Math.round(lerp(x[1], y[1], t)) + "," + Math.round(lerp(x[2], y[2], t)) + ")";
  }
  /* colour along a list of [p, colour] keys */
  function ramp(keys, p) {
    for (var i = 1; i < keys.length; i++) {
      if (p <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], smooth(seg(p, keys[i - 1][0], keys[i][0])));
    }
    return mix(keys[keys.length - 1][1], keys[keys.length - 1][1], 0);
  }
  /* number tables: [p, a, b, c…] rows, linear interpolation */
  function table(rows, p) {
    if (p <= rows[0][0]) return rows[0].slice(1);
    for (var i = 1; i < rows.length; i++) {
      if (p <= rows[i][0]) {
        var t = smooth(seg(p, rows[i - 1][0], rows[i][0]));
        return rows[i].slice(1).map(function (v, k) { return lerp(rows[i - 1][k + 1], v, t); });
      }
    }
    return rows[rows.length - 1].slice(1);
  }

  /* ---------- terrain: one monotone cubic curve y(x) used for drawing AND for the skier ---------- */
  var GP = [[-900, 980], [-300, 760], [100, 520], [330, 350], [500, 300], [640, 318], [900, 430], [1200, 570],
    [1500, 680], [1800, 750], [2100, 800], [2450, 870], [2800, 950], [3100, 1020], [3400, 1085], [3700, 1112], [4100, 1122], [5200, 1130]];
  var tangents = (function () {
    var n = GP.length, d = [], m = [];
    for (var i = 0; i < n - 1; i++) d.push((GP[i + 1][1] - GP[i][1]) / (GP[i + 1][0] - GP[i][0]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    return m;
  })();
  function ground(x) {
    var i = 0;
    while (i < GP.length - 2 && x > GP[i + 1][0]) i++;
    var x0 = GP[i][0], x1 = GP[i + 1][0], h = x1 - x0, t = clamp((x - x0) / h, 0, 1);
    var t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * GP[i][1] + (t3 - 2 * t2 + t) * h * tangents[i] +
      (-2 * t3 + 3 * t2) * GP[i + 1][1] + (t3 - t2) * h * tangents[i + 1];
  }
  var KICK_A = 2790, KICK_B = 2950, KICK_H = 40;          // the kicker (small jump ramp)
  function kick(x) { return x <= KICK_A || x >= KICK_B ? 0 : KICK_H * Math.pow((x - KICK_A) / (KICK_B - KICK_A), 1.8); }
  function surface(x) { return ground(x) - kick(x); }
  var LAND_X = 3330;
  var LIP_Y = ground(KICK_B) - KICK_H, LAND_Y = ground(LAND_X), AIR_H = 120;

  function angleAt(x) { return Math.atan2(surface(x + 2) - surface(x - 2), 4) * 180 / Math.PI; }

  /* ---------- the skier's path through the five stages ---------- */
  function skierState(p) {
    var x, y, air = false, pitch = null, lean = 0, spray = 0, s;
    if (p < 0.13) {
      x = 500;
    } else if (p < 0.40) {                                     // descent: accelerating
      x = 500 + 1100 * Math.pow(seg(p, 0.13, 0.40), 1.6);
      spray = 0.25 * seg(p, 0.2, 0.3);
    } else if (p < 0.65) {                                     // three carved turns
      var ph = seg(p, 0.40, 0.65);
      x = 1600 + 1190 * ph;
      var w = Math.sin(ph * Math.PI * 3);
      lean = 22 * w;
      spray = 0.15 + Math.pow(Math.abs(w), 1.4);
    } else if (p < 0.85) {                                     // the jump
      var q = seg(p, 0.65, 0.85);
      if (q < 0.15) { x = lerp(KICK_A, KICK_B, q / 0.15); }
      else if (q < 0.80) {
        var u = (q - 0.15) / 0.65;
        s = u + 0.85 * Math.sin(2 * Math.PI * u) / (2 * Math.PI); // slow motion at the top of the jump
        x = lerp(KICK_B, LAND_X, s);
        y = lerp(LIP_Y, LAND_Y, s) - AIR_H * 4 * s * (1 - s);
        air = true;
        pitch = lerp(angleAt(KICK_B - 6) - 4, angleAt(LAND_X) + 4, smooth(s));
      } else {
        x = lerp(LAND_X, 3420, (q - 0.8) / 0.2);
        spray = 1.3 * (1 - (q - 0.8) / 0.2);
      }
    } else {                                                   // finish: slow down and stop
      var v = seg(p, 0.85, 0.97);
      x = 3420 + 330 * (1 - Math.pow(1 - v, 2.4));
      spray = v > 0.35 && v < 0.95 ? 1.4 * Math.sin(seg(v, 0.35, 0.95) * Math.PI) : 0;
      lean = -10 * Math.sin(seg(v, 0.4, 1) * Math.PI);          // edges set for the stop
    }
    if (!air) { y = surface(x); pitch = angleAt(x); }
    return { x: x, y: y, air: air, pitch: pitch, lean: lean, spray: spray, s: s };
  }

  /* pose keys: p, crouch, torso°, near upper-arm°, near forearm°, near pole°, far upper-arm°, far forearm°, far pole° */
  var POSES = [
    [0.00, 0.06, 6, 10, 18, 12, -8, -2, -14],
    [0.11, 0.18, 12, 8, 14, 10, -10, -4, -16],
    [0.16, 0.48, 38, -45, -70, -75, -35, -60, -80],
    [0.22, 0.68, 52, 40, 80, -105, 45, 85, -110],
    [0.39, 0.68, 52, 40, 80, -105, 45, 85, -110],
    [0.45, 0.5, 48, 35, 60, -55, 55, 85, -35],
    [0.64, 0.5, 48, 35, 60, -55, 55, 85, -35],
    [0.69, 0.62, 40, 30, 60, -60, 40, 70, -50],
    [0.72, 0.86, 22, 105, 120, -75, -70, -95, -125],
    [0.80, 0.82, 26, 100, 115, -80, -65, -90, -120],
    [0.83, 0.95, 46, 45, 65, -55, 50, 75, -45],
    [0.87, 0.55, 32, 30, 50, -40, 40, 70, -30],
    [0.95, 0.18, 12, 12, 20, 14, -6, 0, -10],
    [1.00, 0.06, 5, 8, 14, 10, -8, -2, -14]
  ];

  /* ---------- skier rig (local coords: feet at 0,0, facing right, y up = negative) ---------- */
  function rad(d) { return d * Math.PI / 180; }
  function legPath(ax, ay, hx, hy, L) {
    var dx = hx - ax, dy = hy - ay, d = Math.min(Math.hypot(dx, dy), 2 * L - 0.01);
    var mx = (ax + hx) / 2, my = (ay + hy) / 2, k = Math.sqrt(L * L - (d / 2) * (d / 2));
    var nx = -dy / d, ny = dx / d;                           // perpendicular
    var kx = mx + nx * k, ky = my + ny * k;
    if (kx < mx) { kx = mx - nx * k; ky = my - ny * k; }     // knee always points forward
    return "M" + ax.toFixed(1) + " " + ay.toFixed(1) + "L" + kx.toFixed(1) + " " + ky.toFixed(1) + "L" + hx.toFixed(1) + " " + hy.toFixed(1);
  }

  function buildSkier(g) {
    var parts = {};
    var back = el("g", { "class": "sk-far" }, g), front = el("g", { "class": "sk-near" }, g);
    parts.farPole = el("path", { "class": "sk-pole" }, back);
    parts.farArm = el("path", { "class": "sk-arm" }, back);
    parts.farSki = el("path", { "class": "sk-ski", d: "M-34 0 L30 0 Q38 0 41 -6" }, back);
    parts.farLeg = el("path", { "class": "sk-leg" }, back);
    parts.nearSki = el("path", { "class": "sk-ski", d: "M-34 0 L30 0 Q38 0 41 -6" }, front);
    parts.nearLeg = el("path", { "class": "sk-leg" }, front);
    parts.torso = el("path", { "class": "sk-torso" }, front);
    parts.head = el("circle", { "class": "sk-head", r: "7.6" }, front);
    parts.nearArm = el("path", { "class": "sk-arm" }, front);
    parts.nearPole = el("path", { "class": "sk-pole" }, front);
    return parts;
  }

  function pose(parts, P, slope) {
    var c = P[0], t = rad(P[1] - slope * 0.55);               // torso stays closer to vertical on steep ground
    function body(ox, oy, cr) {
      var hx = ox + lerp(-3, -13, cr), hy = oy - lerp(47, 27, cr);
      return { hx: hx, hy: hy, leg: legPath(ox + 1, oy - 4, hx, hy, 24.5) };
    }
    var near = body(0, 0, c), far = body(5, -2, clamp(c + 0.06, 0, 1));
    parts.nearLeg.setAttribute("d", near.leg);
    parts.farLeg.setAttribute("d", far.leg);
    parts.farSki.setAttribute("transform", "translate(5 -2)");
    var sx = near.hx + 28 * Math.sin(t), sy = near.hy - 28 * Math.cos(t);
    parts.torso.setAttribute("d", "M" + near.hx.toFixed(1) + " " + near.hy.toFixed(1) + "L" + sx.toFixed(1) + " " + sy.toFixed(1));
    var ht = t + 0.35;
    parts.head.setAttribute("cx", (sx + 10 * Math.sin(ht)).toFixed(1));
    parts.head.setAttribute("cy", (sy - 10 * Math.cos(ht)).toFixed(1));
    function arm(a1, a2, pa, ox, oy) {
      var bx = sx + ox, by = sy + oy;
      var ex = bx + 14 * Math.sin(rad(a1) + t * 0.4), ey = by + 14 * Math.cos(rad(a1) + t * 0.4);
      var hx = ex + 13 * Math.sin(rad(a2)), hy = ey + 13 * Math.cos(rad(a2));
      var pr = rad(pa), px0 = hx - 5 * Math.sin(pr), py0 = hy - 5 * Math.cos(pr);
      var px1 = hx + 50 * Math.sin(pr), py1 = hy + 50 * Math.cos(pr);
      return {
        arm: "M" + bx.toFixed(1) + " " + by.toFixed(1) + "L" + ex.toFixed(1) + " " + ey.toFixed(1) + "L" + hx.toFixed(1) + " " + hy.toFixed(1),
        pole: "M" + px0.toFixed(1) + " " + py0.toFixed(1) + "L" + px1.toFixed(1) + " " + py1.toFixed(1)
      };
    }
    var a = arm(P[2], P[3], P[4], 0, 2), b = arm(P[5], P[6], P[7], 4, 0);
    parts.nearArm.setAttribute("d", a.arm); parts.nearPole.setAttribute("d", a.pole);
    parts.farArm.setAttribute("d", b.arm); parts.farPole.setAttribute("d", b.pole);
  }

  /* ---------- scenery ---------- */
  function ridge(r, x0, x1, base, minH, maxH, stepA, stepB) {
    var pts = [[x0, base]], x = x0, up = true;
    while (x < x1) {
      x += lerp(stepA, stepB, r());
      pts.push([x, up ? base - lerp(minH, maxH, r()) : base - lerp(minH, maxH, r()) * lerp(0.35, 0.6, r())]);
      up = !up;
    }
    pts.push([x, base]);
    return pts;
  }
  function polyD(pts, close) {
    return pts.map(function (q, i) { return (i ? "L" : "M") + q[0].toFixed(0) + " " + q[1].toFixed(0); }).join("") + (close ? "Z" : "");
  }
  function capsD(pts, r) { // snow caps: the upper part of each peak, with a ragged lower edge
    var d = "";
    for (var i = 1; i < pts.length - 1; i++) {
      var a = pts[i - 1], p = pts[i], b = pts[i + 1];
      if (p[1] > a[1] || p[1] > b[1]) continue;              // only local summits
      var f = lerp(0.3, 0.45, r());
      var lx = lerp(p[0], a[0], f), ly = lerp(p[1], a[1], f), rx = lerp(p[0], b[0], f), ry = lerp(p[1], b[1], f);
      d += "M" + p[0].toFixed(0) + " " + p[1].toFixed(0) + "L" + rx.toFixed(0) + " " + ry.toFixed(0);
      for (var k = 1; k < 5; k++) {
        var tx = lerp(rx, lx, k / 5), ty = lerp(ry, ly, k / 5) + (k % 2 ? -lerp(6, 16, r()) : lerp(2, 8, r()));
        d += "L" + tx.toFixed(0) + " " + ty.toFixed(0);
      }
      d += "L" + lx.toFixed(0) + " " + ly.toFixed(0) + "Z";
    }
    return d;
  }
  function pine(x, y, h) { // a pine-tree silhouette with three tiers
    var w = h * 0.36, d = "";
    for (var i = 0; i < 3; i++) {
      var top = y - h + i * h * 0.24, bot = y - h * 0.18 - (2 - i) * h * 0.2, ww = w * (0.55 + i * 0.25);
      d += "M" + x.toFixed(0) + " " + top.toFixed(0) + "L" + (x + ww).toFixed(0) + " " + bot.toFixed(0) + "L" + (x - ww).toFixed(0) + " " + bot.toFixed(0) + "Z";
    }
    d += "M" + (x - h * 0.04).toFixed(0) + " " + (y - h * 0.2).toFixed(0) + "h" + (h * 0.08).toFixed(1) + "V" + y.toFixed(0) + "h" + (-h * 0.08).toFixed(1) + "Z";
    return d;
  }

  /* ---------- init ---------- */
  function init() {
    var scene = document.getElementById("ski-scene");
    var svg = document.getElementById("ski-svg");
    if (!scene || !svg) return;
    var sticky = scene.querySelector(".ski-sticky");
    var card = scene.querySelector(".ski-text");
    var hud = scene.querySelector(".ski-hud");
    var r = rng(20261204);

    var defs = el("defs", {}, svg);
    var skyG = el("linearGradient", { id: "skyG", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    var sky0 = el("stop", { offset: "0" }, skyG), sky1 = el("stop", { offset: ".55" }, skyG), sky2 = el("stop", { offset: "1" }, skyG);
    var gG = el("linearGradient", { id: "groundG", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    var g0 = el("stop", { offset: "0" }, gG), g1 = el("stop", { offset: ".5" }, gG);
    var sunG = el("radialGradient", { id: "sunG" }, defs);
    var sunS0 = el("stop", { offset: "0" }, sunG);
    var sunS1 = el("stop", { offset: ".2", "stop-opacity": ".45" }, sunG);
    var sunS2 = el("stop", { offset: "1", "stop-opacity": "0" }, sunG);
    var tintG = el("linearGradient", { id: "tintG", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: "0", "stop-color": "#3a1c4a", "stop-opacity": ".55" }, tintG);
    el("stop", { offset: ".6", "stop-color": "#ff8a4c", "stop-opacity": ".25" }, tintG);
    el("stop", { offset: "1", "stop-color": "#5a2a5c", "stop-opacity": ".45" }, tintG);

    var skyRect = el("rect", { x: 0, y: 0, fill: "url(#skyG)" }, svg);

    /* far range (parallax 0.12) */
    var Lsun = el("g", {}, svg);
    var glow = el("circle", { r: 260, fill: "url(#sunG)" }, Lsun);
    var sun = el("circle", { r: 34 }, Lsun);
    var Lfar = el("g", {}, svg);
    var farPts = ridge(r, -1400, 2600, 300, 170, 380, 60, 150);
    var farPath = el("path", { d: polyD(farPts.concat([[2600, 1400], [-1400, 1400]]), true) }, Lfar);
    var farSnow = el("path", { d: capsD(farPts, r), "class": "ski-snowcap" }, Lfar);

    /* middle range with forest (parallax 0.4) */
    var Lmid = el("g", {}, svg);
    var midPts = [], x;
    for (x = -1500; x <= 3200; x += 40) midPts.push([x, 260 + x * 0.22 + Math.sin(x / 260) * 45 + Math.sin(x / 97) * 12]);
    var midPath = el("path", { d: polyD(midPts.concat([[3200, 2400], [-1500, 2400]]), true) }, Lmid);
    var forest = "";
    for (x = -1500; x <= 3200; x += lerp(14, 30, r())) {
      var my = 260 + x * 0.22 + Math.sin(x / 260) * 45 + Math.sin(x / 97) * 12;
      if (r() < 0.75) forest += pine(x, my + 6, lerp(26, 58, r()));
    }
    var forestPath = el("path", { d: forest }, Lmid);

    /* the world: slope, trees, kicker, tracks, spray, skier (parallax 1) */
    var Lworld = el("g", {}, svg);
    var gpts = [];
    for (x = -1200; x <= 5600; x += 20) gpts.push([x, ground(x)]);
    var groundPath = el("path", { d: polyD(gpts.concat([[5600, 3000], [-1200, 3000]]), true), fill: "url(#groundG)" }, Lworld);
    el("path", { d: polyD(gpts, false), "class": "ski-rim" }, Lworld);
    var trees = "";
    [[-160, 70], [-60, 92], [40, 64], [860, 70], [930, 96], [1010, 60], [1380, 88], [1450, 66], [2050, 74], [2130, 104], [2230, 62],
      [2560, 84], [2640, 66], [3060, 70], [3560, 90], [3640, 66], [3900, 104], [3990, 72], [4300, 96], [4400, 70]
    ].forEach(function (t) { trees += pine(t[0], ground(t[0]) + 3, t[1]); });
    var treePath = el("path", { d: trees, "class": "ski-tree" }, Lworld);
    var kpts = [];
    for (x = KICK_A; x <= KICK_B; x += 8) kpts.push([x, surface(x)]);
    kpts.push([KICK_B, ground(KICK_B) + 4]);
    el("path", { d: polyD(kpts, true), "class": "ski-kicker" }, Lworld);

    function track(xa, xb) {
      var pts = [], len = [0], L = 0;
      for (var xx = xa; xx <= xb; xx += 10) {
        var yy = surface(xx) + 1.5;
        if (pts.length) L += Math.hypot(xx - pts[pts.length - 1][0], yy - pts[pts.length - 1][1]);
        pts.push([xx, yy]); len.push(L);
      }
      var path = el("path", { d: polyD(pts, false), "class": "ski-track" }, Lworld);
      path.style.strokeDasharray = L.toFixed(0) + " " + (L + 20).toFixed(0);
      return { el: path, xa: xa, L: L, len: len, show: function (sx) {
        var i = clamp(Math.floor((sx - xa) / 10), 0, len.length - 1);
        path.style.strokeDashoffset = (L - (sx <= xa ? 0 : len[i])).toFixed(1);
      } };
    }
    var tracks = [track(500, KICK_B), track(LAND_X, 3760)];

    var sprayG = el("g", { "class": "ski-spray" }, Lworld);
    var skierG = el("g", { id: "skier", "class": "ski-skier" }, Lworld);
    var skierInner = el("g", { transform: "scale(1.25)" }, skierG);
    var rig = buildSkier(skierInner);

    /* foreground pines that rush past (parallax 1.6) */
    var Lfore = el("g", { "class": "ski-fore" }, svg);
    var foreInner = el("g", {}, Lfore), fore = "";
    var PERIOD = 2400;
    for (var rep = 0; rep < 3; rep++) {
      [[120, 170], [190, 120], [900, 150], [1500, 190], [1580, 130], [2050, 140]].forEach(function (t) {
        fore += pine(t[0] + rep * PERIOD, 0, t[1]);
      });
    }
    el("path", { d: fore }, foreInner);
    var drift = el("path", { "class": "ski-drift" }, Lfore);

    var tint = el("rect", { x: 0, y: 0, fill: "url(#tintG)" }, svg);

    /* ---------- viewport ---------- */
    var VW = 1200, VH = 700, portrait = false;
    function resize() {
      var w = Math.max(1, svg.clientWidth), h = Math.max(1, svg.clientHeight);
      var u = Math.max(800 / w, 700 / h);                    // world units per CSS pixel
      VW = w * u; VH = h * u; portrait = w < h * 0.9;
      svg.setAttribute("viewBox", "0 0 " + VW.toFixed(1) + " " + VH.toFixed(1));
      [skyRect, tint].forEach(function (e) { e.setAttribute("width", VW.toFixed(0)); e.setAttribute("height", VH.toFixed(0)); });
      drift.setAttribute("d", "M0 " + VH + "V" + (VH - 26) + "Q" + VW * 0.25 + " " + (VH - 48) + " " + VW * 0.5 + " " + (VH - 30) +
        "T" + VW + " " + (VH - 34) + "V" + VH + "Z");
      foreInner.setAttribute("data-y", VH);
    }

    /* ---------- camera ---------- */
    var PANO_START = { x: 1250, y: 560, z: 0.52 }, PANO_END = { x: 3420, y: 860, z: 0.58 };
    var PANO_START_P = { x: 640, y: 420, z: 0.6 }, PANO_END_P = { x: 3640, y: 1000, z: 0.62 };
    function followCam(p, S) {
      var z = table([[0.12, 1.05], [0.40, 1.12], [0.65, 1.18], [0.75, 1.3], [0.86, 1.2]], p)[0];
      var y = S.air ? lerp(LIP_Y, LAND_Y, S.s) - AIR_H * 1.4 * S.s * (1 - S.s) : S.y;
      return { x: S.x + 110, y: y - 40, z: z };
    }
    function camera(p, S) {
      var c;
      var P0 = portrait ? PANO_START_P : PANO_START, P1 = portrait ? PANO_END_P : PANO_END;
      if (p < 0.12) {
        var f = followCam(0.12, skierState(0.12)), t = smooth(seg(p, 0.0, 0.12));
        c = { x: lerp(P0.x, f.x, t), y: lerp(P0.y, f.y, t), z: lerp(P0.z, f.z, t) };
      } else if (p < 0.86) {
        c = followCam(p, S);
      } else {
        var a = followCam(p, S), k = smooth(seg(p, 0.86, 1));
        c = { x: lerp(a.x, P1.x, k), y: lerp(a.y, P1.y, k), z: lerp(a.z, P1.z, k) };
      }
      c.tilt = S.lean * 0.12;
      if (portrait) c.z *= 1.5;
      return c;
    }
    function layer(g, c, fx, fy, fz) {
      var z = 1 + (c.z - 1) * fz;
      g.setAttribute("transform", "translate(" + (VW * 0.5).toFixed(1) + " " + (VH * (portrait ? 0.6 : 0.56)).toFixed(1) + ") rotate(" + c.tilt.toFixed(2) +
        ") scale(" + z.toFixed(4) + ") translate(" + (-c.x * fx).toFixed(1) + " " + (-c.y * fy).toFixed(1) + ")");
    }

    /* ---------- colours through the day ---------- */
    var SKY = [
      [[0, "#2c6cc2"], [0.55, "#2a62b6"], [0.78, "#45508f"], [1, "#2b1d45"]],
      [[0, "#79aee6"], [0.55, "#6ea4de"], [0.78, "#b48aa8"], [1, "#a04c6c"]],
      [[0, "#dcecf8"], [0.55, "#d6e8f6"], [0.78, "#f6c99b"], [1, "#f6a05a"]]
    ];
    var FAR = [[0, "#7f9cc2"], [0.6, "#7895be"], [1, "#5b4774"]];
    var SNOWC = [[0, "#f3f7fc"], [0.6, "#eef4fb"], [1, "#f4c4b6"]];
    var MID = [[0, "#4c6c93"], [0.6, "#46648a"], [1, "#3d2d55"]];
    var FOREST = [[0, "#22395a"], [0.6, "#1f3554"], [1, "#2a1d3c"]];
    var GROUND0 = [[0, "#ffffff"], [0.6, "#fbfdff"], [1, "#f7d6cd"]];
    var GROUND1 = [[0, "#cddff0"], [0.6, "#c8dbee"], [1, "#a48bb0"]];
    var TREE = [[0, "#1d3350"], [1, "#24193a"]];

    /* ---------- spray particles ---------- */
    var parts = [], pool = [];
    function emit(S, n, dirSign) {
      var a = rad(S.pitch + S.lean * 0.2);
      var tx = S.x + Math.cos(a) * (-34 * 1.25 * dirSign * 0.6), ty = S.y + Math.sin(a) * (-34 * 1.25 * 0.6);
      for (var i = 0; i < n && parts.length < 220; i++) {
        var c = pool.pop() || el("circle", {}, sprayG);
        c.style.display = "";
        parts.push({ el: c, x: tx + lerp(-6, 6, Math.random()), y: ty - 2,
          vx: -Math.cos(a) * lerp(0.5, 3.2, Math.random()) * dirSign + lerp(-0.6, 0.6, Math.random()),
          vy: -lerp(0.8, 3.6, Math.random()), r: lerp(0.8, 3.2, Math.random()), life: 0, max: lerp(30, 65, Math.random()) });
      }
    }
    function stepParticles(dt) {
      for (var i = parts.length - 1; i >= 0; i--) {
        var q = parts[i];
        q.life += dt; q.vy += 0.09 * dt; q.vx *= Math.pow(0.97, dt);
        q.x += q.vx * dt; q.y += q.vy * dt;
        var k = q.life / q.max;
        if (k >= 1) { q.el.style.display = "none"; pool.push(q.el); parts.splice(i, 1); continue; }
        q.el.setAttribute("cx", q.x.toFixed(1)); q.el.setAttribute("cy", q.y.toFixed(1));
        q.el.setAttribute("r", (q.r * (1 + k * 2.4)).toFixed(1));
        q.el.setAttribute("opacity", ((1 - k) * 0.7).toFixed(2));
      }
    }

    /* ---------- render one frame for progress p ---------- */
    var stageEls = hud ? hud.querySelectorAll("[data-stage]") : [];
    var stageName = hud ? hud.querySelector(".ski-hud-name") : null;
    var stageNum = hud ? hud.querySelector(".ski-hud-num") : null;
    var lastStage = -1, lastX = null;

    function render(p) {
      var S = skierState(p), c = camera(p, S);
      skierG.setAttribute("transform", "translate(" + S.x.toFixed(1) + " " + S.y.toFixed(1) + ") rotate(" + (S.pitch + S.lean * 0.6).toFixed(2) + ")");
      pose(rig, table(POSES, p), S.pitch);
      tracks.forEach(function (t) { t.show(S.x); });

      layer(Lworld, c, 1, 1, 1);
      layer(Lmid, c, 0.4, 0.4, 0.4);
      layer(Lfar, c, 0.12, 0.1, 0.2);
      layer(Lsun, c, 0.05, 0.05, 0.1);
      var sunY = lerp(-60, 330, smooth(seg(p, 0.3, 1))), sunX = lerp(520, 520, p);
      sun.setAttribute("cx", sunX); sun.setAttribute("cy", sunY.toFixed(1));
      glow.setAttribute("cx", sunX); glow.setAttribute("cy", sunY.toFixed(1));
      sun.setAttribute("r", lerp(30, 46, seg(p, 0.6, 1)).toFixed(1));
      sun.setAttribute("fill", ramp([[0, "#fffbe8"], [0.6, "#fff2c4"], [1, "#ffb25e"]], p));
      sunS0.setAttribute("stop-color", ramp([[0, "#ffffff"], [1, "#ffd08a"]], p));
      sunS1.setAttribute("stop-color", ramp([[0, "#fff8e0"], [1, "#ffb066"]], p));
      sunS2.setAttribute("stop-color", ramp([[0, "#ffffff"], [1, "#ff8a4c"]], p));

      /* foreground pines: faster than the world, only while the camera is close */
      var fo = (c.x * 1.6) % PERIOD;
      foreInner.setAttribute("transform", "translate(" + (-fo).toFixed(1) + " " + (VH + 6).toFixed(1) + ")");
      Lfore.style.opacity = (smooth(seg(p, 0.13, 0.2)) * (1 - smooth(seg(p, 0.8, 0.88)))).toFixed(2);

      sky0.setAttribute("stop-color", ramp(SKY[0], p));
      sky1.setAttribute("stop-color", ramp(SKY[1], p));
      sky2.setAttribute("stop-color", ramp(SKY[2], p));
      farPath.setAttribute("fill", ramp(FAR, p));
      farSnow.setAttribute("fill", ramp(SNOWC, p));
      midPath.setAttribute("fill", ramp(MID, p));
      forestPath.setAttribute("fill", ramp(FOREST, p));
      g0.setAttribute("stop-color", ramp(GROUND0, p));
      g1.setAttribute("stop-color", ramp(GROUND1, p));
      treePath.setAttribute("fill", ramp(TREE, p));
      tint.setAttribute("opacity", (0.9 * smooth(seg(p, 0.72, 1))).toFixed(3));

      if (card && !reduceMotion) {
        var vis = 1 - smooth(seg(p, 0.1, 0.16)) + smooth(seg(p, 0.93, 0.99));
        card.style.opacity = clamp(vis, 0, 1).toFixed(2);
        card.style.visibility = vis < 0.02 ? "hidden" : "";
      }

      /* spray when the skier actually moves */
      if (lastX !== null && S.spray > 0.05 && !reduceMotion) {
        var dx = S.x - lastX;
        if (Math.abs(dx) > 0.4) emit(S, Math.min(12, Math.round(S.spray * Math.abs(dx) * 0.3 + S.spray * 2)), dx > 0 ? 1 : -1);
      }
      lastX = S.x;

      var st = 0;
      while (st < 4 && p >= STAGES[st + 1]) st++;
      if (hud) {
        for (var i = 0; i < stageEls.length; i++) {
          var f = clamp((p - STAGES[i]) / (STAGES[i + 1] - STAGES[i]), 0, 1);
          stageEls[i].style.setProperty("--fill", f.toFixed(3));
        }
        if (st !== lastStage) {
          lastStage = st;
          if (stageNum) stageNum.textContent = "0" + (st + 1) + " / 05";
          if (stageName) stageName.setAttribute("data-i18n", "interests.stage" + (st + 1));
          var tr = window.__site && window.__site.t;
          if (stageName && tr) stageName.textContent = tr("interests.stage" + (st + 1));
        }
      }
    }
    document.addEventListener("site:langchange", function () {
      var tr = window.__site && window.__site.t;
      if (stageName && tr && lastStage >= 0) stageName.textContent = tr("interests.stage" + (lastStage + 1));
    });

    /* ---------- scroll → target progress; displayed progress eases towards it ---------- */
    function target() {
      var rect = scene.getBoundingClientRect();
      var top = parseFloat(getComputedStyle(sticky).top) || 0;
      var total = rect.height - sticky.offsetHeight;
      if (total <= 0) return 0;
      return clamp((top - rect.top) / total, 0, 1);
    }

    resize();
    if (reduceMotion) {
      scene.classList.add("is-static");
      render(0.74);
      window.addEventListener("resize", function () { resize(); render(0.74); });
      return;
    }

    var pt = target(), pv = pt, running = false, last = 0;
    render(pv);
    function frame(now) {
      var dt = last ? clamp((now - last) / 16.67, 0.5, 3) : 1; last = now;
      var d = pt - pv;
      pv = Math.abs(d) < 0.0004 ? pt : pv + d * (1 - Math.pow(1 - 0.12, dt));
      render(pv);
      stepParticles(dt);
      if (pv !== pt || parts.length) requestAnimationFrame(frame);
      else { running = false; last = 0; }
    }
    function kickLoop() { pt = target(); if (!running) { running = true; requestAnimationFrame(frame); } }
    window.addEventListener("scroll", kickLoop, { passive: true });
    window.addEventListener("resize", function () { resize(); kickLoop(); render(pv); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
