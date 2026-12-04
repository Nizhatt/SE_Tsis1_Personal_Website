/*
 * vibe.js — the "Vibe coding" hobby on the Interests page.
 *
 * A small demo window plays the way this very section was made: the prompt is typed in, the AI
 * answers, code lines appear, the tests run, the result slides in. It plays only while the window
 * is on screen (and starts again from the beginning each time it comes back), so it never takes
 * over the page scroll. The step list above follows along. Numbers count up when they come into
 * view. The full texts always stay in the page for screen readers; only the visible copy is typed.
 * prefers-reduced-motion: everything is shown in its final state, nothing moves.
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function init() {
    var demo = document.getElementById("vibe-demo");
    var section = document.getElementById("vibe");
    if (!demo || !section) return;
    var steps = [].slice.call(section.querySelectorAll(".vibe-steps li"));
    var msgs = [].slice.call(demo.querySelectorAll(".vibe-msg"));
    var lines = [].slice.call(demo.querySelectorAll(".vibe-line"));

    if (reduceMotion || !("IntersectionObserver" in window)) {
      section.classList.add("is-static");
      return;
    }
    section.classList.add("is-live");

    /* each message gets a visible "typed" copy; the original text is kept for screen readers */
    msgs.forEach(function (m) {
      var src = m.querySelector(".vibe-text");
      src.classList.add("visually-hidden");
      var shown = document.createElement("span");
      shown.className = "vibe-typed";
      shown.setAttribute("aria-hidden", "true");
      src.parentNode.insertBefore(shown, src.nextSibling);
      m.__src = src; m.__shown = shown;
    });

    var timers = [], playing = false;
    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function stop() { timers.forEach(clearTimeout); timers = []; playing = false; }
    function step(n) {
      steps.forEach(function (li, i) {
        li.classList.toggle("is-on", i + 1 === n);
        li.classList.toggle("is-done", i + 1 < n);
      });
    }
    function reset() {
      demo.classList.remove("is-run", "is-ok", "is-result");
      msgs.forEach(function (m) { m.classList.remove("is-on", "is-typing"); m.__shown.textContent = ""; });
      lines.forEach(function (l) { l.classList.remove("is-on"); });
      step(1);
    }
    function type(m, start, speed) {               // returns the time when typing ends
      var text = m.__src.textContent;
      at(start, function () { m.classList.add("is-on", "is-typing"); });
      for (var i = 1; i <= text.length; i++) {
        (function (k) { at(start + k * speed, function () { m.__shown.textContent = text.slice(0, k); }); })(i);
      }
      var end = start + text.length * speed;
      at(end + 200, function () { m.classList.remove("is-typing"); });
      return end + 300;
    }

    function play() {
      stop(); reset(); playing = true;
      var t = 500;
      at(t, function () { step(2); });
      t = type(msgs[0], t, 32);
      t = type(msgs[1], t + 300, 18);
      at(t, function () { step(3); });
      lines.forEach(function (l, i) { at(t + i * 260, function () { l.classList.add("is-on"); }); });
      t += lines.length * 260 + 300;
      at(t, function () { step(4); demo.classList.add("is-run"); });
      at(t + 1100, function () { demo.classList.add("is-ok"); });
      at(t + 1900, function () { step(5); demo.classList.add("is-result"); });
      at(t + 7000, play);                           // loop while on screen
    }

    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !playing) play();
        else if (!e.isIntersecting) { stop(); reset(); }
      });
    }, { threshold: 0.35 }).observe(demo);

    /* language switch: start again with the new texts */
    document.addEventListener("site:langchange", function () { if (playing) play(); });

    /* numbers count up every time they come into view */
    var nums = [].slice.call(section.querySelectorAll(".vibe-num[data-count]"));
    function fmt(v, el) {
      var s = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
      return el.hasAttribute("data-plus") ? s + "+" : s;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var el = e.target, to = parseInt(el.getAttribute("data-count"), 10);
        el.__run = (el.__run || 0) + 1;
        var run = el.__run;
        if (!e.isIntersecting) { el.textContent = fmt(0, el); return; }
        var t0 = performance.now();
        (function tick(now) {
          if (run !== el.__run) return;
          var k = Math.min(1, (now - t0) / 1400);
          el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 3))), el);
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { io.observe(n); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
