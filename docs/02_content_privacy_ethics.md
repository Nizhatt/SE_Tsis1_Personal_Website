# 2. Content inventory, privacy and ethics

## 2.1 Content inventory (all three languages)

All text lives in `js/i18n.js` (kk / ru / en, identical keys, checked by test T-02) and `js/subjects.js` (26 subjects × 3 languages).

| # | Content item | Page | kk | ru | en | Source | Owner | Classification |
|---|---|---|---|---|---|---|---|---|
| C-01 | Name "Нижат Юсупжанов / Nizhat Yussupzhanov" | all | ✓ | ✓ | ✓ | Author | Author | Public |
| C-02 | University, school (ШИТИ/SITE), programme, year, start year 2024 | Home, Education | ✓ | ✓ | ✓ | Author + KBTU transcript | Author | Public |
| C-03 | Previous school: School No. 1 named after Khalipov, Talgar | Education | ✓ | ✓ | ✓ | Author | Author | Public |
| C-04 | 11 years of school, graduation 2024 | Education | ✓ | ✓ | ✓ | Author | Author | Public |
| C-05 | School marks ("4–5") | n/a | n/a | n/a | n/a | Author | Author | **Omitted** (brief forbids grades) |
| C-06 | KBTU grades, GPA, credits, failed course | n/a | n/a | n/a | n/a | Transcript screenshots | Author | **Omitted** (brief forbids grades; failed course not listed) |
| C-07 | Subject names + descriptions (26) | Subjects | ✓ | ✓ | ✓ | Transcript (names) + course content written by AI, checked by author | Author | Public |
| C-08 | Paid study → state grant | n/a | n/a | n/a | n/a | Author | Author | **Omitted until the author decides** |
| C-09 | Hobby: alpine skiing | Interests | ✓ | ✓ | ✓ | Author | Author | Public |
| C-10 | Judo (grades 1–8) | n/a | n/a | n/a | n/a | Author | Author | **Omitted** (author's choice) |
| C-11 | Participation in school olympiads | Home → Education (school card) | ✓ | ✓ | ✓ | Author | Author | Public (no invented prizes); moved from Interests on 04 Dec 2026 |
| C-12 | KiNora description + 3 screenshots (home, Films, Series; `img/kinora-*-1920/1024.jpg`, re-captured in high resolution 04 Dec 2026, no anime/drama content, no player) | Projects | ✓ | ✓ | ✓ | Author's own app, screenshots taken 04 Dec 2026 | Author (UI); posters → rights holders | Public, **no link** |
| C-23 | ~~Ski video on Interests~~ (not used since 05 Dec 2026, replaced by the drawn ski animation; files kept in the repo but not uploaded) (`video/ski-960/640.webm/.mp4`, stills `img/ski-poster.jpg`, `img/ski-still.jpg`), 13.7 s, no sound | Interests | alt ✓ | alt ✓ | alt ✓ | Edited by the author from YouTube clips; **source links: [to be added by the author]** | Original clips → their YouTube authors (one clip shows the on-screen credit "Snow by Flux") | Public. Third-party footage: credit the original videos here (and, if the teacher asks, on the page). Audio track removed. Replaces the drawn scene C-21 (kept in git history). |
| C-24 | Game "Traitor in the Bunker": description, feature list and its icon (`img/bunker-icon.png`) | Projects | ✓ | ✓ | ✓ | Author's own Godot project (v0.9, 17 Nov 2026), checked in its folder; character models are CC0 (Quaternius), sounds generated for the game | Author | Public, no download link yet |
| C-25 | Ad blocker for KiNora: short description | Projects | ✓ | ✓ | ✓ | Author's words (04 Dec 2026); details to be added | Author | Public |
| C-26 | NoAds (Android ad blocker): description, feature list, its launcher icon redrawn as SVG from the app's own vector | Projects | ✓ | ✓ | ✓ | Author's project sent as NoAds.zip (04 Dec 2026), read only (README, manifest, sources); not run | Author | Public, no download link |
| C-22 | Ski captions: history of skiing (oldest ski finds ~8,000 years, Sondre Norheim, first slalom 1922 in Mürren, Olympic since 1936) + "started at the end of 10th grade" | Interests | ✓ | ✓ | ✓ | Public sources (Wikipedia "History of skiing", olympics.com) + author | Author (AI-assisted) | Public; general facts, written in own words |
| C-13 | Career plan | Plans | ✓ | ✓ | ✓ | Author | Author | Public |
| C-14 | KBTU corporate email n_yussupzhanov@kbtu.kz | Contact | n/a | n/a | n/a | Author | Author | Public (university address, not personal) |
| C-15 | GitHub profile URL | Contact | n/a | n/a | n/a | Author | Author | Public (pending) |
| C-16 | Phone number, home address, IIN, ID/student card, documents | n/a | n/a | n/a | n/a | n/a | Author | **Private, never published** |
| C-17 | Portrait photo `img/photo.jpg` | Home | alt ✓ | alt ✓ | alt ✓ | Author's own photo | Author | Public, **cropped to remove a car licence plate**, EXIF metadata stripped |
| C-18 | Favicon / logo ("NY" mountain logo, `img/favicon.png`), mountains, skis, ski-scene illustration | all | n/a | n/a | n/a | Logo image supplied by the author (06.12.2026); scenery drawn as generated SVG for this site | Author (AI-assisted) | Public |
| C-28 | Six short ski facts in the ski scene (carving sidecut, fresh snow ≈ 90 % air, snowplough, groomed "corduroy", Shymbulak 2 260 → ≈ 3 200 m, speed record 255.5 km/h by Simon Billy, 2023) | Interests | ✓ | ✓ | ✓ | General knowledge; numbers checked on Wikipedia (Shymbulak; Speed skiing world records) and Guinness World Records, 06.12.2026 | Public facts | Public |
| C-21 | Interests page "Mountain Journey" ski scene: slope, mountain ranges, forest, kicker, skier silhouette, snow spray, sunset | Interests | n/a | n/a | n/a | Drawn for this site in SVG by `js/ski.js` | Author (AI-assisted) | Public. The author's concept images (photos of skiers, one credited to branntweineralm.at) were used **only as a storyboard**; none of them is copied or shipped. |
| C-20 | Home page night scene: aurora, stars, mountains, pines, snow, candy-cane cursor, snowflakes | Home | n/a | n/a | n/a | Drawn for this site with CSS/SVG/canvas (mountain shapes generated by a script) | Author (AI-assisted) | Public. The author's mood-board images (night mountains photo, aurora photos, one credited to aqshamnews.kz, a stock candy-cane image with a watermark) were used **only as visual references**; none of them is copied or shipped. |
| C-19 | Emoji icons on home cards | Home | n/a | n/a | n/a | System emoji fonts | OS vendor | Public, decorative (`aria-hidden`) |

**External items:** none. No CDN, web fonts, analytics, maps or embedded videos are loaded.
**Other people:** no other person is named or shown. The KiNora screenshots contain film/series posters (actors' faces) as part of the app's interface; they are not used as standalone images.

## 2.2 Privacy and ethical risk assessment

| Risk | What could go wrong | Assessment | Controls |
|---|---|---|---|
| **Oversharing** | Publishing grades, the failed course, phone, address, IIN; location clues in photos (licence plate, house); EXIF GPS data | Medium → Low after controls | Classification table above; photo cropped and re-encoded without metadata; only university email; automated check T-14 (phone/ID patterns, placeholders) and T-13 (grade-like numbers) |
| **Copyright** | Using images from the internet; KiNora streams third-party video | Medium | Only own photo, own screenshots, own SVG; KiNora shown **without a link** and only Films/Series catalogue screens, no player; licence note in `LICENSE` |
| **False claims** | AI inventing projects, prizes, skills or a GPA; overstating skill level | High (typical for AI) → Low | AI was instructed not to invent; unknown facts were left as `[placeholders]` and asked from the author; skills phrased as "skills from courses"; achievements limited to what the author confirmed |
| **Bias in generated text** | Generic or boastful tone; gendered Russian forms guessed by the AI; stereotypes about universities or careers | Medium | Russian text written in neutral forms; author reviews every translation; neutral wording ("one of the best technical universities", not "the best") |
| **Account security** | Hosting / GitHub / email account takeover; leaking passwords in the repo or AI chats | Medium | Unique passwords + 2FA on GitHub and email; InfinityFree password never written in docs, repo or AI prompts; `.gitignore`; no secrets in code (checked with `git grep -i "password\|secret\|token"`) |
| **Visitor privacy** | Tracking visitors, storing form data | Low | No cookies/analytics; only `localStorage.lang`; mailto form (nothing stored); InfinityFree's own bot-protection cookie disclosed in the privacy statement |

## 2.3 Contact method
Public contact = KBTU corporate email (n_yussupzhanov@kbtu.kz) and GitHub. The contact form does not send data anywhere; it prepares an email in the visitor's own mail app. No phone number or messenger linked to a phone number is published.

## 2.4 Permissions
No information or photographs about other people are published, so no third-party permission is needed. If a photo with friends or teammates is added later, written permission from each person must be recorded here.
