/*
 * ski.js — scroll-driven ski video on the Interests page.
 *
 * The section is pinned (position: sticky) while the visitor scrolls through it.
 * Scroll progress p (0…1) is mapped to the video time, so scrolling "plays" the clip
 * forwards and backwards. The video has no sound track and never plays by itself.
 * Captions (.ski-cap with data-from / data-to) fade in and out over the video, a big title
 * splits apart at the start, fog thickens between chapters, a small ring shows progress.
 *
 * Smoothness: the shown progress eases towards the scroll position, and a new seek is
 * only requested when the previous one has finished (video.seeking === false).
 * The files are encoded with a keyframe on (almost) every frame, so seeking is fast.
 * Phones get a smaller file (640 px), loaded once into memory. prefers-reduced-motion: one still image, no video,
 * captions shown as a list.
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }

  function init() {
    var scene = document.getElementById("ski-scene");
    var video = document.getElementById("ski-video");
    if (!scene || !video) return;
    var sticky = scene.querySelector(".ski-sticky");
    var caps = [].map.call(scene.querySelectorAll(".ski-cap"), function (c) {
      return { el: c, from: parseFloat(c.getAttribute("data-from")), to: parseFloat(c.getAttribute("data-to")) };
    });

    /* "Skip the animation": fast-forward through the pinned scene (see siteFastForward in main.js) */
    var skip = scene.querySelector(".kin-skip");
    var after = skip && document.getElementById(skip.getAttribute("href").slice(1));
    if (skip && after) skip.addEventListener("click", function (e) {
      e.preventDefault();
      window.siteFastForward(after, { busy: function () { return !!video.src && video.seeking; } });
    });

    if (reduceMotion) {
      scene.classList.add("is-static");
      video.remove();                                        // the still image stays
      return;
    }

    /* pick the file size for this screen; WebM (VP9) where supported, otherwise MP4 (H.264, Safari).
       The whole file is downloaded once and played from memory (blob URL): seeking is then instant
       and also works on simple local servers that do not support HTTP range requests. */
    var size = Math.min(window.innerWidth, window.innerHeight * 16 / 9) <= 700 ? "768" : "1024";
    /* phones: H.264 (MP4) is decoded in hardware, so scrubbing by scroll stays smooth; VP9 often is not */
    var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    var webm = !coarse && video.canPlayType('video/webm; codecs="vp9"');
    var url = "video/ski-" + size + (webm ? ".webm" : ".mp4");
    video.muted = true;
    if (window.fetch && window.URL && URL.createObjectURL) {
      fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
        .then(function (blob) { video.src = URL.createObjectURL(blob); })
        .catch(function () { video.src = url; });
    } else {
      video.src = url;
    }

    function target() {
      var rect = scene.getBoundingClientRect();
      var top = parseFloat(getComputedStyle(sticky).top) || 0;
      var total = rect.height - sticky.offsetHeight;
      if (total <= 0) return 0;
      return clamp((top - rect.top) / total, 0, 1);
    }

    var pt = target(), pv = pt, running = false, last = 0, primed = false;

    var word = scene.querySelector(".ski-word"), fog = scene.querySelector(".ski-fog"), ring = scene.querySelector(".ski-ring");
    /* fog thickens at each change of chapter: half-way between one caption's end and the next one's start */
    var gaps = [];
    for (var g = 0; g + 1 < caps.length; g++) gaps.push((caps[g].to + caps[g + 1].from) / 2);

    function render(p) {
      scene.setAttribute("data-progress", p.toFixed(3));
      if (word) word.style.setProperty("--split", smooth(seg(p, 0.01, 0.1)).toFixed(3));
      if (ring) ring.style.setProperty("--p", p.toFixed(3));
      if (fog) {
        var f = 0;
        gaps.forEach(function (m) { f = Math.max(f, 1 - Math.abs(p - m) / 0.045); });
        fog.style.setProperty("--fog", (0.7 * smooth(f)).toFixed(3));
        fog.style.setProperty("--drift", (p * 60).toFixed(2));
      }
      caps.forEach(function (c) {
        var show = (c.from <= 0 ? 1 : smooth(seg(p, c.from, c.from + 0.02))) * (1 - smooth(seg(p, c.to - 0.02, c.to)));   // short fades, long hold
        c.el.style.setProperty("--show", show.toFixed(3));
      });
      var d = video.duration;
      if (d && isFinite(d) && !video.seeking) {
        var t = clamp(p, 0, 1) * (d - 0.05);
        if (Math.abs(video.currentTime - t) > 1 / 60) video.currentTime = t;
      }
    }

    function frame(now) {
      var dt = last ? clamp((now - last) / 16.67, 0.5, 8) : 1; last = now;
      var diff = pt - pv;
      pv = Math.abs(diff) < 0.0003 ? pt : pv + diff * (1 - Math.pow(1 - 0.14, dt));
      render(pv);
      if (pv !== pt || video.seeking) requestAnimationFrame(frame);
      else { running = false; last = 0; }
    }
    function kick() {
      pt = target();
      if (!primed) {                                         // some mobile browsers only decode after play()
        primed = true;
        var pr = video.play();
        if (pr && pr.then) pr.then(function () { video.pause(); render(pv); }).catch(function () {});
        else video.pause();
      }
      if (!running) { running = true; requestAnimationFrame(frame); }
    }
    video.addEventListener("loadedmetadata", function () { render(pv); });
    video.addEventListener("seeked", function () { if (!running) kick(); });
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    render(pv);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
