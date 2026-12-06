<p align="center">
  <a href="https://nizhat.wuaze.com/"><img src="docs/brand/banner.png" alt="Nizhat Yussupzhanov: personal website, Alpine Winter Edition" width="100%"></a>
</p>

<p align="center">
  <a href="https://nizhat.wuaze.com/"><img alt="live site: nizhat.wuaze.com" src="https://img.shields.io/badge/live%20site-nizhat.wuaze.com-A5A4D5?style=for-the-badge&labelColor=10182E&logo=googlechrome&logoColor=F1E8E8"></a>
  <img alt="languages: ҚАЗ · РУС · ENG" src="https://img.shields.io/badge/languages-%D2%9A%D0%90%D0%97%20%C2%B7%20%D0%A0%D0%A3%D0%A1%20%C2%B7%20ENG-D6A6BC?style=for-the-badge&labelColor=10182E">
  <img alt="tests: 17/17 passing" src="https://img.shields.io/badge/tests-17/17%20passing-A5A4D5?style=for-the-badge&labelColor=10182E&logo=playwright&logoColor=F1E8E8">
  <img alt="release: v1.2" src="https://img.shields.io/badge/release-v1.2-5A648A?style=for-the-badge&labelColor=10182E">
</p>
<p align="center">
  <img alt="HTML: semantic" src="https://img.shields.io/badge/HTML-semantic-263654?style=for-the-badge&labelColor=10182E&logo=html5&logoColor=F1E8E8">
  <img alt="CSS: no framework" src="https://img.shields.io/badge/CSS-no%20framework-263654?style=for-the-badge&labelColor=10182E&logo=css&logoColor=F1E8E8">
  <img alt="JavaScript: vanilla" src="https://img.shields.io/badge/JavaScript-vanilla-263654?style=for-the-badge&labelColor=10182E&logo=javascript&logoColor=F1E8E8">
  <img alt="license: MIT" src="https://img.shields.io/badge/license-MIT-263654?style=for-the-badge&labelColor=10182E">
</p>

<h3 align="center">Trilingual personal website of a 3rd-year Information Systems student at KBTU<br>built for <b>Software Engineering · TSIS #01</b> through a documented vibe-coding workflow</h3>

<p align="center">
  <a href="https://nizhat.wuaze.com/"><b>Open the website</b></a> ·
  <a href="docs/README.md">Documentation</a> ·
  <a href="docs/06_ai_log.md">AI log</a> ·
  <a href="docs/05_testing.md">Testing</a>
</p>

---

## Screenshots

<table>
  <tr>
    <td width="66%"><img src="docs/evidence/screenshots/deployed-index-en-desktop.png" alt="Home page: Alpine sunset hero"></td>
    <td width="34%" rowspan="2"><img src="docs/evidence/screenshots/deployed-interests-en-mobile.png" alt="Interests on a phone: the ski scene"></td>
  </tr>
  <tr>
    <td><img src="docs/evidence/screenshots/deployed-projects-en-desktop.png" alt="Projects page"></td>
  </tr>
</table>

## At a glance

| | |
|---|---|
| **Live site** | https://nizhat.wuaze.com/ (InfinityFree, HTTPS) |
| **Pages** | Home (education, subjects, plans, contact) · Interests · Projects · 404 |
| **Languages** | Kazakh, Russian, English, switchable on every page |
| **Palette** | Alpine Sunset: `#10182E` `#263654` `#5A648A` `#A5A4D5` `#D6A6BC` `#F1E8E8` |
| **Stack** | HTML, CSS, JavaScript; no framework, no build step; tests on Node.js + Playwright + axe-core |
| **AI tool** | Claude (Anthropic), agentic mode; see [`docs/06_ai_log.md`](docs/06_ai_log.md) |

## Features
- 3 pages: Home (one long page with Education, Subjects, Plans and Contact sections), Interests, Projects (+ 404)
- Language switcher (ҚАЗ / РУС / ENG) on every page; choice kept in the URL (`?lang=kk`) and `localStorage`
- Responsive (360 px → desktop), keyboard accessible, WCAG AA contrast (checked with axe-core)
- **Winter / Normal season switch** (snowflake icon) on every page: Winter adds snowfall, aurora, garland lights and the candy-cane cursor, Normal keeps the same design without them; saved in `localStorage` (`season`)
- **Day / night switch** in the menu on every page (sun / moon icon): "winter night" by default, a daylight winter look on request; the choice is kept in `localStorage` (`theme`), with a short cross-fade (none for reduced motion)
- Home page "winter night": northern lights, twinkling stars, 3-layer parallax mountains, snow that reacts to scrolling, snowy ground with sparkles, letter-by-letter name, icy photo glow, frosted-glass buttons and cards with 3D tilt, Christmas-light menu glow, candy-cane cursor with a snowflake trail and a snow burst on click (mouse only)
- Scroll animations: reveal-on-scroll, parallax mountains, snowfall, **skis that ride down a winter slope as you scroll** (or with the descent lever / "Play the run" button), career line that fills while scrolling — all disabled for users who prefer reduced motion
- Interests (skiing: "My Winter Passion", ski facts, my experience; vibe coding) and Projects (KiNora walkthrough) are scroll-driven cinematic scenes; the **"Skip the animation"** button fast-forwards through the scene smoothly instead of jumping (stops if you scroll or touch the screen)
- Contact form with translated validation; it sends nothing to a server (opens the visitor's mail app)
- No frameworks, no build step, no cookies, no analytics, no external requests

## Run locally
```bash
# Windows: double-click start-local.bat   (or run one of these in the project folder)
python -m http.server 8080        # then open http://localhost:8080
npx http-server . -p 8080 -c-1    # alternative with Node.js
```
Opening `index.html` directly from disk also works, but use a local server to match the hosted behaviour.

## Test
```bash
npm install          # once: installs Playwright + axe-core (dev only, not deployed)
npx playwright install chromium   # once, if Playwright asks for a browser
npm test             # 17 automated checks → docs/evidence/test-results.md
BASE_URL=https://<your-subdomain> npm test   # same checks on the deployed site (PowerShell: $env:BASE_URL="..."; npm test)
```

## Project structure
```
index.html, interests.html, projects.html, 404.html   page structure (semantic HTML, no text)
css/style.css        all styles (tokens → layout → components → animations → responsive)
js/i18n.js           ALL visible text in kk / ru / en + contact links  ← edit content here
js/subjects.js       list of subjects (names + descriptions, no grades)
js/theme.js          day / night and Winter / Normal switches (loaded in <head> so the saved theme applies before the first paint)
js/effects.js        winter effects (stars, snow, cursor, tilt, bursts)
js/ski.js            Interests page: winter descent driven by scroll (camera, scenery layers, snow canvas) + captions
js/kinora.js         Projects page: KiNora walkthrough scene + counters
js/vibe.js           Interests page: animated vibe-coding section
js/subject-flow.js   Home page: 3D subjects carousel
video/               old ski video, no longer used by the site
js/main.js           language switching, navigation, rendering, form validation, animations
img/                 NY logo / favicon, photo, KiNora screenshots
docs/brand/          README banner and GitHub social preview
.htaccess            HTTPS redirect, 404 page, security headers (InfinityFree / Apache)
tests/run-tests.mjs  automated test suite (Playwright + axe-core)
docs/                requirements, privacy, design + UML, testing, AI log, review, deploy, reflection
```

## Deploy (InfinityFree)
Upload only the website files (`*.html`, `.htaccess`, `css/`, `js/`, `img/`), or use `release/htdocs-upload.zip` with Upload & Unzip to `htdocs/`.
Do **not** upload `docs/`, `tests/`, `node_modules/`. Full checklist: `docs/08_deploy.md`.

## Licence
Code: MIT. Personal texts, photo and screenshots: all rights reserved. See `LICENSE`.
