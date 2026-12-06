# 5. Testing, security and quality

Automated suite: `tests/run-tests.mjs` (Playwright + axe-core), run with `npm test`.
Latest local result: [`evidence/test-results.md`](evidence/test-results.md) · first run (with defects): [`evidence/test-results-run1.md`](evidence/test-results-run1.md)

## 5.1 Requirements traceability

| AC | Requirement(s) | Test(s) | Type | Result (local, 04 Dec 2026) | Result (deployed) |
|---|---|---|---|---|---|
| AC-01 | FR-01 | T-01, T-05, M-01 | auto + manual | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-02 | FR-12, NFR-02 | T-04, M-01 | auto + manual | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-03 | FR-02 | T-03 | auto | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-04 | FR-03 | T-03 | auto | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-05 | NFR-08 | T-02, T-12 | auto | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-06 | NFR-01, FR-12 | T-06, T-07, M-04 | auto + manual | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-07 | FR-05, NFR-04 | T-13 | auto | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-08 | FR-05 | T-13 | auto | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-09 | FR-09 | T-08 | auto | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-10 | FR-09, NFR-04 | T-09, M-05 | auto + manual | PASS (mail app chooser opened on Android, M-05) | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-11 | FR-10 | T-01, M-01 | auto + manual | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-12 | FR-06, NFR-03 | T-16 | auto | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-13 | NFR-03 | T-10, T-11, M-02 | auto + manual | PASS (auto) | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| AC-14 | FR-11 | T-15 | auto | PASS (local server) | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| n/a | NFR-04 privacy | T-13, T-14 | auto | PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| n/a | NFR-05 security | S-01 … S-05 | manual | see 5.4 | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| n/a | NFR-06 performance | M-03 | manual | PASS with notes (Lighthouse 05.12.2026, deployed URL: performance 63–100, accessibility / best practices / SEO 100) | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |
| n/a | NFR-09 compatibility | T-17, M-04 | auto + manual | Chromium PASS | PASS (deployed, 06.12.2026: 17/17 + manual M-01…M-05) |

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
| T-10 | Accessibility | axe-core: no serious/critical violations, and text contrast measured on painted pixels (WCAG AA): 4 pages, day and night, Winter and Normal, desktop in 3 languages + phone in Russian (pixel contrast in Russian) | PASS (after D-02, D-03, D-08) |
| T-11 | Accessibility | one h1, alt text, labels, skip link, `lang`, UTF-8 | PASS |
| T-12 | Encoding | Kazakh letters ә ғ қ ң ө ұ ү і render, no mojibake | PASS |
| T-13 | Content / privacy | 26 subjects, filter narrows list, no GPA/grade-like numbers | PASS |
| T-14 | Privacy / release check | no phone or ID patterns, no `[placeholders]` | PASS (after D-04) |
| T-15 | Error handling | unknown URL → translated 404; invalid `?lang=xx` falls back | PASS |
| T-16 | Animations | skier moves on scroll; reduced motion shows all content statically | PASS |
| T-17 | Browser compatibility | Chromium automated; Firefox/WebKit if installed | PASS (Chromium) |
| M-01 | Manual user test | another person completes 5 tasks (see 5.3) | PASS (05.12.2026, iPhone 16 Pro / Safari, 5/5 tasks) |
| M-02 | Keyboard only | Tab through every page, visible focus, Escape | PASS (author, Lenovo laptop, Edge: "everything worked" with Tab) |
| M-03 | Lighthouse (Chrome DevTools) | Performance / Accessibility / Best practices / SEO scores on the deployed URL | done 05.12.2026 → `evidence/lighthouse/` (home 63 perf. because of the animated hero on free hosting; all pages 100 accessibility, best practices, SEO) |
| M-04 | Real devices | author's phone (Safari/Chrome) + laptop (Edge/Chrome/Firefox) | PASS: iPhone 16 Pro / Safari (tester), Lenovo laptop / Edge (author); Firefox/WebKit engines covered by T-17 |
| M-05 | Contact form end-to-end | form opens mail app with prepared message to n_yussupzhanov@kbtu.kz | PASS (06.12.2026, author's Android phone, Chrome, deployed site: after "Prepare email" the system mail-app chooser opened (Gmail, Outlook and others) → `evidence/screenshots/M-05-contact-form-mail-chooser-android.png`, own email blurred). On the author's Windows laptop (Edge) nothing opened: no default mail app is set there, a known limitation of `mailto:` |
| D-check | Deployed site | `BASE_URL=https://nizhat.wuaze.com npm test` → `evidence/test-results-deployed.md` | PASS 17/17 (06.12.2026) |

## 5.3 Manual user test (with at least one other person)

Tester: Radmir Asimzhanov (friend of the author) · Date: 05.12.2026, evening · Device: iPhone 16 Pro, Safari (iOS version not recorded) · Site: https://nizhat.wuaze.com/

| Task | Success? | Time | Comments / problems |
|---|---|---|---|
| 1. Switch the site to Kazakh and open "Plans" | Yes | n/a | Opened the Kazakh version, everything was fine |
| 2. Find which semester "Databases" was studied in | Yes | n/a | Found it under "Systems & data": Fall 2025, Year 2 (correct) |
| 3. Find the author's hobby and scroll the skier to the bottom | Yes | n/a | Found the hobby and scrolled the ski scene to the end |
| 4. Find the KiNora project screenshots | Yes | n/a | "Very cool animation", liked it |
| 5. Send a test message through the contact form (do not actually send) | Yes (form filled) | n/a | Filled in the form; whether the mail app opened was not recorded |
| Overall: what was confusing? what did you like? | n/a | n/a | No complaints ("everything worked"); liked the KiNora animation. Time per task was not measured. |

## 5.4 Security and dependability review

| ID | Check | Status / evidence |
|---|---|---|
| S-01 | HTTPS | `.htaccess` redirects HTTP→HTTPS; free SSL must be issued in InfinityFree panel; verify padlock + `http://` redirect after deploy |
| S-02 | Input validation | Form fields validated (length, email pattern), `maxlength` attributes; values only placed in an encoded `mailto:` URL; all text inserted with `textContent` (no `innerHTML` with data); tests T-08, T-09 |
| S-03 | Secrets | No API keys, passwords or tokens in code or docs; hosting password stored only in a password manager; `.gitignore` |
| S-04 | Authentication | Not implemented (out of scope), no cosmetic login page |
| S-05 | Headers | CSP `default-src 'self'`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` (`.htaccess`); verify with browser DevTools → Network → Response headers after deploy |
| S-06 | Graceful failure | Missing translation → Russian fallback + console warning; no JS → `<noscript>` message; unknown page → 404; blocked localStorage → language still kept via URL |
| S-07 | Backup | Source in Git (local + GitHub remote); release archive `release/tsis1-v1.0.zip` + git tag `v1.0` |
| S-08 | Dev files not public | `.htaccess` denies `docs/`, `tests/`, `package.json`, `*.md`; upload only site files |

## 5.5 Defect log

| ID | Found by | Description | Fix | Verified by |
|---|---|---|---|---|
| D-01 | AI screenshot review (mobile 390 px) | Skier left the visible area on portrait screens (SVG cropped by `slice`); evidence: `evidence/screenshots/D-01-skier-offscreen-mobile-before.png` | SVG `viewBox` pans horizontally to follow the skier; skier scaled ×1.7; text card moved | `D-01-skier-mobile-after.png`, T-16 |
| D-02 | T-10 (axe-core), run 1 | "In progress" badge and last career dot: white on orange #ff6a3d, contrast 2.84:1 (< 4.5:1) | New token `--accent-strong: #c2410c` for backgrounds behind text | T-10 PASS |
| D-03 | T-10 (axe-core), run 1 | Logo link `aria-label` ("Go to home page") did not contain its visible text (name): WCAG 2.5.3 Label in Name | Removed the `aria-label`; the visible name is the accessible name | T-10 PASS |
| D-04 | T-14, run 1 | Placeholders on Interests and empty contact links shown as "[To be filled in]" | Empty contacts are hidden; extracurricular text written from confirmed facts | T-14 PASS |
| D-05 | Author/AI review | Russian text used slash forms "училась(ся)", "согласен(на)" | Rewritten in gender-neutral Russian | Manual review |
| D-06 | T-10 flaky run | Contrast measured during a 0.2 s colour transition on the active menu item | Test waits 500 ms before measuring (real users see the final colours) | T-10 stable on 3 runs |
| D-07 | Responsive check at 320 px and phone landscape 844×390 | Landscape: text card covered the skier; 320 px: card covered most of the scene; skier cut at the right edge at the end of the path | Small/short screens show a compact card (title + hint), full text moves below the scene; camera pans vertically on wide screens; path end moved inside the frame | Screenshots, T-06 extended to 5 sizes |
| D-08 | Author, after release v1.2 | Day theme: unreadable text (menu over dark scenes, KiNora technology chips, project cards). The redesign rules overrode the day colours, and T-10 checked only the night theme | Redesign colours limited to the night theme, day colours added (style.css, section 18); weak spots found in the night theme fixed too | T-10 extended to both themes and seasons: fails on the old CSS, PASS on the new one |
