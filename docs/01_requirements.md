# 1. Requirements baseline and Agile plan

Project: trilingual personal website · Author: Nizhat Yussupzhanov (KBTU, SITE, Information Systems, 3rd year)
Course: Software Engineering — TSIS #01 · Deadline: 06 Dec 2026 23:59

## 1.1 Context

| Item | Decision |
|---|---|
| **Target audience** | (1) Course teacher and teaching assistants who grade TSIS #01; (2) HR / team leads of Kazakhstani IT companies looking for interns; (3) classmates and friends. |
| **User goals** | Quickly understand who the author is, what they study and have studied, what they can do, what they plan, and how to contact them — in the visitor's language (kk/ru/en), on a phone or a laptop. |
| **Scope (in)** | 3 public pages + 404: Home (one long scrolling page with sections Education, Subjects, Future plans, Contact + privacy statement), Interests (hobby: alpine skiing with a short history of the sport), Projects & skills. Language switcher, responsive layout, scroll animations, contact form (mail-app based). |
| **Exclusions (out)** | Login/authentication and private areas, blog/CMS, database, server-side code, analytics, comments, CV download, paid domain or hosting. |
| **Constraints** | Free InfinityFree hosting + free subdomain + HTTPS; static files only (no build step required); no paid AI subscriptions; deadline 06 Dec 2026; work individually; truthful content only; no grades, phone, address, IDs or documents. |
| **Assumptions** | Visitors use a modern browser with JavaScript enabled; the author reviews all translations. |

### Risks

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | Oversharing personal data (grades, address, car plate in photo) | Medium | High | Content inventory with public/private/omitted classes (doc 02); photo cropped; test T-14 |
| R-02 | Wrong or machine-like Kazakh translation | Medium | Medium | Author reviews all kk text; key-completeness test T-02 |
| R-03 | AI invents facts (projects, achievements) | High | High | Placeholders instead of guesses; author answers questions; release check T-14 |
| R-04 | InfinityFree limits (no mail(), bot-protection cookie, slow SSL issue) | Medium | Medium | No PHP; mailto form; SSL requested early (doc 08) |
| R-05 | Heavy animations hurt performance / motion-sensitive users | Medium | Medium | rAF-throttled scroll, canvas paused off-screen, `prefers-reduced-motion` (T-16) |
| R-06 | Copyright of third-party images and video | Medium | Medium | Own photo/screenshots/SVG; KiNora shown without link; the Interests video is the author's edit of YouTube clips, sources listed in doc 02 (C-23) |
| R-07 | Deadline overrun | Medium | High | Two short iterations, automated tests, deploy checklist |

## 1.2 Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The home page shall show a short introduction (name, university, programme, year, photo) and links to all sections. | Must |
| FR-02 | Every page shall provide a language switcher for Kazakh, Russian and English that changes all visible text, the page title, meta description and `<html lang>` without leaving the current page. | Must |
| FR-03 | The selected language shall be kept when the visitor moves to another page and when the page is reloaded or shared (URL `?lang=` + localStorage). | Must |
| FR-04 | The Education section of the home page shall describe KBTU, the School of IT and Engineering, the Information Systems programme, and the previous school (name, city) with school achievements. | Must |
| FR-05 | The Subjects section of the home page shall list completed and current subjects in semester order (each card names its semester), each with an accurate one-sentence description, shown as a 3D carousel that the mouse wheel moves only while the pointer is over it, so the page can always be scrolled past it (keyboard, buttons and swipe also work; a plain grid with reduced motion), and shall allow filtering by area. Grades shall not be shown. | Must |
| FR-06 | The Interests page shall present the hobby (alpine skiing) as a scroll-driven ski animation (a drawn pair of skis rides down a night slope as the visitor scrolls: it turns, spins, moves side to side and glows; scrolling back reverses it); captions about the history of skiing and the author's own start in skiing shall appear one after another during the descent. (Achievements and extracurricular blocks were removed by the author's decision on 04 Dec 2026, see §1.6.) | Must |
| FR-07 | The Projects page shall present at least one project with evidence (screenshots) and a list of skills from courses. | Must |
| FR-08 | The Plans section of the home page shall show the career plan (internship → junior → middle → senior → team lead) as a step sequence. | Must |
| FR-09 | The Contact section of the home page shall show public contact links and a contact form that validates name, email and message and shows translated error messages. | Must |
| FR-10 | The Contact section shall contain a short privacy statement. | Must |
| FR-11 | Unknown URLs shall show a translated 404 page with a link home. | Should |
| FR-12 | The main navigation shall mark the current page and collapse into a menu button on small screens. | Must |

## 1.3 Non-functional requirements

| ID | Category | Requirement (measurable) |
|---|---|---|
| NFR-01 | Responsiveness | No horizontal scrolling at 320, 360, 768 and 1366 px widths and in phone landscape (844×390) on any page/language; the skier animation stays visible on every size (T-06, D-07). |
| NFR-02 | Usability | Any page is reachable from any other page in ≤ 1 click; language switch in ≤ 1 click (T-03, T-04, M-01). |
| NFR-03 | Accessibility | No serious/critical axe-core violations; one `<h1>` per page; alt text for every image; labelled form fields; skip link; keyboard-operable menu; WCAG AA contrast (T-10, T-11, M-02). |
| NFR-04 | Privacy | No grades, phone numbers, addresses, ID numbers or other people's data; no tracking cookies or analytics; form sends no data to a server (T-13, T-14, doc 02). |
| NFR-05 | Security | HTTPS only (redirect), security headers (CSP, nosniff, Referrer-Policy, X-Frame-Options), content inserted with `textContent` only, no secrets in the repo (doc 07, D-check in doc 08). |
| NFR-06 | Performance | No external requests; total page weight < 500 KB (exception: the Interests video, 1–2.6 MB, loaded once and only on that page, 640 px version on phones); animations driven by `requestAnimationFrame`; snow canvas paused off-screen (M-03 Lighthouse ≥ 90 performance on desktop). |
| NFR-07 | Maintainability | All visible text in `js/i18n.js` / `js/subjects.js`; one CSS file with design tokens; automated test suite runnable with `npm test`; AGENTS.md describes conventions. |
| NFR-08 | Internationalisation | UTF-8 everywhere; identical key set in kk/ru/en; Kazakh letters render correctly (T-02, T-12). |
| NFR-09 | Compatibility | Works in current Chrome, Edge, Firefox and Safari (iOS) (T-17, M-04). |

## 1.4 User stories and acceptance criteria

**US-01 — Teacher reviews the profile.** As a teacher, I want to see the student's education, subjects and plans in one place so that I can grade the content quickly.
- **AC-01** Given I open the home page, when it loads, then I see the name, "KBTU · Information Systems · 3rd year", a photo and links to all sections. *(FR-01)*
- **AC-02** Given I am on any page, when I use the main navigation, then I reach each of the 3 pages (Home, Interests, Projects) and the current page is highlighted; the home-page sections are reached by scrolling or the hero buttons. *(FR-12, NFR-02)*

**US-02 — Kazakh-speaking visitor.** As a Kazakh-speaking visitor, I want to read the whole site in Kazakh so that I understand everything in my language.
- **AC-03** Given I am on any page in Russian, when I click "ҚАЗ", then all text, the tab title and `<html lang>` change to Kazakh. *(FR-02)*
- **AC-04** Given I chose Kazakh, when I open another page or reload, then the site stays in Kazakh. *(FR-03)*
- **AC-05** Given the site is in Kazakh, when I read any page, then letters ә ғ қ ң ө ұ ү і display correctly and no text is left untranslated. *(NFR-08)*

**US-03 — Recruiter on a phone.** As an HR specialist on my phone, I want a readable mobile layout so that I can review the candidate between meetings.
- **AC-06** Given a 360 px wide screen, when I open any page, then there is no horizontal scrolling and the menu opens from a button. *(NFR-01, FR-12)*

**US-04 — Visitor checks studies.** As a visitor, I want to see which subjects were studied and what they cover so that I understand the student's knowledge.
- **AC-07** Given I open Subjects, when it loads, then I see 26 subjects in semester order with descriptions, current ones marked "In progress", and no grades. *(FR-05, NFR-04)*
- **AC-08** Given I click the "Mathematics" filter, when the list updates, then only mathematics subjects are shown and the counter changes. *(FR-05)*

**US-05 — Recruiter wants to contact.** As a recruiter, I want to contact the student without exposing their private data so that I can offer an internship.
- **AC-09** Given I submit the form with empty or invalid fields, when I press the button, then I see error messages in the current language and focus moves to the first invalid field. *(FR-09)*
- **AC-10** Given I fill the form correctly, when I press the button, then my mail app opens with the message prepared and no data is sent to a server. *(FR-09, NFR-04)*
- **AC-11** Given I open Contact, when I scroll down, then I see a privacy statement in the current language. *(FR-10)*

**US-06 — Visitor interested in hobbies.** As a visitor, I want to see the student's personality so that the site feels personal, not like a form.
- **AC-12** Given I open Interests, when I scroll through the skiing section, then the skier moves down the slope; with "reduce motion" enabled the content is shown without motion. *(FR-06, NFR-03)*

**US-07 — Keyboard / screen-reader user.** As a keyboard or screen-reader user, I want to navigate the site without a mouse so that it is accessible to me.
- **AC-13** Given I use only the keyboard, when I press Tab on any page, then the first stop is "Skip to main content", all controls are reachable, focus is visible, and Escape closes the mobile menu. *(NFR-03)*

**US-08 — Visitor follows a broken link.** As a visitor, I want a helpful page when a link is wrong so that I don't get lost.
- **AC-14** Given I open a URL that does not exist, when the server responds, then I see a 404 page in my language with a link to the home page. *(FR-11)*

## 1.5 Prioritised backlog

| Rank | Item | Stories / reqs | Estimate | Iteration | Status |
|---|---|---|---|---|---|
| 1 | Requirements, privacy inventory, sitemap, wireframes | all | 2 h | 1 | Done |
| 2 | Page skeletons + shared header/footer + CSS tokens | US-01, US-03 | 2 h | 1 | Done |
| 3 | i18n dictionary kk/ru/en + switcher + persistence | US-02 | 2 h | 1 | Done |
| 4 | Subjects data + filter | US-04 | 1.5 h | 1 | Done |
| 5 | Contact form + privacy statement | US-05 | 1 h | 1 | Done |
| 6 | Scroll animations (reveal, parallax, skier, career line) | US-06 | 2 h | 1 | Done |
| 7 | Automated tests (17) + fixes | all | 2 h | 2 | Done |
| 8 | Real content: photo, school, KiNora screenshots, contacts | US-01, US-05 | 1 h | 2 | Done (GitHub link pending) |
| 9 | Agentic review + corrections, security headers | NFR-03, NFR-05 | 1 h | 2 | Done |
| 10 | Manual user test with another person | all | 0.5 h | 2 | **To do (author)** |
| 11 | Deploy to InfinityFree + HTTPS + deployed tests | NFR-05 | 1 h | 2 | **To do (after visual review)** |
| 12 | Reflection, report PDF, AI evidence PDF, demo.txt | — | 1.5 h | 2 | Draft ready |
| — | Nice-to-have: extra language, CV page, print styles polish | — | — | backlog | Not planned |

## 1.6 Iterations and supervision checkpoints

**Iteration 1 (04 Dec 2026) — requirements → first working local version.**
Goal: all pages, three languages, animations, running on localhost.
Result: version with placeholders for name, school, projects and contacts (the AI asked the author instead of inventing them).
Changes after checkpoint #01/#02 (author's review of scope and content): name spelling fixed to "Nizhat Yussupzhanov / Нижат Юсупжанов"; school added; judo intentionally omitted (author's choice); KiNora added as personal project, **link not published, screenshots of Films/Series tabs only** (author's decision, copyright reasons); photo cropped to remove a car licence plate.

**Iteration 2 (04–06 Dec 2026) — quality → launch.**
Goal: tests, accessibility and security fixes, agentic review, deployment.
Changes after checkpoint #03/#04: 4 defects from the first test run fixed (doc 05); security headers added; review suggestions applied/rejected (doc 07). Then: deployment to InfinityFree (05.12.2026), drawn ski animation instead of the video, and the author's "Alpine Winter Edition" redesign (06.12.2026, doc 06 E-27…E-31). Pending: manual user test with another person (M-01).

**Author feedback, 04 Dec 2026 (after the night-theme home page):** "move Education, Subjects, Plans and Contacts onto the home page so that it simply scrolls down, and remove them from the menu"; candy-cane cursor upside down and its hook clipped. → The four pages became sections of `index.html` (`#education`, `#subjects`, `#plans`, `#contact`, `#privacy`); the menu now has 3 items; old URLs redirect to the sections (`.htaccess`, 301); cursor redrawn upright with the hook on top. FR-04, FR-05, FR-08–FR-10, AC-02 and the tests were updated.

**Author feedback, 04 Dec 2026 (Interests / Projects):** candy-cane cursor also on Interests and Projects; while the skier rides, text should appear about the history of skiing and that the author started skiing at the end of 10th grade; no stage indicator; remove the Achievements and Extracurricular blocks — the page ends when the skier stops. → Implemented; history facts checked against public sources (E-12 in doc 06). Achievements (school olympiads) stay on the home page in the Education section, so the required content is still covered.

> Record any further teacher feedback here: date — what the teacher said — what changed.
