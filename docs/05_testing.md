# 5. Testing, security and quality

Automated suite: `tests/run-tests.mjs` (Playwright + axe-core), run with `npm test`.
Latest local result: [`evidence/test-results.md`](evidence/test-results.md) · first run (with defects): [`evidence/test-results-run1.md`](evidence/test-results-run1.md)

## 5.1 Requirements traceability

| AC | Requirement(s) | Test(s) | Type | Result (local, 04 Dec 2026) | Result (deployed) |
|---|---|---|---|---|---|
| AC-01 | FR-01 | T-01, T-05, M-01 | auto + manual | PASS | ☐ |
| AC-02 | FR-12, NFR-02 | T-04, M-01 | auto + manual | PASS | ☐ |
| AC-03 | FR-02 | T-03 | auto | PASS | ☐ |
| AC-04 | FR-03 | T-03 | auto | PASS | ☐ |
| AC-05 | NFR-08 | T-02, T-12 | auto | PASS | ☐ |
| AC-06 | NFR-01, FR-12 | T-06, T-07, M-04 | auto + manual | PASS | ☐ |
| AC-07 | FR-05, NFR-04 | T-13 | auto | PASS | ☐ |
| AC-08 | FR-05 | T-13 | auto | PASS | ☐ |
| AC-09 | FR-09 | T-08 | auto | PASS | ☐ |
| AC-10 | FR-09, NFR-04 | T-09, M-05 | auto + manual | PASS (status shown; mail app: manual) | ☐ |
| AC-11 | FR-10 | T-01, M-01 | auto + manual | PASS | ☐ |
| AC-12 | FR-06, NFR-03 | T-16 | auto | PASS | ☐ |
| AC-13 | NFR-03 | T-10, T-11, M-02 | auto + manual | PASS (auto) | ☐ |
| AC-14 | FR-11 | T-15 | auto | PASS (local server) | ☐ |
| — | NFR-04 privacy | T-13, T-14 | auto | PASS | ☐ |
| — | NFR-05 security | S-01 … S-05 | manual | see 5.4 | ☐ |
| — | NFR-06 performance | M-03 | manual | ☐ | ☐ |
| — | NFR-09 compatibility | T-17, M-04 | auto + manual | Chromium PASS | ☐ |

## 5.2 Executed tests

| ID | Area | What is checked | Result |
|---|---|---|---|
| T-01 | Navigation / error handling | 3 pages × 3 languages return 200, no JS errors, no missing translation warnings | PASS |
| T-02 | Three languages | kk/ru/en dictionaries have identical, non-empty keys; all 26 subjects translated | PASS (162 keys × 3) |
| T-03 | Language switching | ru → kk → en changes text, title, `<html lang>`; language kept after navigation and in URL | PASS |
| T-04 | Navigation | every page has the full menu, the switcher, and `aria-current` on the right item | PASS |
| T-05 | Links | every internal link, image, script, stylesheet returns 200 | PASS |
| T-06 | Responsive | no horizontal scroll at 320 / 360 / 768 / 1366 px and 844×390 landscape (45 combinations) | PASS |
| T-07 | Mobile menu | toggle, `aria-expanded`, links visible, Escape closes | PASS |
| T-08 | Form validation | empty submit → translated errors in each language, `aria-invalid`, focus to first error | PASS |
| T-09 | Form | invalid email rejected; valid input → mailto prepared, success message | PASS |
| T-10 | Accessibility | axe-core: no serious/critical violations on 9 page/language combinations | PASS (after D-02, D-03) |
| T-11 | Accessibility | one h1, alt text, labels, skip link, `lang`, UTF-8 | PASS |
| T-12 | Encoding | Kazakh letters ә ғ қ ң ө ұ ү і render, no mojibake | PASS |
| T-13 | Content / privacy | 26 subjects, filter narrows list, no GPA/grade-like numbers | PASS |
| T-14 | Privacy / release check | no phone or ID patterns, no `[placeholders]` | PASS (after D-04) |
| T-15 | Error handling | unknown URL → translated 404; invalid `?lang=xx` falls back | PASS |
| T-16 | Animations | skier moves on scroll; reduced motion shows all content statically | PASS |
| T-17 | Browser compatibility | Chromium automated; Firefox/WebKit if installed | PASS (Chromium) |
| M-01 | Manual user test | another person completes 5 tasks (see 5.3) | ☐ to do |
| M-02 | Keyboard only | Tab through every page, visible focus, Escape | ☐ to do |
| M-03 | Lighthouse (Chrome DevTools) | Performance / Accessibility / Best practices / SEO scores on the deployed URL | ☐ to do |
| M-04 | Real devices | author's phone (Safari/Chrome) + laptop (Edge/Chrome/Firefox) | ☐ to do |
| M-05 | Contact form end-to-end | form opens mail app with prepared message to n_yussupzhanov@kbtu.kz | ☐ to do |
| D-check | Deployed site | `BASE_URL=https://… npm test` → `evidence/test-results-deployed.md` | ☐ after deploy |

## 5.3 Manual user test (with at least one other person)

Tester: ______ (relation: classmate / friend / family) · Date: ______ · Device: ______

| Task | Success? | Time | Comments / problems |
|---|---|---|---|
| 1. Switch the site to Kazakh and open "Plans" | | | |
| 2. Find which semester "Databases" was studied in | | | |
| 3. Find the author's hobby and scroll the skier to the bottom | | | |
| 4. Find the KiNora project screenshots | | | |
| 5. Send a test message through the contact form (do not actually send) | | | |
| Overall: what was confusing? what did you like? | | | |

## 5.4 Security and dependability review

| ID | Check | Status / evidence |
|---|---|---|
| S-01 | HTTPS | `.htaccess` redirects HTTP→HTTPS; free SSL must be issued in InfinityFree panel; verify padlock + `http://` redirect after deploy |
| S-02 | Input validation | Form fields validated (length, email pattern), `maxlength` attributes; values only placed in an encoded `mailto:` URL; all text inserted with `textContent` (no `innerHTML` with data) — T-08, T-09 |
| S-03 | Secrets | No API keys, passwords or tokens in code or docs; hosting password stored only in a password manager; `.gitignore` |
| S-04 | Authentication | Not implemented (out of scope) — no cosmetic login page |
| S-05 | Headers | CSP `default-src 'self'`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` (`.htaccess`); verify with browser DevTools → Network → Response headers after deploy |
| S-06 | Graceful failure | Missing translation → Russian fallback + console warning; no JS → `<noscript>` message; unknown page → 404; blocked localStorage → language still kept via URL |
| S-07 | Backup | Source in Git (local + GitHub remote); release archive `release/tsis1-v1.0.zip` + git tag `v1.0` |
| S-08 | Dev files not public | `.htaccess` denies `docs/`, `tests/`, `package.json`, `*.md`; upload only site files |

## 5.5 Defect log

| ID | Found by | Description | Fix | Verified by |
|---|---|---|---|---|
| D-01 | AI screenshot review (mobile 390 px) | Skier left the visible area on portrait screens (SVG cropped by `slice`) — `evidence/screenshots/D-01-skier-offscreen-mobile-before.png` | SVG `viewBox` pans horizontally to follow the skier; skier scaled ×1.7; text card moved | `D-01-skier-mobile-after.png`, T-16 |
| D-02 | T-10 (axe-core), run 1 | "In progress" badge and last career dot: white on orange #ff6a3d, contrast 2.84:1 (< 4.5:1) | New token `--accent-strong: #c2410c` for backgrounds behind text | T-10 PASS |
| D-03 | T-10 (axe-core), run 1 | Logo link `aria-label` ("Go to home page") did not contain its visible text (name) — WCAG 2.5.3 Label in Name | Removed the `aria-label`; the visible name is the accessible name | T-10 PASS |
| D-04 | T-14, run 1 | Placeholders on Interests and empty contact links shown as "[To be filled in]" | Empty contacts are hidden; extracurricular text written from confirmed facts | T-14 PASS |
| D-05 | Author/AI review | Russian text used slash forms "училась(ся)", "согласен(на)" | Rewritten in gender-neutral Russian | Manual review |
| D-06 | T-10 flaky run | Contrast measured during a 0.2 s colour transition on the active menu item | Test waits 500 ms before measuring (real users see the final colours) | T-10 stable on 3 runs |
| D-07 | Responsive check at 320 px and phone landscape 844×390 | Landscape: text card covered the skier; 320 px: card covered most of the scene; skier cut at the right edge at the end of the path | Small/short screens show a compact card (title + hint), full text moves below the scene; camera pans vertically on wide screens; path end moved inside the frame | Screenshots, T-06 extended to 5 sizes |
