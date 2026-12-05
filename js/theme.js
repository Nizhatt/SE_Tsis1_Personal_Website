/* theme.js — day / night switch for the whole site.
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
  document.addEventListener("DOMContentLoaded", function () {
    sync();
    document.querySelectorAll(".theme-toggle").forEach(function (b) { b.addEventListener("click", toggle); });
  });
})();
