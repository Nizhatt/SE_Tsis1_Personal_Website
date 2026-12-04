/*
 * kinora.js — scroll-driven KiNora walkthrough on the Projects page.
 *
 * Same idea as the ski scene on Interests (js/ski.js), but with three screenshots of the app
 * instead of a video: the section is pinned while the visitor scrolls through it, each
 * screenshot slowly zooms and drifts ("Ken Burns"), and at each cut (data-cuts on the section)
 * the next screenshot fades in through a short fog. Captions (.ski-cap with data-from /
 * data-to) fade in and out, the "KiNora" wordmark splits apart at the start, a ring shows progress.
 * prefers-reduced-motion: no motion; screenshots and captions are shown one after another.
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }

  function init() {
    var scene = document.getElementById("kin-scene");
    if (!scene) return;
    if (reduceMotion) { scene.classList.add("is-static"); return; }

    var sticky = scene.querySelector(".ski-sticky");
    var layers = [].slice.call(scene.querySelectorAll(".kin-layer"));
    var caps = [].map.call(scene.querySelectorAll(".ski-cap"), function (c) {
      return { el: c, from: parseFloat(c.getAttribute("data-from")), to: parseFloat(c.getAttribute("data-to")) };
    });
    var cuts = (scene.getAttribute("data-cuts") || "").split(",").map(parseFloat).filter(isFinite);
    var bounds = [0].concat(cuts, [1]);                      // layer i is on screen from bounds[i] to bounds[i+1]
    var word = scene.querySelector(".ski-word"), fog = scene.querySelector(".ski-fog"), ring = scene.querySelector(".ski-ring");
    var F = 0.035;                                           // half-width of a cross-fade

    function target() {
      var rect = scene.getBoundingClientRect();
      var top = parseFloat(getComputedStyle(sticky).top) || 0;
      var total = rect.height - sticky.offsetHeight;
      if (total <= 0) return 0;
      return clamp((top - rect.top) / total, 0, 1);
    }

    function render(p) {
      scene.setAttribute("data-progress", p.toFixed(3));
      if (word) word.style.setProperty("--split", smooth(seg(p, 0.01, 0.1)).toFixed(3));
      if (ring) ring.style.setProperty("--p", p.toFixed(3));
      layers.forEach(function (l, i) {
        var a = bounds[i], b = bounds[i + 1];
        var vis = (i === 0 ? 1 : smooth(seg(p, a - F, a + F))) * (i === layers.length - 1 ? 1 : 1 - smooth(seg(p, b - F, b + F)));
        var t = seg(p, a - F, b + F);                       // 0 … 1 while this screenshot is on screen
        l.style.opacity = vis.toFixed(3);
        l.style.visibility = vis > 0.001 ? "visible" : "hidden";
        l.style.setProperty("--k", t.toFixed(4));
      });
      if (fog) {
        var f = 0;
        cuts.forEach(function (m) { f = Math.max(f, 1 - Math.abs(p - m) / 0.05); });
        fog.style.setProperty("--fog", (0.75 * smooth(f)).toFixed(3));
        fog.style.setProperty("--drift", (p * 60).toFixed(2));
      }
      var dim = 0;
      caps.forEach(function (c) {
        var show = (c.from <= 0 ? 1 : smooth(seg(p, c.from, c.from + 0.03))) * (1 - smooth(seg(p, c.to - 0.03, c.to)));
        c.el.style.setProperty("--show", show.toFixed(3));
        dim = Math.max(dim, show);
      });
      sticky.style.setProperty("--dim", dim.toFixed(3));        // the screenshot dims while a caption is shown
    }

    var pt = target(), pv = pt, running = false, last = 0;
    function frame(now) {
      var dt = last ? clamp((now - last) / 16.67, 0.5, 8) : 1; last = now;
      var diff = pt - pv;
      pv = Math.abs(diff) < 0.0003 ? pt : pv + diff * (1 - Math.pow(1 - 0.14, dt));
      render(pv);
      if (pv !== pt) requestAnimationFrame(frame);
      else { running = false; last = 0; }
    }
    function kick() {
      pt = target();
      if (!running) { running = true; requestAnimationFrame(frame); }
    }
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    render(pv);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
