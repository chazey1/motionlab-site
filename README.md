# MotionLab website

Static site (no build step): `index.html`, `css/styles.css`, `js/app.js`, `js/reviews.js`.

- The store talks to the existing backend at `https://admin.motion-lab.in` (`/api/config`, `/api/catalog`, PayPal create/capture, track, chat, contact). No keys live in this repo: the PayPal client ID is served by `/api/config` and the secret stays on the backend.
- Hero background video: `videos/hero.mp4` (+ optional `videos/hero-poster.jpg`). These two files are not in the repo; keep your existing ones in `videos/`.
- Prices and products come from the admin panel, not from this repo.
