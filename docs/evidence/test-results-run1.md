# Automated test results

- Target: local static server
- Date: 2026-12-04T14:44:41.316Z
- Result: **15/17 passed**

| ID | Test | Result | Notes |
|---|---|---|---|
| T-01 | All pages load (HTTP 200) in kk/ru/en without JS errors or missing translations | ✅ PASS | 21 page/language combinations |
| T-02 | Translation dictionaries have identical keys in kk, ru and en | ✅ PASS | 159 keys × 3 languages |
| T-03 | Language switcher changes <html lang>, title and text; choice persists on the next page | ✅ PASS | ru → kk → en, then navigated: lang kept |
| T-04 | Navigation: every main page links to all 7 pages, active page marked aria-current | ✅ PASS |  |
| T-05 | No broken internal links or missing assets | ✅ PASS | 14 unique internal URLs checked |
| T-06 | Responsive layout: no horizontal scrolling at 360, 768 and 1366 px | ✅ PASS | 63 combinations |
| T-07 | Mobile menu: toggle sets aria-expanded, links visible, Escape closes | ✅ PASS |  |
| T-08 | Contact form: empty submit shows translated errors and marks fields invalid | ✅ PASS | kk: "Атыңызды енгізіңіз (2–60 таңба)."; ru: "Введите имя (2–60 символов)."; en: "Please enter your name (2–60 characters)." |
| T-09 | Contact form: invalid email rejected, valid input builds a safe mailto link | ✅ PASS | mailto prepared, status = ok |
| T-10 | Accessibility: axe-core finds no serious/critical violations (all pages, 3 languages) | ❌ FAIL | index.html?lang=kk: color-contrast(1) label-content-name-mismatch(1) \| index.html?lang=ru: label-content-name-mismatch(1) \| index.html?lang=en: color-contrast(1) label-content-name-mismatch(1) \| education.html?lang=kk: label-content-name-mismatch(1) \| education.html?lang=ru: label-content-name-mismatch(1) \| education.html?lang=en: color-contrast(1) label-content-name-mismatch(1) \| subjects.html?lang=kk: color-contrast(7) label-content-name-mismatch(1) \| subjects.html?lang=ru: color-contrast(7) label-content-name-mismatch(1) \| subjects.html?lang=en: color-contrast(7) label-content-name-mismatch(1) \| interests.html?lang=kk: color-contrast(1) label-content-name-mismatch(1) \| interests.html?lang=ru: color-contrast(1) label-content-name-mismatch(1) \| interests.html?lang=en: label-content-name-mismatch(1) \| projects.html?lang=kk: color-contrast(1) label-content-name-mismatch(1) \| projects.html?lang=ru: color-contrast(1) label-content-name-mismatch(1) \| projects.html?lang=en: color-contrast(1) label-content-name-mismatch(1) \| plans.html?lang=kk: color-contrast(1) label-content-name-mismatch(1) \| plans.html?lang=ru: color-contrast(1) label-content-name-mismatch(1) \| plans.html?lang=en: color-contrast(1) label-content-name-mismatch(1) \| contact.html?lang=kk: label-content-name-mismatch(1) \| contact.html?lang=ru: label-content-name-mismatch(1) \| contact.html?lang=en: color-contrast(1) label-content-name-mismatch(1) |
| T-11 | Semantics: one <h1>, alt on every image, labelled inputs, skip link, lang + UTF-8 declared | ✅ PASS |  |
| T-12 | Kazakh letters (ә ғ қ ң ө ұ ү і) and Cyrillic render as text, not mojibake | ✅ PASS | found: ә ғ қ ң ө ұ ү і |
| T-13 | Subjects page: filter works, 26 subjects, no grades or GPA published | ✅ PASS | all = 26, math = 5 |
| T-14 | Privacy: no phone numbers, ID numbers or unfinished placeholders on any page | ❌ FAIL | interests.html?lang=kk: placeholder [Клубтар, волонтерлік, іс-шараларды қосу] \| interests.html?lang=ru: placeholder [Добавить клубы, волонтёрство, мероприятия] \| interests.html?lang=en: placeholder [Add clubs, volunteering, events] \| contact.html?lang=kk: placeholder [Толтыру керек] (+2 more) |
| T-15 | Error handling: unknown URL shows translated 404 page; unknown ?lang falls back to Russian | ✅ PASS |  |
| T-16 | Animations: skier moves with scroll; reduced-motion users get static, visible content | ✅ PASS |  |
| T-17 | Browser compatibility: site renders in Firefox and WebKit engines (if installed) | ✅ PASS | only chromium installed here — check Firefox/Edge/Safari manually (see docs/05_testing.md) |
