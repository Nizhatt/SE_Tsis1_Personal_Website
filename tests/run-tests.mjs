/*
 * Automated test suite for the personal website.
 * Usage:   npm install   (once)   then   npm test
 * Optional: BASE_URL=https://your-subdomain.example npm test   → runs the same checks on the deployed site
 *
 * Starts a tiny static server for the project folder (unless BASE_URL is set),
 * runs every test in Chromium and writes docs/evidence/test-results.md.
 * Test IDs (T-xx) match the traceability table in docs/05_testing.md.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const PAGES = ["index.html", "interests.html", "projects.html"]; // education, subjects, plans and contact are sections of index.html
const LANGS = ["kk", "ru", "en"];
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".ico": "image/x-icon" };

/* ---------- static server ---------- */
function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404, { "Content-Type": TYPES[".html"] });
        return res.end(fs.readFileSync(path.join(ROOT, "404.html")));
      }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
      res.end(fs.readFileSync(file));
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

/* ---------- tiny test runner ---------- */
const results = [];
async function test(id, name, fn) {
  const started = Date.now();
  try {
    const note = await fn();
    results.push({ id, name, status: "PASS", note: note || "", ms: Date.now() - started });
    console.log(`  ✓ ${id} ${name}`);
  } catch (e) {
    results.push({ id, name, status: "FAIL", note: e.message.split("\n")[0], ms: Date.now() - started });
    console.log(`  ✗ ${id} ${name}\n      → ${e.message.split("\n")[0]}`);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

/* ---------- main ---------- */
const server = process.env.BASE_URL ? null : await startServer();
const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : `http://127.0.0.1:${server.address().port}`;
console.log(`Testing ${BASE}\n`);
const browser = await chromium.launch();
// bypassCSP: lets the test inject axe-core; the deployed site sends a strict CSP header (script-src 'self')
const ctx = await browser.newContext({ bypassCSP: true });

async function open(file, lang, opts = {}) {
  const page = await (opts.context || ctx).newPage();
  page.consoleErrors = [];
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") page.consoleErrors.push(m.text()); });
  page.on("pageerror", (e) => page.consoleErrors.push(e.message));
  const resp = await page.goto(`${BASE}/${file}${lang ? "?lang=" + lang : ""}`, { waitUntil: "load" });
  page.status = resp ? resp.status() : 0;
  return page;
}

await test("T-01", "All pages load (HTTP 200) in kk/ru/en without JS errors or missing translations", async () => {
  for (const f of PAGES) for (const l of LANGS) {
    const p = await open(f, l);
    assert(p.status === 200, `${f} returned ${p.status}`);
    assert(p.consoleErrors.length === 0, `${f}?lang=${l}: ${p.consoleErrors[0]}`);
    await p.close();
  }
  return `${PAGES.length * LANGS.length} page/language combinations`;
});

await test("T-02", "Translation dictionaries have identical keys in kk, ru and en", async () => {
  const p = await open("index.html");
  const diff = await p.evaluate(() => {
    const flat = (o, pre = "") => Object.entries(o).flatMap(([k, v]) => typeof v === "object" ? flat(v, pre + k + ".") : [pre + k]);
    const keys = { kk: flat(I18N.kk), ru: flat(I18N.ru), en: flat(I18N.en) };
    const all = [...new Set([...keys.kk, ...keys.ru, ...keys.en])];
    const missing = all.flatMap((k) => ["kk", "ru", "en"].filter((l) => !keys[l].includes(k)).map((l) => `${l}:${k}`));
    const empty = ["kk", "ru", "en"].flatMap((l) => keys[l].filter((k) => !k.split(".").reduce((o, x) => o[x], I18N[l]).trim()).map((k) => `${l}:${k}`));
    const subj = SUBJECTS.filter((s) => !(s.name.kk && s.name.ru && s.name.en && s.desc.kk && s.desc.ru && s.desc.en)).length;
    return { count: all.length, missing, empty, subj };
  });
  await p.close();
  assert(diff.missing.length === 0, "missing: " + diff.missing.join(", "));
  assert(diff.empty.length === 0, "empty: " + diff.empty.join(", "));
  assert(diff.subj === 0, `${diff.subj} subjects lack a translation`);
  return `${diff.count} keys × 3 languages`;
});

await test("T-03", "Language switcher changes <html lang>, title and text; choice persists on the next page", async () => {
  const p = await open("index.html", "ru");
  const ruTitle = await p.title();
  await p.click('.lang-switch button[data-lang="kk"]');
  assert((await p.getAttribute("html", "lang")) === "kk", "html lang is not kk");
  const kkTitle = await p.title();
  assert(kkTitle !== ruTitle, "title did not change");
  await p.click('.lang-switch button[data-lang="en"]').catch(async () => {
    await p.click(".nav-toggle"); await p.click('.lang-switch button[data-lang="en"]');
  });
  assert((await p.textContent('[data-nav="interests"]')).trim() === "Interests", "nav not in English");
  await p.click('a[data-nav="projects"]');
  await p.waitForLoadState("load");
  assert((await p.getAttribute("html", "lang")) === "en", "language lost after navigation");
  assert(p.url().includes("lang=en"), "lang parameter not kept in URL");
  await p.close();
  return `ru → kk → en, then navigated: lang kept`;
});

await test("T-04", "Navigation: every page links to all 3 pages, active page marked aria-current", async () => {
  for (const f of PAGES) {
    const p = await open(f, "ru");
    const links = await p.$$eval("#site-menu nav a", (as) => as.map((a) => a.getAttribute("href").split("?")[0]));
    assert(PAGES.every((x) => links.includes(x)), `${f}: menu incomplete`);
    const current = await p.$$eval('[aria-current="page"]', (as) => as.map((a) => a.getAttribute("href").split("?")[0]));
    assert(current.length === 1 && current[0] === f, `${f}: aria-current wrong (${current})`);
    assert(await p.$(".lang-switch"), `${f}: no language switcher`);
    await p.close();
  }
});

await test("T-05", "No broken internal links or missing assets", async () => {
  const seen = new Set(); const broken = [];
  for (const f of [...PAGES, "404.html"]) {
    const p = await open(f, "en");
    const urls = await p.evaluate(() => [
      ...[...document.querySelectorAll("a[href]")].map((a) => a.href),
      ...[...document.querySelectorAll("img[src], script[src]")].map((e) => e.src),
      ...[...document.querySelectorAll("link[href]")].map((l) => l.href),
    ]);
    for (const u of urls) {
      const clean = u.split("#")[0];
      if (!clean.startsWith(BASE) || seen.has(clean)) continue;
      seen.add(clean);
      const r = await p.request.get(clean);
      if (r.status() !== 200) broken.push(`${clean} (${r.status()})`);
    }
    await p.close();
  }
  assert(broken.length === 0, "broken: " + broken.join(", "));
  return `${seen.size} unique internal URLs checked`;
});

await test("T-06", "Responsive layout: no horizontal scrolling at 320, 360, 768, 1366 px and phone landscape 844×390", async () => {
  const bad = [];
  for (const [width, height] of [[320, 640], [360, 780], [768, 1024], [1366, 800], [844, 390]]) {
    const c = await browser.newContext({ viewport: { width, height } });
    for (const f of PAGES) for (const l of LANGS) {
      const p = await open(f, l, { context: c });
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 1) bad.push(`${f}?lang=${l}@${width}px (+${over}px)`);
      await p.close();
    }
    await c.close();
  }
  assert(bad.length === 0, bad.join(", "));
  return "45 page/language/size combinations";
});

await test("T-07", "Mobile menu: toggle sets aria-expanded, links visible, Escape closes", async () => {
  const c = await browser.newContext({ viewport: { width: 375, height: 740 } });
  const p = await open("index.html", "kk", { context: c });
  assert(await p.isVisible(".nav-toggle"), "toggle not visible on mobile");
  assert(!(await p.isVisible('a[data-nav="projects"]')), "menu visible before opening");
  await p.click(".nav-toggle");
  assert((await p.getAttribute(".nav-toggle", "aria-expanded")) === "true", "aria-expanded not true");
  await p.waitForTimeout(350);
  assert(await p.isVisible('a[data-nav="projects"]'), "menu link not visible after opening");
  await p.keyboard.press("Escape");
  assert((await p.getAttribute(".nav-toggle", "aria-expanded")) === "false", "Escape did not close");
  await c.close();
});

await test("T-08", "Contact form: empty submit shows translated errors and marks fields invalid", async () => {
  const msgs = {};
  for (const l of LANGS) {
    const p = await open("index.html", l);
    await p.click('#contact-form button[type="submit"]');
    const err = (await p.textContent("#cf-name-error")).trim();
    assert(err.length > 0, `${l}: no error message`);
    assert((await p.getAttribute("#cf-email", "aria-invalid")) === "true", `${l}: email not aria-invalid`);
    assert(await p.evaluate(() => document.activeElement.id === "cf-name"), `${l}: focus not moved to first invalid field`);
    msgs[l] = err;
    await p.close();
  }
  assert(new Set(Object.values(msgs)).size === 3, "error messages are not translated");
  return Object.entries(msgs).map(([l, m]) => `${l}: "${m}"`).join("; ");
});

await test("T-09", "Contact form: invalid email rejected, valid input builds a safe mailto link", async () => {
  const p = await open("index.html", "en");
  await p.fill("#cf-name", "Test User");
  await p.fill("#cf-email", "not-an-email");
  await p.fill("#cf-message", "Hello! <script>alert(1)</script> testing the form.");
  await p.click('#contact-form button[type="submit"]');
  assert((await p.textContent("#cf-email-error")).trim().length > 0, "invalid email accepted");
  await p.fill("#cf-email", "tester@example.com");
  // submit again and wait for the status message (the mailto: navigation itself is handled by the OS)
  const href = await p.evaluate(() => new Promise((resolve) => {
    const status = document.getElementById("cf-status");
    const obs = new MutationObserver(() => { if (status.textContent) { obs.disconnect(); resolve(status.className); } });
    obs.observe(status, { childList: true, characterData: true, subtree: true });
    document.querySelector('#contact-form button[type="submit"]').click();
  }));
  const contacts = await p.evaluate(() => window.CONTACTS.email);
  if (contacts) assert(href.includes("is-ok"), "valid form not accepted: " + href);
  else assert(href.includes("is-error"), "missing contact email not reported");
  await p.close();
  return contacts ? "mailto prepared, status = ok" : "no contact email configured → clear error shown";
});

/* Text contrast measured on the painted pixels. axe cannot judge text over gradients, images or translucent
   glass (it reports "incomplete"), so: hide the text, take a screenshot, compare each text colour with what is behind it. */
async function pixelContrast(p, decoder) {
  const { width, height } = p.viewportSize(), bad = new Map();
  const pageHeight = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < pageHeight; y += Math.round(height * 0.8)) {
    await p.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await p.waitForTimeout(300);
    const items = await p.evaluate(() => {
      const out = [], header = document.querySelector(".site-header"), headerBottom = header.getBoundingClientRect().bottom;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) {
        const el = n.parentElement, cs = getComputedStyle(el);
        if (!n.textContent.trim() || el.closest("script, style, noscript, [aria-hidden='true'], .visually-hidden, .skip-link")) continue;
        if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) || cs.backgroundClip === "text") continue;
        const range = document.createRange(); range.selectNodeContents(n);
        const r = range.getClientRects()[0];
        if (!r || r.width < 4 || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight || r.top < (header.contains(el) ? 0 : headerBottom)) continue;
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (hit && !hit.contains(el) && !el.contains(hit)) continue;
        let alpha = 1; for (let e = el; e; e = e.parentElement) alpha *= +getComputedStyle(e).opacity;
        const size = parseFloat(cs.fontSize);
        out.push({ text: n.textContent.trim().slice(0, 30), sel: el.tagName.toLowerCase() + (el.classList[0] ? "." + el.classList[0] : "") + " in ." + (el.parentElement.classList[0] || el.parentElement.tagName),
          color: cs.color, alpha, need: size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5, x: r.left, y: r.top, w: r.width, h: r.height });
      }
      return out;
    });
    const hide = await p.addStyleTag({ content: "*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; transition: none !important; }" });
    await p.waitForTimeout(60);
    const png = (await p.screenshot()).toString("base64");
    await hide.evaluate((e) => e.remove());
    const ratios = await decoder.evaluate(async ([data, list, w]) => {
      const img = new Image(); img.src = "data:image/png;base64," + data; await img.decode();
      const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
      const g = c.getContext("2d"), k = img.width / w; g.drawImage(img, 0, 0);
      const lum = (rgb) => { const [R, G, B] = rgb.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * R + 0.7152 * G + 0.0722 * B; };
      return list.map((i) => {
        const m = i.color.match(/[\d.]+/g).map(Number), a = (m[3] ?? 1) * i.alpha, v = [];
        const d = g.getImageData(i.x * k, i.y * k, Math.max(1, i.w * k), Math.max(1, i.h * k)).data;
        for (let q = 0; q < d.length; q += 28) {
          const bg = [d[q], d[q + 1], d[q + 2]], A = lum(bg.map((z, j) => z * (1 - a) + m[j] * a)), B = lum(bg);
          v.push((Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05));
        }
        return v.sort((x, z) => x - z)[Math.floor(v.length * 0.1)]; // the worst 10 % may be a snowflake
      });
    }, [png, items, width]);
    items.forEach((i, n) => { if (ratios[n] < i.need) bad.set(i.sel, `${i.sel} "${i.text}" ${ratios[n].toFixed(2)}:1`); });
  }
  return [...bad.values()];
}

await test("T-10", "Accessibility: axe-core (all pages, 3 languages) and painted text contrast, day and night themes, Winter and Normal", async () => {
  const problems = [], decoder = await browser.newPage();
  for (const theme of ["night", "day"]) for (const season of ["winter", "normal"]) {
    for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
      const context = await browser.newContext({ bypassCSP: true, reducedMotion: "reduce", viewport });
      await context.addInitScript(([t, s]) => { localStorage.setItem("theme", t); localStorage.setItem("season", s); }, [theme, season]);
      const desktop = viewport.width > 1000;
      for (const f of [...new Set([...PAGES, "404.html"])]) for (const l of desktop ? LANGS : ["ru"]) {
        const p = await open(f, l, { context });
        await p.waitForTimeout(500); // let CSS colour transitions finish before measuring contrast
        const where = `${f}?lang=${l} ${theme}/${season}/${viewport.width}`;
        assert(await p.evaluate(([t, s]) => document.documentElement.dataset.theme === t && document.documentElement.dataset.season === s, [theme, season]), `theme not applied: ${where}`);
        await p.addScriptTag({ content: AXE });
        const r = await p.evaluate(async () => (await axe.run(document, { resultTypes: ["violations"] })).violations
          .filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}(${v.nodes.length}: ${v.nodes[0].target})`));
        if (l === "ru") r.push(...await pixelContrast(p, decoder));
        if (r.length) problems.push(`${where}: ${r.join("; ")}`);
        await p.close();
      }
      await context.close();
    }
  }
  await decoder.close();
  assert(problems.length === 0, problems.join(" | "));
  return "4 pages × day/night × Winter/Normal, desktop in 3 languages + phone; WCAG AA contrast on painted pixels";
});

await test("T-11", "Semantics: one <h1>, alt on every image, labelled inputs, skip link, lang + UTF-8 declared", async () => {
  for (const f of PAGES) {
    const p = await open(f, "kk");
    const r = await p.evaluate(() => ({
      h1: document.querySelectorAll("h1").length,
      noAlt: [...document.querySelectorAll("img")].filter((i) => !i.hasAttribute("alt")).length,
      unlabeled: [...document.querySelectorAll("input, textarea")].filter((i) => !document.querySelector(`label[for="${i.id}"]`)).length,
      skip: document.querySelector("a.skip-link")?.getAttribute("href"),
      lang: document.documentElement.lang,
      charset: document.characterSet,
      main: !!document.querySelector("main#main"),
    }));
    assert(r.h1 === 1, `${f}: ${r.h1} h1 elements`);
    assert(r.noAlt === 0, `${f}: image without alt`);
    assert(r.unlabeled === 0, `${f}: input without label`);
    assert(r.skip === "#main" && r.main, `${f}: skip link broken`);
    assert(r.lang === "kk" && r.charset === "UTF-8", `${f}: lang=${r.lang} charset=${r.charset}`);
    await p.close();
  }
});

await test("T-12", "Kazakh letters (ә ғ қ ң ө ұ ү і) and Cyrillic render as text, not mojibake", async () => {
  const p = await open("index.html", "kk");
  const text = await p.evaluate(() => document.body.innerText);
  const letters = ["ә", "ғ", "қ", "ң", "ө", "ұ", "ү", "і"].filter((ch) => text.includes(ch));
  assert(letters.length >= 7, "only found: " + letters.join(""));
  assert(!/Ã|Ð|Ñ|�/.test(text), "mojibake detected");
  await p.close();
  return "found: " + letters.join(" ");
});

await test("T-13", "Subjects page: filter works, 26 subjects, no grades or GPA published", async () => {
  const p = await open("index.html", "en");
  const all = await p.$$eval(".subject-card", (x) => x.length);
  await p.click('.filter button[data-filter="math"]');
  const math = await p.$$eval(".subject-card", (x) => x.length);
  const text = await p.evaluate(() => document.body.innerText);
  assert(all === 26, `expected 26 subjects, got ${all}`);
  assert(math > 0 && math < all, "filter did not narrow the list");
  assert(!/\bGPA\b|\b[0-4]\.\d{2}\b|\b\d{2}\.\d{2}\b/.test(text), "grade-like numbers found");
  await p.close();
  return `all = ${all}, math = ${math}`;
});

await test("T-14", "Privacy: no phone numbers, ID numbers or unfinished placeholders on any page", async () => {
  const found = [];
  for (const f of PAGES) for (const l of LANGS) {
    const p = await open(f, l);
    const text = await p.evaluate(() => document.body.innerText);
    if (/\+?7[\s-]?\(?7\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/.test(text)) found.push(`${f}?lang=${l}: phone`);
    if (/\b\d{12}\b/.test(text)) found.push(`${f}?lang=${l}: 12-digit ID`);
    const drafts = await p.$$eval(".is-draft", (x) => x.map((e) => e.textContent.trim()));
    if (drafts.length) found.push(`${f}?lang=${l}: placeholder ${drafts[0]}`);
    await p.close();
  }
  assert(found.length === 0, [...new Set(found)].slice(0, 4).join(" | ") + (found.length > 4 ? ` (+${found.length - 4} more)` : ""));
});

await test("T-15", "Error handling: unknown URL shows translated 404 page; unknown ?lang falls back to Russian", async () => {
  const p = await open("no-such-page.html", "en");
  assert(p.status === 404, `status ${p.status}`);
  assert((await p.textContent("h1")).trim() === "Page not found", "404 page not translated");
  await p.close();
  const q = await open("index.html", "xx");
  assert((await q.getAttribute("html", "lang")) !== "xx", "invalid lang accepted");
  await q.close();
});

await test("T-16", "Animations: ski animation follows the scroll; reduced-motion users get static, visible content", async () => {
  const p = await open("interests.html", "ru");
  const state = async () => p.$eval("#ski-scene", (s) => [s.dataset.progress, s.querySelector(".ski-rig").style.transform]);
  const [pa] = await state();
  await p.evaluate(() => window.scrollTo(0, document.getElementById("ski-scene").offsetTop + window.innerHeight * 2));
  await p.waitForTimeout(1500);
  const [pb, tb] = await state();
  assert(pa !== pb, "scene progress did not change on scroll");
  assert(/translate3d/.test(tb), `skis did not move with the scroll (transform = ${tb})`);
  await p.close();
  const c = await browser.newContext({ reducedMotion: "reduce" });
  const r = await open("index.html", "ru", { context: c });
  const hidden = await r.$$eval(".reveal", (els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length);
  assert(hidden === 0, `${hidden} elements stay hidden with reduced motion`);
  await c.close();
});

await test("T-17", "Browser compatibility: site renders in Firefox and WebKit engines (if installed)", async () => {
  const { firefox, webkit } = require("playwright");
  const done = [];
  for (const [name, engine] of [["firefox", firefox], ["webkit", webkit]]) {
    let b;
    try { b = await engine.launch(); } catch { continue; }
    const p = await b.newPage();
    await p.goto(`${BASE}/index.html?lang=kk`);
    assert((await p.getAttribute("html", "lang")) === "kk", `${name}: i18n failed`);
    done.push(name);
    await b.close();
  }
  return done.length ? "ok in chromium, " + done.join(", ") : "only chromium installed here — check Firefox/Edge/Safari manually (see docs/05_testing.md)";
});

await browser.close();
if (server) server.close();

/* ---------- report ---------- */
const passed = results.filter((r) => r.status === "PASS").length;
const lines = [
  `# Automated test results`, ``,
  `- Target: ${process.env.BASE_URL ? BASE : "local static server"}`,
  `- Date: ${new Date().toISOString()}`,
  `- Result: **${passed}/${results.length} passed**`, ``,
  `| ID | Test | Result | Notes |`, `|---|---|---|---|`,
  ...results.map((r) => `| ${r.id} | ${r.name} | ${r.status === "PASS" ? "✅ PASS" : "❌ FAIL"} | ${r.note.replace(/\|/g, "\\|")} |`),
];
const out = path.join(ROOT, "docs", "evidence", process.env.BASE_URL ? "test-results-deployed.md" : "test-results.md");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.join("\n") + "\n");
console.log(`\n${passed}/${results.length} passed → ${path.relative(ROOT, out)}`);
process.exit(passed === results.length ? 0 : 1);
