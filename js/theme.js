/* theme.js — day / night switch and the Winter / Normal season switch for the whole site.
   Loaded in <head> without defer so the saved theme is set before the first paint (no flash).
   The choice is kept in localStorage ("theme": "day" | "night"); the default is the night look. */
(function () {
  "use strict";
  var KEY = "theme";
  var root = document.documentElement;
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode */ } }
  var saved = read();
  root.setAttribute("data-theme", saved === "day" ? "day" : "night");

  function sync() {
    var day = root.getAttribute("data-theme") === "day";
    document.querySelectorAll(".theme-toggle").forEach(function (b) { b.setAttribute("aria-pressed", day ? "true" : "false"); });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", day ? "#eaf3fc" : "#050b1a");
  }
  function set(next) {
    root.setAttribute("data-theme", next);
    save(next);
    sync();
    document.dispatchEvent(new CustomEvent("themechange", { detail: next }));
  }
  function toggle() {
    var next = root.getAttribute("data-theme") === "day" ? "night" : "day";
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // a short cross-fade between the two looks where the browser supports it
    if (document.startViewTransition && !calm) document.startViewTransition(function () { set(next); });
    else set(next);
  }

  /* Season: "winter" (snow, aurora, candy cursor, garland lights) or "normal" (the same design,
     calmer: no snowfall and no festive details). Saved in localStorage ("season"), default winter. */
  var SKEY = "season";
  var savedSeason = null;
  try { savedSeason = localStorage.getItem(SKEY); } catch (e) { /* private mode */ }
  root.setAttribute("data-season", savedSeason === "normal" ? "normal" : "winter");
  window.siteWinter = function () { return root.getAttribute("data-season") !== "normal"; };
  function syncSeason() {
    var w = window.siteWinter();
    document.querySelectorAll(".season-toggle").forEach(function (b) { b.setAttribute("aria-pressed", w ? "true" : "false"); });
  }
  function setSeason(next) {
    root.setAttribute("data-season", next);
    try { localStorage.setItem(SKEY, next); } catch (e) { /* private mode */ }
    syncSeason();
    document.dispatchEvent(new CustomEvent("seasonchange", { detail: next }));
  }
  function toggleSeason() {
    var next = window.siteWinter() ? "normal" : "winter";
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !calm) document.startViewTransition(function () { setSeason(next); });
    else setSeason(next);
  }

  document.addEventListener("DOMContentLoaded", function () {
    sync();
    syncSeason();
    document.querySelectorAll(".theme-toggle").forEach(function (b) { b.addEventListener("click", toggle); });
    document.querySelectorAll(".season-toggle").forEach(function (b) { b.addEventListener("click", toggleSeason); });
  });
})();
