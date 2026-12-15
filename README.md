# MotionLab website

Static site (no build step): `index.html`, `css/styles.css`, `js/app.js`, `js/reviews.js`.

- The store talks to the existing backend at `https://admin.motion-lab.in` (`/api/config`, `/api/catalog`, PayPal create/capture, track, chat, contact). No keys live in this repo: the PayPal client ID is served by `/api/config` and the secret stays on the backend.
- Hero background video: `videos/hero.mp4` (+ optional `videos/hero-poster.jpg`). These two files are not in the repo; keep your existing ones in `videos/`.
- Prices and products come from the admin panel, not from this repo.

## Videos (upload to the `videos/` folder, lowercase names, .mp4)
- `hero.mp4`: homepage background (optional `hero-poster.jpg` as poster image)
- `exampletierone1.mp4`, `exampletierone2.mp4`, ... : Tier 1 examples
- `exampletiertwo1.mp4`, ... : Tier 2 examples
- `exampletierthree1.mp4`, ... : Tier 3 examples
- `examplelongform1.mp4`, ... : long-form examples (if none are uploaded, the old Google Drive embeds are shown)

Up to 12 per group. Numbers can skip. A tier with no files is hidden automatically.
Client logos are in `logos/` (castaway, candysmp, crown, monkeyvanilla, redl, smpfinder .png).
The older `tier*-sample-*.mp4` and `premium-sample-*.mp4` files are no longer used and can be deleted.
