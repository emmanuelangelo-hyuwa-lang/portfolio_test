# hyuwa.dev

Angelo’s portfolio and blog share one static Astro build and one Vercel project. The hand-written CSS, gravity simulation, audio player and article downloads work independently of a client framework.

## Run locally

Use Node 24 and run `npm ci`, `npm run build`, then `npm run preview`. The complete portfolio is at `http://localhost:4321` and the blog is at `http://localhost:4322`. The preview serves the generated HTML and the legacy URL forms. Use `npm run dev` for Astro’s live page editing. Vercel runs the API functions.

## Edit content

- Edit case studies in `src/content/projects` and their titles, order, stacks and links in `src/data/projects.json`.
- Add native blog posts with the existing studio or edit `blog/posts.json`. The studio requires the Vercel environment variables documented in `api/publish.js`. Configure a separate repo or branch for preview publishing if you want to test a real write.
- Run `npm run refresh:blog` to refresh the stored Substack feed. Commit the resulting snapshot to publish. A GitHub workflow also checks the feed every six hours on the default branch. Entries that have aged out of the feed are retained. A feed failure leaves the previous snapshot usable. Article pages, RSS, sitemaps and Markdown downloads build offline.
- The original piano score, preview and MIDI are in `public/assets/music`. Add the confirmed performance as `melody-what-happiness-should-sound-like.mp3` to replace the preview in the player. An optional `melody-what-happiness-should-sound-like.musicxml` enables the score viewer.
- The chart reads `public/assets/projects/typing-results.csv`, which contains date and WPM only for the report’s October 15, 2024 through June 15, 2026 window.

## Routing

`vercel.json` serves the blog index and posts on the blog host. The site emits `home.html` for the portfolio root so a physical index cannot shadow the blog rewrite. Keep redirects above rewrites. The Vercel project has an additional enabled host-specific 307 for `www.hyuwa.dev/extension`. The repository fallback uses the same store destination. The apex domain redirects to www at the domain level.

## Angelo in orbit

Scroll, swipe or use the left and right arrow keys to move through the opening. The progress marks jump to individual scenes. Click or tap the character to wave, the computer to jump for a star, the piano rider to flip, the ball to shoot and change outfits, or the book to turn a page. Each interaction also has a keyboard button. Escape or Skip to studio goes directly to the flying room. Visitors who prefer reduced motion, use data saving or disable scripts start at the studio.

- The host and links are in `src/components/Orbit.astro`. The opening uses native document scroll, with the distance mapped to five scenes and a landing in `src/scripts/orbit/scroll.js`. The pause switch also controls the studio.
- The character is modeled in Three.js in `src/scripts/orbit/portrait.js` and `angelo.js`. The face, hair, poses and uniforms use geometry. The source photos are not needed to run the site. `stage.js` positions the actor independently of the objects in `worlds.js`. `arcade.js`, `notebook.js`, `transit.js` and `glider.js` handle the game, book, scene changes and paper planes. WebGL loads on interaction. Melody uses the original audio preview and MIDI timing.
- To regenerate the transparent WebP stills in `public/assets/orbit`, run `npm run dev`, then `node scripts/render-orbit.mjs` with `CHROME_PATH` set to a Chromium browser. Set `PORT` if the dev server uses another port. The script renders both portrait and landscape compositions directly from the 3D scene.
- Run `node scripts/verify-orbit.mjs` with the same preview and browser settings as the studio checks below. It exercises both directions, chapter jumps, audio, the landing, reduced motion and mobile navigation with and without WebGL.

## Flying studio experiment

The homepage starts with a still of the miniature room. Moving over it, using a control or starting Melody loads Three.js. The fans and windsock animate only while the ship is in view. Pause motion also stops the sky effects and camera transitions. With data saving enabled or WebGL 2 unavailable, the poster and HTML controls still work. With JavaScript off, the music link opens the standalone player.

- Enter studio opens a full-screen tour. Use the arrow keys to switch between desk, piano, books and club. Escape returns to the homepage. Click the monitor, either book or the crest to follow the corresponding link.
- The desk and bookshelf selections live in `src/components/Flight.astro`. Their labels and links come from the site’s project and article data. Free play uses short Web Audio tones on the keys or the A through K home row.
- Edit the models in `src/scripts/studio/room.js` and `src/scripts/studio/airship.js`, and the camera and link positions in `src/scripts/studio/view.js`. The lamp uses the same theme switch as the header.
- The day and night panoramas and both Tokyo window illustrations are generated artwork. The room stills in `public/assets/studio/room*.webp` are transparent renders at the default camera angle, with the HTML controls hidden. When changing the layout, update those stills and the fallback positions in `src/styles/studio.css`.
- The build uses `midi-file` to read note timings from `melody.mid`. The browser plays the existing preview MP3 and uses its playback clock for the key animation. Check the timing again before replacing that audio.
- With the preview running and `CHROME_PATH` set, run `node scripts/verify-studio.mjs`. Set `PREVIEW_URL` to check a Vercel branch preview instead.

## Verify

Run `npm run lint` and `npm run build`. With the two-port preview running, set `CHROME_PATH` to a Chromium executable and run `node scripts/verify.mjs` and `node scripts/lighthouse.mjs`. Reports and screenshots go to `.artifacts`. The browser matrix covers 375, 768 and 1440 pixels, dark and light rendering, and JavaScript on and off. A real 404 can prevent Lighthouse from assigning scores. The private studio deliberately disallows indexing.
