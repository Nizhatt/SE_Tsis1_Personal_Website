# 3. Software design

## 3.1 Sitemap
Source: [`diagrams/sitemap.mmd`](diagrams/sitemap.mmd) (rendered: `sitemap.png`)

```
Home (index.html) — one long scrolling page
│   ├── hero + short facts
│   ├── #education                  KBTU · SITE · Information Systems · school · timeline
│   ├── #subjects                   26 subjects by semester · filter by area
│   ├── #plans                      internship → junior → middle → senior → team lead
│   └── #contact, #privacy          links · contact form · privacy statement
├── Interests (interests.html)      scroll-driven drawn ski animation (SVG skis, transform/opacity only) with captions (history of skiing → my story); page ends when the skier stops
└── Projects (projects.html)        KiNora (screenshots) · this website · skills · languages
404.html                            translated "page not found" → Home
Old URLs education/subjects/plans/contact.html → 301 redirect to the home-page section (.htaccess)
```
Every page has the same header (logo, 3-item menu, ҚАЗ/РУС/ENG switcher) and footer (privacy link, back to top).

## 3.2 Low-fidelity wireframes

**Desktop (≥ 1020 px)**
```
┌──────────────────────────────────────────────────────────────────────┐
│ [logo] Name      Home Education Subjects Interests Projects Plans Contact  [ҚАЗ|РУС|ENG] │
├──────────────────────────────────────────────────────────────────────┤
│  HERO (sky gradient + snow + parallax mountains)                     │
│  [KBTU · IS · 3rd year]                          ┌──────────┐        │
│  Hi! I'm                                         │  PHOTO   │        │
│  NAME SURNAME (gradient)                         │  3:4     │        │
│  Lead paragraph …                                └──────────┘        │
│  (My education) (Get in touch)                                       │
│                       ˅ scroll                                       │
├──────────────────────────────────────────────────────────────────────┤
│ At a glance:  [University] [Programme] [Year] [Goal]                 │
├──────────────────────────────────────────────────────────────────────┤
│ What's on this site:  [card][card][card] / [card][card][card]        │
├──────────────────────────────────────────────────────────────────────┤
│ © 2026 Name · Built for TSIS #01            Privacy · Back to top    │
└──────────────────────────────────────────────────────────────────────┘
Inner pages: H1 + lead → content in 1–2 columns of cards → footer.
Interests: pinned full-screen scene (560 vh scroll, 480 vh on phones) — "Mountain Journey" in 5 stages: start on the summit (15 %), descent (25 %), turns with snow spray (25 %), jump with slow motion (20 %), stop and sunset panorama (15 %); stage indicator bottom-left, text card top-right.
```

**Mobile (≤ 520 px)**
```
┌────────────────────────┐
│ [logo] Name       [☰]  │  ☰ opens: 7 links stacked + [ҚАЗ|РУС|ENG]
├────────────────────────┤
│ ┌──────┐               │
│ │PHOTO │               │
│ └──────┘               │
│ [KBTU · IS · 3rd year] │
│ Hi! I'm                │
│ NAME SURNAME           │
│ Lead …                 │
│ (My education)         │
│ (Get in touch)         │
├────────────────────────┤
│ [fact] (1 column)      │
│ [card] (1 column)      │
├────────────────────────┤
│ footer                 │
└────────────────────────┘
Subjects: 3D carousel, one card in the centre (74 vw wide), swipe left/right; filter chips scroll sideways.  Projects: screenshots swipe horizontally.
```

## 3.3 Architecture
Component diagram: [`diagrams/component-diagram.mmd`](diagrams/component-diagram.mmd) · Sequence diagram (language switch): [`diagrams/sequence-language-switch.mmd`](diagrams/sequence-language-switch.mmd) · Use-case diagram: [`diagrams/use-case.mmd`](diagrams/use-case.mmd)

- **Type:** static multi-page website, client-side rendering of text. No server code, no build step, no libraries.
- **Page / component structure:** 8 HTML files contain only semantic structure (`header/nav/main/section/article/footer`) and `data-i18n="section.key"` attributes. `css/style.css` holds design tokens and all styles. `js/main.js` is one IIFE with small functions: i18n engine, navigation, subjects renderer/filter, contact links + form validation, scroll animations.
- **Content:** `js/i18n.js` (object `I18N` with `kk`, `ru`, `en`, plus `CONTACTS`) and `js/subjects.js` (array `SUBJECTS`). Content is therefore separate from presentation; adding a language = adding one object with the same keys.
- **Navigation:** the same 7-item menu on every page, current page marked `aria-current="page"`; on ≤ 1020 px it becomes a disclosure menu (`aria-expanded`, Escape closes).
- **Language switching:** see the sequence diagram. Priority: `?lang=` in URL → `localStorage.lang` → browser language → Russian. `applyLanguage()` sets every `[data-i18n]` element's `textContent`, translated attributes (`data-i18n-attr`), `<title>`, meta description, `<html lang>`, the switcher's `aria-pressed`, and appends `?lang=xx` to internal links so the language survives navigation even when storage is blocked. Missing keys fall back to Russian and log a console warning (tests fail on warnings).
- **Storage:** only `localStorage["lang"]`. No cookies, no database. The contact form builds a `mailto:` URL; nothing is stored or transmitted by the site.
- **Animations:** one `requestAnimationFrame`-throttled scroll loop drives: progress bar, header shadow, hero parallax, career-line fill. Reveal-on-scroll uses `IntersectionObserver`. Snow is a canvas paused when off-screen. The ski scene (`js/ski.js`) has its own loop: scroll sets a target progress, the shown progress eases towards it, a camera (position, zoom, tilt) follows the skier and moves 4 parallax layers at different speeds. `prefers-reduced-motion` disables all of it (the ski scene shows one static frame).
- **Hosting:** InfinityFree Apache; `.htaccess` forces HTTPS, sets the 404 page, security headers (CSP `default-src 'self'`), blocks dev files.

## 3.4 Design decisions

**DD-01 — Client-side dictionary (one HTML per page) instead of three copies of every page (`/kk/`, `/ru/`, `/en/`).**
- Chosen: one set of HTML files + `i18n.js`, switched in the browser.
- Pros: one structure to maintain; switching is instant and keeps the scroll position; adding a language is one object; a test can prove all keys exist in all languages.
- Cons / trade-offs: text needs JavaScript (a `<noscript>` notice is shown); search engines index mostly the default language; the first paint shows empty text for a few milliseconds.
- Why acceptable: audience is people with modern browsers, not SEO; the assignment values consistency across translations, which one dictionary enforces.

**DD-02 — Plain HTML/CSS/JS without a framework or build step (no React, Tailwind, Bootstrap).**
- Pros: nothing to install for hosting; files upload directly to InfinityFree; zero dependencies → no supply-chain or licence issues; the author can explain every line; very small pages (< 300 KB incl. photo).
- Cons: shared header/footer are repeated in 8 files (risk of inconsistency); no component system.
- Mitigation: test T-04 checks every page's menu and switcher; AGENTS.md tells agents to change all 8 pages.

**DD-03 — Contact form via `mailto:` instead of PHP `mail()` or a third-party form service.**
- Pros: no personal data stored on the hosting; works on InfinityFree (which blocks `mail()` on free plans); no external service with its own privacy policy.
- Cons: requires a mail app on the visitor's device; we cannot confirm delivery.
- Mitigation: the email address is also shown as a plain link.

**DD-04 — Scroll-driven SVG skier instead of a video/GIF or an animation library (GSAP/Lottie).**
- Pros: tiny (≈ 2 KB), sharp on any screen, controlled by scroll position (user is in control), easy to disable for reduced motion, no licence questions.
- Cons: hand-made illustration is simple; JS math for path following.
- Update 05 Dec 2026 (author's spec "Winter Ski Experience", which suggested GSAP + ScrollTrigger): kept our own scroll engine instead, because the spec itself says not to add dependencies when the project already has its own solution. Our loop does what ScrollTrigger's `scrub` does (progress eases towards the scroll position, works forwards and backwards), the scenery is generated SVG layers (≈ 40 KB gzipped) and the snowfall is a small canvas engine.

- Update 06 Dec 2026 (author's redesign plan "Alpine Winter Edition", again listing GSAP / ScrollTrigger): still no library. Every effect in the plan (scroll reveal, parallax, timeline fill, carousel, glow, tilt) already runs on the site's own small scroll loop and CSS transitions; GSAP would add ≈ 70 KB and a third-party CDN to the CSP for no visible gain.

**DD-05 — Home page effects drawn in code (CSS/SVG/canvas) instead of photos, video or an effects library.**
- Pros: no copyright problems with the mood-board photos; ≈ 12 KB instead of megabytes of images/video; every effect can be disabled for reduced motion and touch devices; works offline.
- Cons: illustration is stylised, not photo-realistic; more custom code (`js/ski.js`).
- Performance safeguards: snow canvas capped at device-pixel-ratio 2 and fewer flakes on small screens; stars are 70–150 tiny elements; cursor and tilt only for a fine pointer (mouse).

## 3.5 Reuse and licences

| Component | Source | Licence | Where |
|---|---|---|---|
| — (no third-party runtime code) | — | — | The deployed site uses only files written for this project |
| Playwright (dev only) | npmjs.com/package/playwright | Apache-2.0 | `tests/` — not deployed |
| axe-core (dev only) | npmjs.com/package/axe-core | MPL-2.0 | `tests/` — not deployed |
| Mermaid syntax (docs) | mermaid.js.org | MIT | `docs/diagrams/*.mmd` |
| System UI font stack | OS fonts | OS licences | no font files shipped |
| Own code / SVG illustrations | written with AI assistance (Claude), reviewed by the author | MIT (see `LICENSE`) | all |
