# MotionLab website

Static site (no build step): `index.html`, `css/styles.css`, `js/app.js`, `js/reviews.js`.

- The store talks to the existing backend at `https://admin.motion-lab.in` (`/api/config`, `/api/catalog`, PayPal create/capture, track, chat, contact). No keys live in this repo: the PayPal client ID is served by `/api/config` and the secret stays on the backend.
- Hero background: a muted, looping YouTube video (ID `dWoTIygtSZ8`). To change it, replace that ID in `index.html` (it appears twice in the hero iframe link) and once in `css/styles.css` (thumbnail shown while loading).
- Prices and products come from the admin panel, not from this repo.

## Videos (upload to the `videos/` folder, lowercase names, .mp4)
- `exampletierone1.mp4`, `exampletierone2.mp4`, ... : Tier 1 examples
- `exampletiertwo1.mp4`, ... : Tier 2 examples
- `exampletierthree1.mp4`, ... : Tier 3 examples
- `examplelongform1.mp4`, ... : long-form examples (if none are uploaded, the old Google Drive embeds are shown)

Card titles (server name, views, players gained) are set in `js/work.js`, by file name.

Preview images: `videos/posters/<video name>.webp` (optional, loads much faster than reading a frame from the video).

Up to 12 per group. Numbers can skip. A tier with no files is hidden automatically.
Client logos (Trusted by strip): upload `clientlogo1` … `clientlogo16` to `logos/` (.png, .webp, .jpg or .svg, lowercase). To use more than 16, raise `LOGO_COUNT` in `js/app.js`. Missing numbers are skipped.
The older `tier*-sample-*.mp4` and `premium-sample-*.mp4` files are no longer used and can be deleted.

## Hero wall
`js/hero.js` draws the moving wall behind the hero. `assets/hero/wall.mp4` (desktop), `wall-s.mp4` (phones) and `wall.webp` (still) each hold 18 clips in a 6 x 3 sheet.
