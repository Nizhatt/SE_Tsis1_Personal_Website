# Nizhat Yussupzhanov — personal website (TSIS #01)

Trilingual (Kazakh / Russian / English) static personal website of a 3rd-year
Information Systems student at KBTU, built for **Software Engineering — TSIS #01**
through a documented AI-assisted ("vibe-coding") workflow.

- **Public URL:** _to be added after deployment (InfinityFree, HTTPS)_ — see `docs/08_deploy.md`
- **AI tool:** Claude (Anthropic), used in the Claude app — see `docs/06_ai_log.md`

## Features
- 3 pages: Home (one long page with Education, Subjects, Plans and Contact sections), Interests, Projects (+ 404)
- Language switcher (ҚАЗ / РУС / ENG) on every page; choice kept in the URL (`?lang=kk`) and `localStorage`
- Responsive (360 px → desktop), keyboard accessible, WCAG AA contrast (checked with axe-core)
- **Day / night switch** in the menu on every page (sun / moon icon): "winter night" by default, a daylight winter look on request; the choice is kept in `localStorage` (`theme`), with a short cross-fade (none for reduced motion)
- Home page "winter night": northern lights, twinkling stars, 3-layer parallax mountains, snow that reacts to scrolling, snowy ground with sparkles, letter-by-letter name, icy photo glow, frosted-glass buttons and cards with 3D tilt, Christmas-light menu glow, candy-cane cursor with a snowflake trail and a snow burst on click (mouse only)
- Scroll animations: reveal-on-scroll, parallax mountains, snowfall, **a skier who rides down the slope as you scroll**, career line that fills while scrolling — all disabled for users who prefer reduced motion
- Interests (ski history) and Projects (KiNora walkthrough) are scroll-driven cinematic scenes; the **"Skip the animation"** button fast-forwards through the scene smoothly instead of jumping (stops if you scroll or touch the screen)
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
js/theme.js          day / night switch (loaded in <head> so the saved theme applies before the first paint)
js/effects.js        winter effects (stars, snow, cursor, tilt, bursts)
js/ski.js            Interests page: winter descent driven by scroll (camera, scenery layers, snow canvas) + captions
js/kinora.js         Projects page: KiNora walkthrough scene + counters
js/vibe.js           Interests page: animated vibe-coding section
js/subject-flow.js   Home page: 3D subjects carousel
video/               old ski video, no longer used by the page: (WebM VP9 + MP4 H.264, 960 px and 640 px, no audio)
js/main.js           language switching, navigation, rendering, form validation, animations
img/                 favicon, photo, KiNora screenshots
.htaccess            HTTPS redirect, 404 page, security headers (InfinityFree / Apache)
tests/run-tests.mjs  automated test suite (Playwright + axe-core)
docs/                requirements, privacy, design + UML, testing, AI log, review, deploy, reflection
```

## Deploy (InfinityFree)
Upload only the website files (`*.html`, `.htaccess`, `css/`, `js/`, `img/`, `video/`) to `htdocs/`.
Do **not** upload `docs/`, `tests/`, `node_modules/`. Full checklist: `docs/08_deploy.md`.

## Licence
Code: MIT. Personal texts, photo and screenshots: all rights reserved. See `LICENSE`.
