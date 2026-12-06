# 7. Agentic code review

**Reviewer:** Claude (same tool as implementation, run as a separate review step).
**Review prompt (context engineering):**
> Review the repository against `docs/01_requirements.md` (FR-01…FR-12, NFR-01…NFR-09), security, accessibility (WCAG 2.1 AA) and maintainability. Files: `*.html`, `css/style.css`, `js/i18n.js`, `js/subjects.js`, `js/main.js`, `.htaccess`, `tests/run-tests.mjs`. Constraints: static hosting on InfinityFree (Apache, no `mail()`), no frameworks, no tracking, no personal data beyond `docs/02`. For every finding give: file/line, severity, evidence, suggested fix.

Every important finding was verified by the author (re-running `npm test`, reading the code, or checking in the browser).

## Accepted suggestions

| # | Finding (severity) | Evidence | Change made | Verification |
|---|---|---|---|---|
| A-1 | No security headers; HTTP not forced to HTTPS (High, NFR-05) | `.htaccess` missing in v0.1 | Added `.htaccess`: HTTPS redirect, CSP, nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy, 404 page, deny dev files | After deploy: DevTools → Network → headers; `http://` URL redirects |
| A-2 | Orange badge text contrast 2.84:1 (Medium, NFR-03) | axe-core `color-contrast` on Subjects/Plans | `--accent-strong: #c2410c` for text backgrounds | T-10 PASS |
| A-3 | Logo link name ≠ visible text (Low, WCAG 2.5.3) | axe-core `label-content-name-mismatch` on all pages | Removed `aria-label`, unused i18n key deleted | T-10 PASS |
| A-4 | Snow animation keeps a `requestAnimationFrame` loop running while the hero is off-screen (Low, NFR-06) | `initSnow()` only skipped drawing when invisible | Loop stops when the canvas leaves the viewport and restarts on return | DevTools Performance: no frames scheduled while reading lower sections |
| A-5 | Empty contact links rendered as "[To be filled in]" (Medium, privacy/false content) | T-14 failure | Empty values in `CONTACTS` are now hidden | T-14 PASS |

## Corrected suggestion

| # | Agent's suggestion | Why it was not taken as-is | What was done instead |
|---|---|---|---|
| C-1 | "Replace the `mailto:` form with a PHP `mail()` handler or a third-party form service (Formspree) so messages are delivered reliably." | InfinityFree free hosting disables `mail()`; a third-party service would receive visitors' data (privacy, NFR-04) and adds an external dependency. But the underlying problem the agent pointed at was real: a long message makes a `mailto:` URL that some mail apps truncate (~2000 chars), and Cyrillic text grows ×6 when URL-encoded. | Kept `mailto:`; limited the message to **300 characters** (`MAX_MESSAGE`, `maxlength`, translated error text). Worst case (300 Cyrillic chars) = 1985-character URL, measured with Node. |

## Rejected suggestions

| # | Agent's suggestion | Reason for rejection | Evidence |
|---|---|---|---|
| R-1 | "Header and footer are duplicated in 8 HTML files — inject them with JavaScript (`fetch('partials/header.html')`) to follow DRY." | `fetch()` does not work when the page is opened from disk (`file://`), adds a request and a flash of missing navigation, and makes navigation depend on JS twice. Duplication is controlled by test T-04 (every page has the full menu + switcher) and an AGENTS.md rule. Trade-off documented as DD-02. | T-04 PASS on all 7 pages |
| R-2 | "Use `innerHTML` for translations so texts can contain `<strong>` and links." | Would allow HTML injection if a translation ever contains markup from an untrusted source; no current text needs formatting. Rule "textContent only" added to AGENTS.md. | `grep -n innerHTML js/main.js` → only used to clear containers (`= ""`) |

## Other notes from the review (not changed)
- `<html lang="ru">` is the server default and switched by JS. This is acceptable because the language is always applied before first interaction (T-03, T-11).
- Search engines will mostly index the Russian version (DD-01 trade-off). This is acceptable for this project.
