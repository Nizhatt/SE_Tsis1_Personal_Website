# 4. Vibe-coded implementation

- **AI tool / platform:** Claude (Anthropic), used inside a Claude app project with access to the project folder (agentic mode: it can write files, run a local server, run tests and take screenshots).
- **Model:** _fill in from the app's model selector_ · **Date:** 04 Dec 2026
- **No paid subscriptions bought for this assignment.**

## 4.1 Exact initial prompt (verbatim, voice-to-text, Russian)

Sent together with the assignment PDF (`Lesson 14 - Software Engineering - TSIS 01.pdf`) and three screenshots of the KBTU transcript.

> Смотри, получается, я студент КБТУ третьего курса, направление ШИТИ, информационные системы. По предметам, я могу отправить, как сказать, все предметы, которые у меня были. Что еще? По хобби у меня катание на лыжах, получается. Что еще потом? По хобби катание на лыжах, и все. Планы на будущее: поступить для начала в казахстанскую IT-компанию какую-нибудь, ну а последующее там по карьерной лестнице уже до мидла дойти, потом до сеньора и потом до тимлида, получается. Вот. Компанию первоначально, именно для стажировки подойдет, наверное, любая компания, потому что это как первый опыт, все равно очень важно. Чего еще не хватает сказать? Вот. Отучился 11 лет в школе, оценки 4,5. Поступил в КБТУ, так как это лучший технический университет, один из лучших технических университетов Казахстана. Поступил сначала на платную основу, потом перешел на грант. Что еще сказать? По предметам давай я скину скриншот предметов, которых у меня были, и ты тоже сформируешь, что вообще подойдет, что не подойдет для этого. Ну, смотри, получается, 24-25 фолл- это первый семестр, первый курс, 24-25 спринг- это первый семестр, второй курс, 25-26 фолл- это второй курс, первый семестр, 25-26 спринг- это второй курс, второй семестр, а 26-27 фолл- это третий курс, первый семестр.

Second message (same session, before the first output was finished):

> Хочу сделать очень красивые анимации, получается, когда сайт ниже листаешь, идут анимации. Например, в хобби, в лыжах идет анимация, как человек катается на лыжах, когда сайт вниз листаешь, например. Также я скину, как хочу, чтобы выглядел мой сайт после того, как ты завершишь первый тред. Посмотрю, что получится. Давай сначала сделаем все на local хосте, а потом уже задеплоим все одним деплоем и закончим на этом.

**Context engineering:** the prompt was combined with the full assignment PDF (requirements, privacy rules, required pages, submission package), the transcript screenshots and the empty project folder. The AI first extracted the requirements from the PDF, then asked for missing facts (name, school, projects, contacts, photo) instead of inventing them.

## 4.2 First usable output (v0.1)

What the AI produced in the first iteration (≈ 25 minutes):
- 7 pages + 404 (in v1.1 Education, Subjects, Plans and Contact were merged into the home page at the author's request; see 01 §1.6), `css/style.css`, `js/i18n.js` (kk/ru/en), `js/subjects.js` (26 subjects, no grades, failed course excluded, current semester marked "in progress"), `js/main.js` (language switching, menu, filter, form validation, scroll animations incl. the skier).
- Unknown facts shown as visible placeholders: `[Имя Фамилия]`, `[Название школы, город]`, `[Название проекта]`, `[Добавить достижения…]`.
- Screenshots of v0.1: `evidence/screenshots/v0.1-first-output-interests-desktop.png`, `v0.1-first-output-interests-mobile.png`.

The assistant's first reply (verbatim), with the questions it asked before filling content:
> Принято: делаю красивые анимации при прокрутке (в разделе про лыжи будет лыжник, который едет по склону, пока листаешь вниз), всё запускаю сначала на localhost, деплой одним шагом в конце. Пока собираю первую версию, ответь, пожалуйста, на несколько вопросов. Где ответа нет, оставлю заметную заглушку, а не выдумку: 1. Имя на сайте … 2. Школа … 3. Грант … 4. Проекты … 5. Достижения и внеучебное … 6. Контакты … 7. Фото …

## 4.3 Inspection of generated files and clean-up

| Check | Finding | Action |
|---|---|---|
| Fabricated claims | AI did not know name, school, projects, achievements | Left as placeholders, then replaced with the author's answers; release test T-14 blocks any remaining `[…]` |
| Gendered Russian guessed by AI | "училась(ся)", "согласен(на)", "сам(а)" | Rewritten in neutral form (D-05) |
| Unused code | i18n key `common.brandLabel` became unused after the accessibility fix (D-03) | Removed from all three languages |
| Placeholder text | `[Add clubs, volunteering, events]` | Replaced with truthful text about KiNora and self-study |
| Exposed secrets | none (`git grep -i "password\|secret\|token\|apikey"` → no matches in site code) | n/a |
| Dependencies | runtime: none; dev: Playwright, axe-core | Dev-only, listed in `package.json`, excluded from upload |
| Private data in images | car licence plate in the original photo | Photo cropped above the plate, re-encoded (no EXIF) |
| Copyright | KiNora streams third-party video | No link; screenshots of Films/Series catalogue tabs only, no player |

## 4.4 Repository
Git repository with meaningful commits (see `git log`). `README.md` (overview, commands, structure, deploy) and `AGENTS.md` (scope, commands, conventions, privacy rules, acceptance criteria) are in the root.
