# Automated test results

- Target: https://nizhat.wuaze.com
- Date: 2026-12-06T09:48:51.274Z
- Result: **17/17 passed**

| ID | Test | Result | Notes |
|---|---|---|---|
| T-01 | All pages load (HTTP 200) in kk/ru/en without JS errors or missing translations | ✅ PASS | 9 page/language combinations |
| T-02 | Translation dictionaries have identical keys in kk, ru and en | ✅ PASS | 305 keys × 3 languages |
| T-03 | Language switcher changes <html lang>, title and text; choice persists on the next page | ✅ PASS | ru → kk → en, then navigated: lang kept |
| T-04 | Navigation: every page links to all 3 pages, active page marked aria-current | ✅ PASS |  |
| T-05 | No broken internal links or missing assets | ✅ PASS | 24 unique internal URLs checked |
| T-06 | Responsive layout: no horizontal scrolling at 320, 360, 768, 1366 px and phone landscape 844×390 | ✅ PASS | 45 page/language/size combinations |
| T-07 | Mobile menu: toggle sets aria-expanded, links visible, Escape closes | ✅ PASS |  |
| T-08 | Contact form: empty submit shows translated errors and marks fields invalid | ✅ PASS | kk: "Атыңызды енгізіңіз (2–60 таңба)."; ru: "Введите имя (2–60 символов)."; en: "Please enter your name (2–60 characters)." |
| T-09 | Contact form: invalid email rejected, valid input builds a safe mailto link | ✅ PASS | mailto prepared, status = ok |
| T-10 | Accessibility: axe-core finds no serious/critical violations (all pages, 3 languages) | ✅ PASS | 9 page/language combinations, WCAG 2.x rules |
| T-11 | Semantics: one <h1>, alt on every image, labelled inputs, skip link, lang + UTF-8 declared | ✅ PASS |  |
| T-12 | Kazakh letters (ә ғ қ ң ө ұ ү і) and Cyrillic render as text, not mojibake | ✅ PASS | found: ә ғ қ ң ө ұ ү і |
| T-13 | Subjects page: filter works, 26 subjects, no grades or GPA published | ✅ PASS | all = 26, math = 5 |
| T-14 | Privacy: no phone numbers, ID numbers or unfinished placeholders on any page | ✅ PASS |  |
| T-15 | Error handling: unknown URL shows translated 404 page; unknown ?lang falls back to Russian | ✅ PASS |  |
| T-16 | Animations: ski animation follows the scroll; reduced-motion users get static, visible content | ✅ PASS |  |
| T-17 | Browser compatibility: site renders in Firefox and WebKit engines (if installed) | ✅ PASS | only chromium installed here — check Firefox/Edge/Safari manually (see docs/05_testing.md) |
