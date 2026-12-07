# Field Notes release checks

December 8, 2026. Feature branch `codex/field-notes`. The production domains continue to serve the existing release. The branch preview includes both the redesigned portfolio and the new blog.

## Browser and deployment

- The clean Astro build generates 21 HTML documents, including the custom 404. The private studio is an additional static file. ESLint, including Astro template linting, passes.
- The browser matrix checked 22 routes at 375, 768 and 1440 pixels, under dark and light styling, with JavaScript enabled and disabled. All 264 route visits passed. Theme styling was applied directly to exercise both palettes with scripting disabled. The private studio uses its own dark theme and its editor requires JavaScript.
- Browser checks exercised theme persistence, club photo and crest selection, gravity pause, keyboard playback and seeking, chart selection, the four server-rendered About counts and the initial text of both articles.
- All 111 distinct internal link and asset targets collected from the generated HTML resolved to a file or a configured route.
- A JavaScript-off browser followed the hosted preview from the homepage to the blog index and on to a full article. HTTP checks verified the extension’s 307 and store ID, PDF résumé, score PDF, audio preview, RSS, Markdown download, sitemap, social card, chart data and a genuine HTTP 404. The legacy post query and /p/ form both redirect to the blog.
- The hosted publisher returned 405 for GET. An isolated repository fixture passed studio verification, wrong-key rejection, post creation, replacement, canonical URL generation and deletion. Testing a real production write would publish content to the live blog.
- The blog subdomain is attached to the production deployment. Its final host-specific routing can be checked on that domain once the branch is released.

## Mobile Lighthouse

Lighthouse 13.7.0 ran against the local production build in headless Chromium via Brave, using the standard mobile configuration and dark theme. These are lab measurements, not production traffic measurements. The hosted preview was checked separately. A 404 navigation gives Lighthouse a document-request error. The publisher is intentionally excluded from indexing.

| Page | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| `/` | 100 | 100 | 100 | 100 |
| `/projects.html` | 100 | 100 | 100 | 100 |
| `/about.html` | 100 | 100 | 100 | 100 |
| `/experience.html` | 100 | 100 | 100 | 100 |
| `/honours.html` | 100 | 100 | 100 | 100 |
| `/contact.html` | 100 | 100 | 100 | 100 |
| `/music` | 100 | 100 | 100 | 100 |
| `/projects/minerva-fc` | 100 | 100 | 100 | 100 |
| `/projects/forum-customizer` | 100 | 100 | 100 | 100 |
| `/projects/minerva-connect` | 100 | 100 | 100 | 100 |
| `/projects/telegram-mcp` | 100 | 100 | 100 | 100 |
| `/projects/ancestor-calendar` | 100 | 100 | 100 | 100 |
| `/projects/tracktest-arena` | 100 | 100 | 100 | 100 |
| `/projects/monkeytype-analysis` | 100 | 100 | 100 | 100 |
| `/projects/spam-detection` | 100 | 100 | 100 | 100 |
| `/projects/game-glitch-investigator` | 100 | 100 | 100 | 100 |
| `/projects/this-website` | 100 | 100 | 100 | 100 |
| Blog `/` | 100 | 100 | 100 | 100 |
| Blog `/chess-has-a-serious-problem` | 100 | 100 | 100 | 100 |
| Blog `/debugging-is-fun-until-it-isnt` | 100 | 100 | 100 | 100 |
| `/studio-1a4d9db7381d.html` | 100 | 100 | 100 | 63 |
| `/missing-page` | N/A | N/A | N/A | N/A |

## Content to supply or confirm

| Item | Location or action |
| --- | --- |
| Performance recording | Add the MP3 of Angelo playing at `public/assets/music/melody-what-happiness-should-sound-like.mp3`. The player currently labels the existing file as an audio preview. |
| Optional MusicXML | Add `public/assets/music/melody-what-happiness-should-sound-like.musicxml`. The viewer loads on demand when this file exists. Playback highlighting would require timing alignment with the final recording. |
| Sheet music publisher | Supply the publication URL for `src/pages/music.astro`. The linked PDF and visible score page are the original sheet music. |
| Composer’s note | Review the short first-person note derived from the supplied title. |
| Telegram MCP | Supply a public repository URL if available. The case study shows real tool signatures, without personal conversations or credentials. |
| Tokyo cram school | Supply teaching dates for `src/pages/experience.astro`. |
| Minerva Column and X | Supply the article URL and profile URL for `src/pages/contact.astro`. The Substack URL was verified from the blog feed. |
| There Is A Site For That and c0mpiled | Supply role details, outcomes, public links and media for full case studies. Both are listed on the work page. |
| Project retrospectives | Review the suggested next steps in `src/content/projects/`. The suggestions describe possible future work. |
| Private work | The AIRLAB case study uses the supplied result. A shareable figure or screenshot could be added if available. |

The club crest came from the club brand pack. The cup photo carries the match report’s photographer credit. The Forum screenshot came from the store assets. The Minerva Connect, Ancestor Calendar, TrackTest Arena and portfolio screenshots were captured from the interfaces. The typing chart uses only date and WPM within the paper’s exact study window. The original score PDF, chart report and MIDI are included.
