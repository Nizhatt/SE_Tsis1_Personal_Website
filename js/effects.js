/*
 * effects.js — winter-night effects for the home page (loaded only by index.html).
 *  1. twinkling stars                       5. glass cards: 3D tilt + glow that follows the pointer
 *  2. falling snow that reacts to scrolling 6. snow burst on click
 *  3. sparkles on the snowy ground          7. candy-cane cursor with a snowflake trail (mouse only)
 *  4. name entrance animation (letter by letter)
 * Everything is decorative (aria-hidden) and switched off for prefers-reduced-motion.
 * Touch devices get no custom cursor and no tilt.
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var small = window.innerWidth < 700;

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* 1. Stars ---------------------------------------------------------------- */
  function initStars() {
    var box = document.querySelector(".stars");
    if (!box) return;
    var count = small ? 70 : 150;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var s = document.createElement("span");
      s.className = "star" + (Math.random() < 0.3 ? " twinkle" : "");
      var size = Math.random() < 0.1 ? rand(2, 3) : rand(0.8, 1.8);
      s.style.cssText = "left:" + rand(0, 100).toFixed(2) + "%;top:" + rand(0, 70).toFixed(2) +
        "%;width:" + size.toFixed(1) + "px;height:" + size.toFixed(1) + "px;animation-delay:" + rand(0, 4).toFixed(2) + "s";
      frag.appendChild(s);
    }
    box.appendChild(frag);
  }

  /* 3. Ground sparkles ---------------------------------------------------- */
  function initSparkles() {
    var box = document.querySelector(".ground-sparkles");
    if (!box) return;
    for (var i = 0; i < (small ? 14 : 30); i++) {
      var s = document.createElement("span");
      s.style.cssText = "left:" + rand(1, 99).toFixed(2) + "%;top:" + rand(30, 85).toFixed(1) + "%;animation-delay:" + rand(0, 3).toFixed(2) + "s";
      box.appendChild(s);
    }
  }

  /* 2. Falling snow (fixed canvas behind the content) ------------------- */
  function initSnow() {
    var canvas = document.getElementById("night-snow");
    if (!canvas || reduceMotion) { if (canvas) canvas.remove(); return; }
    var ctx = canvas.getContext("2d");
    var flakes = [], w = 0, h = 0, wind = 0, lastY = window.scrollY, lift = 0;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round((w * h) / (small ? 9000 : 6500));
      flakes = [];
      for (var i = 0; i < n; i++) {
        var z = Math.random(); // depth: 0 far … 1 near
        flakes.push({ x: rand(0, w), y: rand(0, h), r: 0.6 + z * 2.4, v: 0.3 + z * 1.1, z: z, p: rand(0, 6.28) });
      }
    }
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", function () {
      var dy = window.scrollY - lastY; lastY = window.scrollY;
      lift += dy * 0.35;                       // flakes drift with the scroll
      wind += Math.max(-4, Math.min(4, dy * 0.05)); // scrolling adds a gust of wind
    }, { passive: true });
    function frame() {
      ctx.clearRect(0, 0, w, h);
      wind *= 0.96; lift *= 0.85;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.p += 0.012;
        f.y += f.v - lift * (0.02 + f.z * 0.04);
        f.x += Math.sin(f.p) * 0.35 + wind * (0.3 + f.z);
        if (f.y > h + 5) { f.y = -5; f.x = rand(0, w); }
        if (f.y < -6) f.y = h + 4;
        if (f.x > w + 5) f.x = -5; else if (f.x < -5) f.x = w + 5;
        ctx.globalAlpha = 0.35 + f.z * 0.6;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = "#fff"; ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    resize();
    requestAnimationFrame(frame);
  }

  /* 4. Name entrance: each letter rises out of a blur, gradient stays continuous */
  function buildName() {
    var src = document.querySelector(".hero-name");
    var fx = document.querySelector(".hero-name-fx");
    if (!src || !fx) return;
    var text = src.textContent;
    fx.textContent = "";
    if (reduceMotion) { document.documentElement.classList.remove("name-fx"); return; }
    document.documentElement.classList.add("name-fx");
    var i = 0;
    text.split(/(\s+)/).forEach(function (word) {
      if (/^\s+$/.test(word)) { fx.appendChild(document.createTextNode(" ")); return; }
      var w = document.createElement("span");
      w.className = "nf-word";
      word.split("").forEach(function (ch) {
        var l = document.createElement("span");
        l.className = "nf-letter";
        l.textContent = ch;
        l.style.animationDelay = (0.35 + i * 0.045).toFixed(3) + "s";
        w.appendChild(l);
        i++;
      });
      fx.appendChild(w);
    });
    requestAnimationFrame(alignGradient);
  }

  /* keep one continuous gradient across all letters (offsets ignore the entrance transform) */
  function alignGradient() {
    var fx = document.querySelector(".hero-name-fx");
    if (!fx) return;
    var bw = fx.offsetWidth, bh = fx.offsetHeight;
    fx.querySelectorAll(".nf-letter").forEach(function (l) {
      var left = l.offsetLeft, top = l.offsetTop; // .hero-name-fx is position:relative
      l.style.backgroundSize = bw + "px " + bh + "px";
      l.style.backgroundPosition = (-left).toFixed(0) + "px " + (-top).toFixed(0) + "px";
    });
  }

  /* 5. Glass cards: tilt + pointer-following glow --------------------------- */
  function initTilt() {
    if (reduceMotion || !finePointer) return;
    document.querySelectorAll(".glass-tilt").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        card.style.setProperty("--ry", ((x - 0.5) * 10).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - y) * 8).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* 6. Snow burst ------------------------------------------------------------ */
  var layer;
  function fxLayer() {
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "fx-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }
    return layer;
  }
  function flake(x, y, cls, dx, dy, size, life) {
    var f = document.createElement("span");
    f.className = "fx-flake " + cls;
    f.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + size + "px;height:" + size +
      "px;--dx:" + dx.toFixed(1) + "px;--dy:" + dy.toFixed(1) + "px;--rot:" + rand(-200, 200).toFixed(0) + "deg;animation-duration:" + life + "ms";
    f.addEventListener("animationend", function () { f.remove(); });
    fxLayer().appendChild(f);
  }
  function burst(x, y) {
    var n = 14;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + rand(-0.2, 0.2), d = rand(40, 95);
      flake(x, y, "burst", Math.cos(a) * d, Math.sin(a) * d, rand(7, 13), rand(650, 1000) | 0);
    }
  }
  function initBurst() {
    if (reduceMotion) return;
    document.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      burst(e.clientX, e.clientY);
    });
  }

  /* 7. Candy-cane cursor ------------------------------------------------------ */
  function initCursor() {
    if (reduceMotion || !finePointer) return;
    var c = document.createElement("div");
    c.className = "candy-cursor";
    c.setAttribute("aria-hidden", "true");
    c.innerHTML =
      // upright cane (hook on top, bending left), tilted; the hotspot is the top of the hook
      '<svg viewBox="-9 7 45 55" width="34" height="42" overflow="visible"><g transform="rotate(-25 30 56)">' +
      '<path d="M30 56 L30 14 A8 8 0 0 0 14 14 L14 20" fill="none" stroke="#b80f1f" stroke-width="8.5" stroke-linecap="round"/>' +
      '<path d="M30 56 L30 14 A8 8 0 0 0 14 14 L14 20" fill="none" stroke="#fff6f2" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M30 56 L30 14 A8 8 0 0 0 14 14 L14 20" fill="none" stroke="#e3192f" stroke-width="7" stroke-dasharray="4.5 4.5" stroke-linecap="butt"/>' +
      '<path d="M28.4 53 L28.4 15" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>' +
      "</g></svg>";
    document.body.appendChild(c);
    document.documentElement.classList.add("candy-cursor-on");

    var x = -100, y = -100, tx = -100, ty = -100, tilt = 0, lastTrail = 0, visible = false;
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      if (!visible) { x = tx; y = ty; visible = true; c.classList.add("is-visible"); }
      var now = performance.now();
      if (now - lastTrail > 45) {
        lastTrail = now;
        flake(tx + rand(-4, 4), ty + rand(4, 10), "trail", rand(-10, 10), rand(18, 34), rand(4, 7), 900);
      }
    });
    document.addEventListener("pointerleave", function () { visible = false; c.classList.remove("is-visible"); });
    document.addEventListener("pointerover", function (e) {
      c.classList.toggle("is-hover", !!e.target.closest("a, button, [role=button], label, .glass-tilt"));
    });
    document.addEventListener("pointerdown", function () { c.classList.add("is-down"); });
    document.addEventListener("pointerup", function () { c.classList.remove("is-down"); });

    function frame() {
      var dx = tx - x;
      x += dx * 0.35; y += (ty - y) * 0.35;
      tilt += (Math.max(-25, Math.min(25, dx * 1.2)) - tilt) * 0.15; // slight rotation while moving
      c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + tilt.toFixed(1) + "deg)";
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function init() {
    initStars();
    initSparkles();
    initSnow();
    buildName();
    initTilt();
    initBurst();
    initCursor();
    document.addEventListener("site:langchange", buildName);
    window.addEventListener("resize", alignGradient);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
