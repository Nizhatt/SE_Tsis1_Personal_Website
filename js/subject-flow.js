/*
 * subject-flow.js — the subjects on the home page as a 3D carousel ("cover flow").
 *
 * The page is NOT pinned: it scrolls past the carousel as usual. Only while the pointer is over
 * the carousel box does the mouse wheel (or a trackpad) move the cards instead of the page; at
 * the first or last card the wheel scrolls the page again. The card in the centre is larger,
 * sharp and lit with a blue edge glow, and gives a small spring "jump" when it arrives; its
 * neighbours are smaller, turned away and dimmed. After the wheel stops, the row snaps to a card.
 *
 * Also: arrow buttons, ←/→/Home/End on the focused carousel, a click on a side card, and a
 * horizontal swipe (or drag) on touch screens; vertical swipes scroll the page.
 * prefers-reduced-motion (or no JavaScript): an ordinary grid of cards, nothing moves.
 * The list is rendered by main.js (renderSubjects), which fires "site:subjects" afterwards.
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var scene, stage, cards = [], n = 0, snapTimer = 0;
  var pt = 0, pv = 0, running = false, last = 0, active = -1;
  var now, of, term;

  /* the card geometry is measured once (and again on resize), never inside the animation frame:
     reading offsetWidth right after writing styles forces a full layout every frame (jank on phones) */
  var geo = null;
  function layout() {
    if (geo) return geo;
    var w = stage.clientWidth;
    var cw = cards.length ? cards[0].offsetWidth : 300;
    var step1 = Math.min(cw * 0.78, w * 0.3), stepN = Math.min(cw * 0.42, w * 0.13);
    geo = { step1: step1, stepN: stepN };
    return geo;
  }

  function render(pos) {
    var L = layout();
    cards.forEach(function (c, i) {
      var d = i - pos, a = Math.abs(d), s = d < 0 ? -1 : 1;
      var x = s * (Math.min(a, 1) * L.step1 + Math.max(a - 1, 0) * L.stepN);
      var rot = -s * Math.min(a, 1) * 38;
      var z = -Math.min(a, 3) * 120;
      var scale = 1 + 0.1 * Math.max(0, 1 - a);
      var focus = Math.max(0, 1 - a);                 // 1 in the centre, 0 one place away
      var far = a > 3.2;
      if (far && c.__far) return;                      // already hidden far away: nothing to update
      c.__far = far;
      c.style.transform = "translate(-50%, -50%) translateX(" + x.toFixed(1) + "px) translateZ(" + z.toFixed(1) + "px) rotateY(" + rot.toFixed(2) + "deg) scale(" + scale.toFixed(3) + ")";
      var zi = String(100 - Math.round(a * 10));
      if (c.__zi !== zi) { c.style.zIndex = zi; c.__zi = zi; }
      var fv = focus.toFixed(2), dv = Math.min(a, 2.5).toFixed(2);   // 2 decimals: fewer style recalcs
      if (c.__fv !== fv) { c.style.setProperty("--focus", fv); c.__fv = fv; }
      if (c.__dv !== dv) { c.style.setProperty("--dim", dv); c.__dv = dv; }
      /* far cards fade out through brightness (see CSS) and are then made transparent; they stay
         in the accessibility tree, so a screen reader still reads the whole list */
      c.style.opacity = far ? "0" : "1";
      c.style.pointerEvents = far ? "none" : "";
    });
    var i = clamp(Math.round(pos), 0, n - 1);
    if (i !== active && n) {
      if (cards[active]) cards[active].classList.remove("is-active", "is-jump");
      active = i;
      var c = cards[i];
      c.classList.add("is-active");
      c.classList.remove("is-jump"); void c.offsetWidth; c.classList.add("is-jump");
      if (now) now.textContent = String(i + 1).padStart(2, "0");
      if (of) of.textContent = "/ " + String(n).padStart(2, "0");
      if (term) term.textContent = c.getAttribute("data-term") || "";
    }
  }

  function frame(t) {
    var dt = last ? clamp((t - last) / 16.67, 0.5, 8) : 1; last = t;
    var diff = pt - pv;
    pv = Math.abs(diff) < 0.0005 ? pt : pv + diff * (1 - Math.pow(1 - 0.16, dt));
    render(pv);
    if (pv !== pt) requestAnimationFrame(frame);
    else { running = false; last = 0; }
  }
  function kick() {
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  function go(i) {                                       // move to card i (eased)
    pt = clamp(Math.round(i), 0, Math.max(0, n - 1));
    kick();
  }
  function snapSoon() {
    clearTimeout(snapTimer);
    snapTimer = setTimeout(function () { go(pt); }, 140);
  }

  function collect(e) {
    if (e && e.detail && e.detail.reset) { pt = pv = 0; }   // a new semester starts from its first subject
    cards = [].slice.call(scene.querySelectorAll(".subject-card"));
    n = cards.length;
    active = -1;
    geo = null;
    cards.forEach(function (c, i) {
      c.addEventListener("click", function () { if (i !== active) go(i); });
    });
    pt = pv = clamp(pt, 0, Math.max(0, n - 1));
    render(pv);
  }

  function init() {
    scene = document.getElementById("subject-flow");
    if (!scene) return;
    stage = scene.querySelector(".sf-stage");
    now = scene.querySelector(".sf-now"); of = scene.querySelector(".sf-of"); term = scene.querySelector(".sf-term");
    if (reduceMotion) { scene.classList.add("is-static"); return; }
    scene.classList.add("is-flow");

    document.addEventListener("site:subjects", collect);
    collect();

    scene.querySelector(".sf-prev").addEventListener("click", function () { go(active - 1); });
    scene.querySelector(".sf-next").addEventListener("click", function () { go(active + 1); });
    stage.addEventListener("keydown", function (e) {
      var k = e.key, to = null;
      if (k === "ArrowRight") to = active + 1;
      else if (k === "ArrowLeft") to = active - 1;
      else if (k === "Home") to = 0;
      else if (k === "End") to = n - 1;
      if (to === null) return;
      e.preventDefault();
      go(to);
    });

    /* The wheel moves the cards while the pointer is over the carousel box. The decision is made
       once per gesture (a gesture ends after 260 ms without wheel events), so trackpad momentum and
       the card animation never hand the wheel back to the page half-way. A gesture is left to the
       page only if the box is not fully on screen yet, or if it starts at the first / last card
       and pushes outwards: that is how the visitor scrolls on past the carousel. */
    var gesture = "", gestureEnd = 0;
    function boxInView() {
      var r = stage.getBoundingClientRect(), vh = window.innerHeight;
      var visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      return visible >= r.height * 0.85;
    }
    stage.addEventListener("wheel", function (e) {
      if (e.ctrlKey || !n) return;
      var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) d *= 40; else if (e.deltaMode === 2) d *= 400;
      var t = e.timeStamp || Date.now();
      if (!gesture || t > gestureEnd) {
        var outward = (d < 0 && Math.round(pt) <= 0) || (d > 0 && Math.round(pt) >= n - 1);
        gesture = boxInView() && !outward ? "cards" : "page";
      }
      gestureEnd = t + 260;
      if (gesture !== "cards") return;
      e.preventDefault();
      pt = clamp(pt + clamp(d, -120, 120) / 120, 0, n - 1);
      kick();
      snapSoon();
    }, { passive: false });

    /* horizontal swipe / drag on touch screens; vertical swipes scroll the page */
    var sx = 0, sy = 0, p0 = 0, mode = "";
    stage.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; p0 = pt; mode = "?";
    }, { passive: true });
    stage.addEventListener("touchmove", function (e) {
      if (!mode) return;
      var dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      if (mode === "?") {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        mode = Math.abs(dx) > Math.abs(dy) ? "x" : "";
      }
      if (mode !== "x") return;
      e.preventDefault();
      pt = clamp(p0 - dx / Math.max(120, stage.clientWidth * 0.32), 0, n - 1);
      kick();
    }, { passive: false });
    stage.addEventListener("touchend", function () {
      if (mode === "x") go(pt);
      mode = "";
    }, { passive: true });

    window.addEventListener("resize", function () { geo = null; cards.forEach(function (c) { c.__far = null; }); render(pv); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
