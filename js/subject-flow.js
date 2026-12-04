/*
 * subject-flow.js — the subjects on the home page as a scroll-driven 3D carousel ("cover flow").
 *
 * The section is pinned (position: sticky) while the visitor scrolls through it. Scroll progress
 * is mapped to a position along the row of cards, so scrolling down moves the cards from right
 * to left across the centre. The card in the centre is larger, sharp and lit with a blue edge
 * glow, and it gives a small spring "jump" when it arrives; its neighbours are smaller, turned
 * away and dimmed. The position dwells a little at each card, so every card can be read.
 *
 * Also: arrow buttons, ←/→/Home/End on the focused carousel, a click on a side card, and a
 * horizontal swipe on touch screens; all of them scroll the page to that card's position.
 * prefers-reduced-motion (or no JavaScript): an ordinary grid of cards, nothing moves.
 * The list is rendered by main.js (renderSubjects), which fires "site:subjects" afterwards.
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var scene, sticky, stage, cards = [], n = 0;
  var pt = 0, pv = 0, running = false, last = 0, active = -1;
  var now, of, term;

  /* the position along the row (0 … n-1) for a scroll progress 0 … 1, with a short dwell at each card */
  function posFor(p) {
    var x = p * (n - 1), k = Math.floor(x), f = x - k;
    return Math.min(n - 1, k + smooth((f - 0.18) / 0.64));
  }
  /* the scroll offset (page Y) at which card i sits in the centre */
  function scrollFor(i) {
    var top = parseFloat(getComputedStyle(sticky).top) || 0;
    var total = scene.offsetHeight - sticky.offsetHeight;
    var y0 = scene.getBoundingClientRect().top + window.pageYOffset - top;
    return y0 + (n > 1 ? i / (n - 1) : 0) * total;
  }
  function progress() {
    var rect = scene.getBoundingClientRect();
    var top = parseFloat(getComputedStyle(sticky).top) || 0;
    var total = rect.height - sticky.offsetHeight;
    if (total <= 0) return 0;
    return clamp((top - rect.top) / total, 0, 1);
  }

  function layout() {
    var w = stage.clientWidth;
    var cw = cards.length ? cards[0].offsetWidth : 300;
    var step1 = Math.min(cw * 0.78, w * 0.3), stepN = Math.min(cw * 0.42, w * 0.13);
    return { step1: step1, stepN: stepN };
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
      c.style.transform = "translate(-50%, -50%) translateX(" + x.toFixed(1) + "px) translateZ(" + z.toFixed(1) + "px) rotateY(" + rot.toFixed(2) + "deg) scale(" + scale.toFixed(3) + ")";
      c.style.zIndex = String(100 - Math.round(a * 10));
      c.style.setProperty("--focus", focus.toFixed(3));
      c.style.setProperty("--dim", Math.min(a, 2.5).toFixed(3));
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
    if (!n) return;
    pt = posFor(progress());
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  function go(i) {
    i = clamp(i, 0, n - 1);
    window.scrollTo({ top: scrollFor(i), behavior: "smooth" });
  }

  function collect() {
    cards = [].slice.call(scene.querySelectorAll(".subject-card"));
    n = cards.length;
    scene.style.setProperty("--n", String(n));
    active = -1;
    cards.forEach(function (c, i) {
      c.addEventListener("click", function () { if (i !== active) go(i); });
    });
    pt = pv = posFor(progress());
    render(pv);
  }

  function init() {
    scene = document.getElementById("subject-flow");
    if (!scene) return;
    sticky = scene.querySelector(".sf-sticky");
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

    /* horizontal swipe on touch screens: one card per swipe */
    var sx = 0, sy = 0, tracking = false;
    stage.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
    }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (!tracking) return; tracking = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) go(active + (dx < 0 ? 1 : -1));
    }, { passive: true });

    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", function () { render(pv); kick(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
