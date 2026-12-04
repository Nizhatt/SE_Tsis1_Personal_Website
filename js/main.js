/*
 * main.js — behaviour shared by all pages:
 *  1. language detection, switching and text rendering (uses window.I18N)
 *  2. mobile navigation
 *  3. page-specific rendering: subjects list + filter, contact links + form
 *  4. scroll animations: reveal, progress bar, hero parallax, skier, career line
 * No external dependencies. Every animation respects prefers-reduced-motion.
 */
(function () {
  "use strict";

  var SUPPORTED = ["kk", "ru", "en"];
  var DEFAULT_LANG = "ru";
  var STORAGE_KEY = "lang";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var currentLang = DEFAULT_LANG;

  /* ───────────── 1. i18n ───────────── */

  function lookup(lang, key) {
    return key.split(".").reduce(function (obj, part) {
      return obj && obj[part] !== undefined ? obj[part] : undefined;
    }, window.I18N[lang]);
  }

  /** Translate a key; falls back to the default language, then to the key itself. */
  function t(key, vars) {
    var value = lookup(currentLang, key);
    if (typeof value !== "string") {
      console.warn("[i18n] missing key", currentLang, key);
      value = lookup(DEFAULT_LANG, key);
      if (typeof value !== "string") value = key;
    }
    var all = Object.assign({ name: lookup(currentLang, "profile.name") || "" }, vars || {});
    return value.replace(/\{(\w+)\}/g, function (m, k) {
      return all[k] !== undefined ? all[k] : m;
    });
  }

  function storedLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function detectLang() {
    var fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (SUPPORTED.indexOf(fromUrl) !== -1) return fromUrl;
    var saved = storedLang();
    if (SUPPORTED.indexOf(saved) !== -1) return saved;
    var nav = (navigator.language || "").slice(0, 2).toLowerCase();
    if (nav === "kk" || nav === "en") return nav;
    return DEFAULT_LANG;
  }

  function applyLanguage(lang) {
    currentLang = SUPPORTED.indexOf(lang) !== -1 ? lang : DEFAULT_LANG;
    var page = document.body.getAttribute("data-page") || "home";

    document.documentElement.lang = currentLang;
    document.title = t("meta." + page + ".title");
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t("meta." + page + ".description"));

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    // data-i18n-attr="aria-label:common.menu;title:common.toTop"
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var parts = pair.split(":");
        if (parts.length === 2) el.setAttribute(parts[0].trim(), t(parts[1].trim()));
      });
    });
    // visible marker for unfinished content
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.classList.toggle("is-draft", /^\[.*\]$/.test(el.textContent.trim()));
    });

    document.querySelectorAll(".lang-switch button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === currentLang));
    });

    // keep the language when moving between pages (works even if localStorage is blocked)
    document.querySelectorAll("a[href]").forEach(function (a) {
      var href = a.getAttribute("href");
      if (!/^[\w-]+\.html(\?.*)?(#.*)?$/.test(href)) return; // internal page links only
      var url = new URL(href, window.location.href);
      url.searchParams.set("lang", currentLang);
      a.setAttribute("href", url.pathname.split("/").pop() + url.search + url.hash);
    });

    try { localStorage.setItem(STORAGE_KEY, currentLang); } catch (e) { /* private mode */ }
    var u = new URL(window.location.href);
    u.searchParams.set("lang", currentLang);
    history.replaceState(null, "", u.pathname + u.search + u.hash);

    renderSubjects();
    renderContacts();
    clearFormErrors();
    document.dispatchEvent(new CustomEvent("site:langchange", { detail: { lang: currentLang } }));
  }

  function initLangSwitch() {
    document.querySelectorAll(".lang-switch button").forEach(function (btn) {
      btn.addEventListener("click", function () { applyLanguage(btn.getAttribute("data-lang")); });
    });
  }

  /* ───────────── 2. navigation ───────────── */

  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var menu = document.getElementById("site-menu");
    if (!toggle || !menu) return;
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
    }
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    var page = document.body.getAttribute("data-page");
    var active = menu.querySelector('[data-nav="' + page + '"]');
    if (active) active.setAttribute("aria-current", "page");
  }

  /* ───────────── 3a. subjects page ───────────── */

  var subjectFilter = "all";

  function renderSubjects() {
    var root = document.getElementById("subjects-list");
    if (!root || !window.SUBJECTS) return;
    root.innerHTML = "";
    var terms = ["f24", "s25", "f25", "s26", "f26"];
    var shown = 0;
    terms.forEach(function (term) {
      var items = window.SUBJECTS.filter(function (s) {
        return s.term === term && (subjectFilter === "all" || s.area === subjectFilter);
      });
      if (!items.length) return;
      var section = document.createElement("section");
      section.className = "term reveal is-visible";
      var h = document.createElement("h2");
      h.className = "term-title";
      h.textContent = t("subjects.term_" + term);
      section.appendChild(h);
      var ul = document.createElement("ul");
      ul.className = "subject-grid";
      items.forEach(function (s) {
        var li = document.createElement("li");
        li.className = "subject-card area-" + s.area;
        var title = document.createElement("h3");
        title.textContent = s.name[currentLang];
        var p = document.createElement("p");
        p.textContent = s.desc[currentLang];
        var tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = t("subjects.area_" + s.area);
        li.appendChild(tag);
        if (s.status === "progress") {
          var badge = document.createElement("span");
          badge.className = "badge-progress";
          badge.textContent = t("common.inProgress");
          li.appendChild(badge);
        }
        li.appendChild(title);
        li.appendChild(p);
        ul.appendChild(li);
        shown++;
      });
      section.appendChild(ul);
      root.appendChild(section);
    });
    var count = document.getElementById("subjects-count");
    if (count) count.textContent = t("subjects.count", { n: shown });
  }

  function initSubjectFilter() {
    var group = document.querySelector(".filter");
    if (!group) return;
    group.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        subjectFilter = btn.getAttribute("data-filter");
        group.querySelectorAll("button").forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        renderSubjects();
      });
    });
  }

  /* ───────────── 3b. contact page ───────────── */

  function renderContacts() {
    var list = document.getElementById("contact-links");
    if (!list || !window.CONTACTS) return;
    var c = window.CONTACTS;
    var items = [
      { key: "email", label: t("contact.emailLabel"), href: c.email ? "mailto:" + c.email : "", text: c.email },
      { key: "github", label: "GitHub", href: c.github, text: c.github.replace(/^https?:\/\//, "") },
      { key: "linkedin", label: "LinkedIn", href: c.linkedin, text: c.linkedin.replace(/^https?:\/\//, "") },
      { key: "telegram", label: "Telegram", href: c.telegram, text: c.telegram.replace(/^https?:\/\//, "") }
    ];
    list.innerHTML = "";
    items.forEach(function (item) {
      if (!item.href) return; // empty value in CONTACTS = not published
      var li = document.createElement("li");
      var label = document.createElement("span");
      label.className = "link-label";
      label.textContent = item.label;
      li.appendChild(label);
      if (/^(https:\/\/|mailto:)/.test(item.href)) {
        var a = document.createElement("a");
        a.href = item.href;
        a.textContent = item.text;
        if (item.href.indexOf("https://") === 0) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
        li.appendChild(a);
      } else {
        var span = document.createElement("span");
        span.className = "is-draft";
        span.textContent = "[" + t("common.draft") + "]";
        li.appendChild(span);
      }
      list.appendChild(li);
    });
  }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // mailto: links longer than ~2000 characters are cut by some mail apps;
  // Cyrillic letters take 6 characters each when URL-encoded, so the message is limited to 300.
  var MAX_MESSAGE = 300;

  function setError(field, msgKey) {
    var input = document.getElementById(field);
    var err = document.getElementById(field + "-error");
    if (!input || !err) return;
    input.setAttribute("aria-invalid", msgKey ? "true" : "false");
    err.textContent = msgKey ? t(msgKey) : "";
  }

  function clearFormErrors() {
    ["cf-name", "cf-email", "cf-message"].forEach(function (f) { setError(f, null); });
    var status = document.getElementById("cf-status");
    if (status) { status.textContent = ""; status.className = "form-status"; }
  }

  function initForm() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements["name"].value.trim();
      var email = form.elements["email"].value.trim();
      var message = form.elements["message"].value.trim();
      var status = document.getElementById("cf-status");
      clearFormErrors();

      var firstInvalid = null;
      if (name.length < 2 || name.length > 60) { setError("cf-name", "contact.errName"); firstInvalid = firstInvalid || "cf-name"; }
      if (!EMAIL_RE.test(email) || email.length > 254) { setError("cf-email", "contact.errEmail"); firstInvalid = firstInvalid || "cf-email"; }
      if (message.length < 10 || message.length > MAX_MESSAGE) { setError("cf-message", "contact.errMessage"); firstInvalid = firstInvalid || "cf-message"; }
      if (firstInvalid) { document.getElementById(firstInvalid).focus(); return; }

      if (!window.CONTACTS || !EMAIL_RE.test(window.CONTACTS.email || "")) {
        status.textContent = t("contact.errNoEmail");
        status.className = "form-status is-error";
        return;
      }
      var body = message + "\n\n— " + name + " <" + email + ">";
      var href = "mailto:" + window.CONTACTS.email +
        "?subject=" + encodeURIComponent(t("contact.subject")) +
        "&body=" + encodeURIComponent(body);
      status.textContent = t("contact.ok");
      status.className = "form-status is-ok";
      window.location.href = href;
    });
  }

  /* ───────────── 4. scroll animations ───────────── */

  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /** 0..1 progress of an element passing through the viewport. */
  function progressOf(el, startAt, endAt) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight;
    var total = r.height - vh * (endAt || 1);
    if (total <= 0) total = r.height;
    var p = (-r.top + vh * (startAt || 0)) / total;
    return Math.max(0, Math.min(1, p));
  }

  var scrollHandlers = [];
  function onScroll(fn) { scrollHandlers.push(fn); }

  function initScrollLoop() {
    var ticking = false;
    function run() {
      ticking = false;
      scrollHandlers.forEach(function (fn) { fn(); });
    }
    function request() { if (!ticking) { ticking = true; requestAnimationFrame(run); } }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    run();
  }

  function initProgressBar() {
    var bar = document.querySelector(".scroll-progress");
    var header = document.querySelector(".site-header");
    onScroll(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.scrollY / max : 0;
      if (bar) bar.style.transform = "scaleX(" + p + ")";
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
    });
  }

  function initHeroParallax() {
    var layers = document.querySelectorAll("[data-depth]");
    if (!layers.length || reduceMotion) return;
    onScroll(function () {
      var y = window.scrollY;
      if (y > window.innerHeight * 1.5) return;
      layers.forEach(function (l) {
        l.style.transform = "translate3d(0," + (y * parseFloat(l.getAttribute("data-depth"))) + "px,0)";
      });
    });
  }

  /* Skier: moves along an SVG slope path as the user scrolls through #ski-scene. */
  function initSkier() {
    var scene = document.getElementById("ski-scene");
    if (!scene) return;
    var path = scene.querySelector("#ski-path");
    var trail = scene.querySelector("#ski-trail");
    var skier = scene.querySelector("#skier");
    var spray = scene.querySelector("#spray");
    if (!path || !skier) return;
    var len = path.getTotalLength();
    if (trail) { trail.style.strokeDasharray = len; trail.style.strokeDashoffset = len; }

    var svg = scene.querySelector(".ski-svg");
    var VB_W = 1200, VB_H = 700;

    /* On narrow (portrait) screens the scene is wider than the viewport,
       so the "camera" (viewBox) pans horizontally to follow the skier. */
    function follow(x, y) {
      if (!svg) return;
      var ratio = svg.clientWidth / Math.max(1, svg.clientHeight);
      // portrait / narrow screens: pan horizontally; very wide (landscape phone): pan vertically
      var visibleW = Math.min(VB_W, VB_H * ratio);
      var visibleH = Math.min(VB_H, VB_W / ratio);
      var vx = Math.max(0, Math.min(VB_W - visibleW, x - visibleW * 0.45));
      var vy = Math.max(0, Math.min(VB_H - visibleH, y - visibleH * 0.6));
      svg.setAttribute("viewBox", [vx, vy, visibleW, visibleH].map(function (n) { return n.toFixed(1); }).join(" "));
    }

    function place(p) {
      var at = Math.max(1, Math.min(len - 1, p * len));
      var pt = path.getPointAtLength(at);
      var ahead = path.getPointAtLength(Math.min(len, at + 1));
      var angle = Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180 / Math.PI;
      // carving: lean into each turn
      var lean = Math.sin(p * Math.PI * 6) * 10;
      skier.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ") rotate(" + angle + ") rotate(" + (-lean) + ")");
      if (trail) trail.style.strokeDashoffset = String(len - at);
      if (spray) spray.style.opacity = String(Math.abs(Math.cos(p * Math.PI * 6)) * 0.9);
      follow(pt.x, pt.y);
    }

    if (reduceMotion) { place(0.55); return; }
    onScroll(function () { place(progressOf(scene, 0.1, 1)); });
  }

  /* Career line on the plans page grows with scroll. */
  function initCareerLine() {
    var ladder = document.querySelector(".career");
    var line = document.querySelector(".career-line-fill");
    if (!ladder || !line) return;
    if (reduceMotion) { line.style.transform = "scaleY(1)"; return; }
    onScroll(function () {
      var r = ladder.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.7 - r.top) / r.height;
      line.style.transform = "scaleY(" + Math.max(0, Math.min(1, p)) + ")";
    });
  }

  /* Gentle snowfall in the hero (canvas, paused when off-screen). */
  function initSnow() {
    var canvas = document.getElementById("snow");
    if (!canvas || reduceMotion || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var flakes = [];
    var visible = true;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(canvas.offsetWidth / 14);
      flakes = [];
      for (var i = 0; i < count; i++) {
        flakes.push({ x: Math.random() * canvas.offsetWidth, y: Math.random() * canvas.offsetHeight,
          r: Math.random() * 2.2 + 0.6, s: Math.random() * 0.6 + 0.25, d: Math.random() * Math.PI * 2 });
      }
    }
    var running = false;
    function frame() {
      if (!visible) { running = false; return; } // stop the loop while the hero is off-screen
      {
        var w = canvas.offsetWidth, h = canvas.offsetHeight;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        flakes.forEach(function (f) {
          f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.3;
          if (f.y > h) { f.y = -4; f.x = Math.random() * w; }
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        });
      }
      requestAnimationFrame(frame);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        visible = e[0].isIntersecting;
        if (visible && !running) { running = true; requestAnimationFrame(frame); }
      }).observe(canvas);
    }
    window.addEventListener("resize", resize);
    resize();
    running = true;
    frame();
  }

  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ───────────── start ───────────── */
  function init() {
    if (!window.I18N) { console.error("[i18n] dictionary not loaded"); return; }
    document.documentElement.classList.add("js");
    initNav();
    initLangSwitch();
    initSubjectFilter();
    initForm();
    applyLanguage(detectLang());
    initYear();
    initReveal();
    initProgressBar();
    initHeroParallax();
    initSkier();
    initCareerLine();
    initSnow();
    initScrollLoop();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // exposed for automated tests only
  window.__site = { t: function (k) { return t(k); }, lang: function () { return currentLang; }, SUPPORTED: SUPPORTED };
})();
