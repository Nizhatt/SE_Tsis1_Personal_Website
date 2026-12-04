# 9. Reflection (DRAFT — rewrite in your own words before submitting; target 400–600 words)

> This draft was written by the AI from the project record so that nothing is forgotten. The final reflection must be the author's own text: change the wording, add your feelings and what you actually checked, and delete this note.

When I started TSIS #01, my first prompt was a long voice message: who I am, where I study, that I like skiing, and that I want to start with an internship and grow to a team lead. I attached the assignment PDF and screenshots of my transcript. I expected the AI to simply "make a website". Instead, the first useful thing it did was turn the brief into requirements and ask me questions. It did not know my full name, my school, my projects or my contacts, and it left visible placeholders instead of inventing them. This was the first big lesson: an AI assistant is fast, but it only knows what I give it, and anything it guesses has to be checked.

Between the first prompt and the launch, a lot changed. The first version already had seven pages, three languages and scroll animations, but the content was incomplete. I added my school in Talgar, my KBTU email and my personal project KiNora. Some of my decisions were about privacy rather than code. My transcript contains grades and one failed course, so the subjects page lists only names and descriptions. My photo originally showed a car licence plate, so it was cropped. I decided not to mention judo, not to publish a link to KiNora because it embeds third-party video players, and to show only the Films and Series tabs in the screenshots. The AI also guessed the English spelling of my surname from my email address, and it was wrong — I corrected it to "Yussupzhanov". It also used slash forms in Russian like "училась(ся)", which had to be rewritten.

The most interesting part was the hobby section. I asked for a skier who rides down the slope while you scroll. On a laptop it worked immediately, but on a phone screenshot the skier went off the screen. The fix was to move the SVG "camera" so that it follows the skier. I also learned that animations must be optional: users who prefer reduced motion see the page without movement.

What I verified: an automated test suite of 17 tests (navigation, language switching, persistence of the language, responsive layout at three widths, links and assets, form validation in all three languages, accessibility with axe-core, Kazakh letters, privacy patterns, 404 page, animations). The first run failed: low colour contrast on an orange badge, a logo link whose accessible name did not match its text, and leftover placeholders. After fixing them all 17 tests passed. During the agentic review I accepted security headers and contrast fixes, corrected a suggestion to replace the mailto form with a PHP/Formspree form (I kept mailto but limited the message length), and rejected loading the header with JavaScript because it would break the site when opened from disk. [Add: results of the manual test with another person and of the deployed-site checks.]

Remaining limitations: the text needs JavaScript; search engines will mostly index the Russian version; the contact form depends on the visitor's mail app; free hosting has traffic limits and a security-check page.

The next improvement would be to generate static pages for each language at build time (better for search engines and for visitors without JavaScript), and to add real case studies for my university projects with links to GitHub.

Overall, I learned that vibe coding is not "the AI writes everything". My job was to give context, make decisions about what is true and what is safe to publish, and prove with tests that the result works.

<!-- word count of the draft body: ~560 -->
