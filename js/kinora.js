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
    /* "Skip the animation": jump straight past the pinned scene (no smooth scroll through it) */
    var skip = scene.querySelector(".kin-skip"), after = document.getElementById("kin-after");
    if (skip && after) skip.addEventListener("click", function (e) {
      e.preventDefault();
      var y = after.getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top: y, behavior: "instant" });
      after.focus({ preventScroll: true });
    });
    if (reduceMotion) { scene.classList.add("is-static"); return; }

    var sticky = scene.querySelector(".ski-sticky");
    var layers = [].slice.call(scene.querySelectorAll(".kin-layer"));
    var caps = [].map.call(scene.querySelectorAll(".ski-cap"), function (c) {
      return { el: c, from: parseFloat(c.getAttribute("data-from")), to: parseFloat(c.getAttribute("data-to")) };
    });
    var cuts = (scene.getAttribute("data-cuts") || "").split(",").map(parseFloat).filter(isFinite);
    var bounds = [0].concat(cuts, [1]);                      // layer i is on screen from bounds[i] to bounds[i+1]
    var word = scene.querySelector(".ski-word"), fog = scene.querySelector(".ski-fog"), ring = scene.querySelector(".ski-ring");
    var win = scene.querySelector(".kin-window"), shine = scene.querySelector(".kin-shine");
    var ambs = [].slice.call(scene.querySelectorAll(".kin-amb"));
    caps.forEach(function (c) {                              // the window moves away from the caption
      c.dir = c.el.classList.contains("pos-left") ? 1 : c.el.classList.contains("pos-right") ? -1 : 0;
    });
    var portrait = window.matchMedia("(max-aspect-ratio: 4/5)");
    var F = 0.06;                                            // half-width of a cross-fade (wide = soft)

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
        l.style.setProperty("--vis", vis.toFixed(3));
        if (ambs[i]) ambs[i].style.opacity = vis.toFixed(3);
      });
      if (fog) {
        var f = 0;
        cuts.forEach(function (m) { f = Math.max(f, 1 - Math.abs(p - m) / 0.05); });
        fog.style.setProperty("--fog", (0.5 * smooth(f)).toFixed(3));
        fog.style.setProperty("--drift", (p * 60).toFixed(2));
      }
      var dim = 0;
      caps.forEach(function (c) {
        var show = (c.from <= 0 ? 1 : smooth(seg(p, c.from, c.from + 0.03))) * (1 - smooth(seg(p, c.to - 0.03, c.to)));
        c.el.style.setProperty("--show", show.toFixed(3));
        dim = Math.max(dim, show);
      });
      if (win) {
        var side = 0;
        caps.forEach(function (c) { side += c.dir * parseFloat(c.el.style.getPropertyValue("--show") || 0); });
        sideT = clamp(side, -1, 1);
        side = sideV;
        var intro = smooth(seg(p, 0, 0.1));                  // the window rises from lying tilted back to upright
        var narrow = portrait.matches;
        var wx = narrow ? 0 : side * 18;                     // vw
        var ry = (narrow ? 0 : -side * 9) + Math.sin(p * Math.PI * 5) * 2.2;
        var rx = 34 * (1 - intro) + Math.cos(p * Math.PI * 4) * 1.5;
        var ws = (0.84 + 0.16 * intro) * (1 - (narrow ? 0 : 0.2 * Math.abs(side)));
        win.style.setProperty("--wx", wx.toFixed(2) + "vw");
        win.style.setProperty("--wry", ry.toFixed(2) + "deg");
        win.style.setProperty("--wrx", rx.toFixed(2) + "deg");
        win.style.setProperty("--ws", ws.toFixed(3));
        win.style.setProperty("--glow", (0.25 + 0.25 * Math.abs(side)).toFixed(3));
      }
      if (shine) {                                           // a light sweep over the glass at each cut
        var sh = -150;
        [0.02].concat(cuts).forEach(function (m) { var u = (p - m) / 0.07; if (u > -1 && u < 1) sh = u * 150; });
        shine.style.setProperty("--shine", sh.toFixed(1) + "%");
      }
    }

    var pt = target(), pv = pt, running = false, last = 0, sideT = 0, sideV = 0;
    function frame(now) {
      var dt = last ? clamp((now - last) / 16.67, 0.5, 8) : 1; last = now;
      var diff = pt - pv;
      pv = Math.abs(diff) < 0.0002 ? pt : pv + diff * (1 - Math.pow(1 - 0.08, dt));
      sideV += (sideT - sideV) * (1 - Math.pow(1 - 0.05, dt));   // the window glides to its side
      render(pv);
      if (pv !== pt || Math.abs(sideT - sideV) > 0.002) requestAnimationFrame(frame);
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

  /* numbers under the scene count up every time they come into view (and reset when they leave) */
  function initCount() {
    var nums = [].slice.call(document.querySelectorAll(".kin-num[data-count]"));
    if (!nums.length || reduceMotion || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var el = e.target, to = parseInt(el.getAttribute("data-count"), 10);
        el.__run = (el.__run || 0) + 1;
        var run = el.__run;
        if (!e.isIntersecting) { el.textContent = "0"; return; }
        var t0 = performance.now();
        (function step(t) {
          if (run !== el.__run) return;                      // a newer enter/leave took over
          var k = Math.min(1, (t - t0) / 1200);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { n.textContent = "0"; io.observe(n); });
  }
  document.addEventListener("DOMContentLoaded", initCount);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
