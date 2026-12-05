# AGENTS.md — instructions for AI coding agents working on this repository

## Scope
Static personal website (kk/ru/en) for KBTU Software Engineering TSIS #01.
Pages: index, education, subjects, interests, projects, plans, contact, 404.
Out of scope: login/authentication, databases, server-side code, analytics, paid services.

## Commands
- Run locally: `python -m http.server 8080` (or `start-local.bat` on Windows)
- Test: `npm install` once, then `npm test` — must print `17/17 passed` before any commit to `main`
- Test the deployed site: `BASE_URL=https://<subdomain> npm test`

## Conventions
- **Content lives only in `js/i18n.js` and `js/subjects.js`.** HTML holds structure and `data-i18n` keys, never visible text.
- Every key must exist in **kk, ru and en** (test T-02). Write Russian in gender-neutral form unless the author confirms otherwise.
- Insert text with `textContent` only — never `innerHTML` with content (XSS).
- Header/footer markup is repeated in each page on purpose (works without a build step); when you change it, change **all 8 pages**.
- CSS: one file, use the custom properties in `:root`; mobile breakpoints at 1020 / 820 / 520 px.
- Any new animation must respect `prefers-reduced-motion`.
- Day/night theme: `js/theme.js` sets `html[data-theme="day"|"night"]` (default night). Any new dark-styled component needs a `[data-theme="day"]` override at the end of `css/style.css`; the video scenes and the code editor stay dark on purpose.
- Scene skip buttons use `window.siteFastForward(target, {busy})` from `js/main.js` (eased scroll through the scene); do not replace it with an instant jump.
- Script and style tags carry a cache tag (`?v=…`); bump it on all pages after changing CSS/JS so browsers fetch the new files.
- No new dependencies or external CDNs without updating `docs/03_design.md` (reuse + licence table).
- Commits: small, imperative messages (`feat: …`, `fix: …`, `docs: …`, `test: …`).

## Privacy rules (never break)
- Never publish grades, GPA, phone number, home address, ID numbers, documents or other people's data.
- Placeholders in square brackets (`[ … ]`) must not be released — test T-14 fails while any remain.
- Do not add a link to KiNora's live site (author's decision); screenshots only, films/series tabs only.

## Acceptance criteria (summary)
See `docs/01_requirements.md` (AC-01 … AC-14) and the traceability table in `docs/05_testing.md`.
Definition of done: HTTPS site opens, no broken links/assets, all three languages complete on desktop and mobile,
`npm test` green locally and against the deployed URL, docs updated.
