const fs = require("fs");
function rep(s, old, nw) { return s.includes(old) ? s.replace(old, nw) : s; }

let idx = fs.readFileSync("index.html", "utf8");

idx = rep(idx, `<p class="sub">Shorts, long-form videos and server trailers for Minecraft server owners, creators and brands. Your vision. Our motion.</p>`, `<p class="sub">Shorts, long-form and trailers for Minecraft servers and creators.</p>`);
idx = rep(idx, `<p class="lead">Everything your channel or Minecraft server needs to get noticed, from scroll-stopping shorts to full-length videos.</p>`, `<p class="lead">Shorts, long-form videos and trailers that get you noticed.</p>`);
idx = rep(idx, `<p>Hooks, captions, sound design and pacing built for TikTok, Shorts and Reels. Three tiers from $5 a video.</p>`, `<p>Edits for TikTok, Shorts and Reels. From $5.</p>`);
idx = rep(idx, `<p>YouTube videos and showcases edited start to finish for retention. Billed by raw footage minute at $0.75.</p>`, `<p>YouTube edits, start to finish. $0.75 per minute.</p>`);
idx = rep(idx, `<p>Cinematic 1–5 minute trailers with animations that make players want to join. From $20.</p>`, `<p>Cinematic 1–5 minute trailers. From $20.</p>`);
idx = rep(idx, `<p>Growth and Scaling packs include full account management. We help run and grow your page, not just edit clips.</p>`, `<p>Full account management to grow your page.</p>`);
idx = rep(idx, `<p class="lead">Tap any clip to play. More examples for every tier are posted in our Discord.</p>`, `<p class="lead">Tap a clip to play. More in our Discord.</p>`);
idx = rep(idx, `<p>AI voiceover included by default. Human voiceover is +$0.60.</p>`, `<p>AI voiceover included. Human +$0.60.</p>`);
idx = rep(idx, `<p>Advanced animations and transitions on top of Tier 01.</p>`, `<p>Animations and transitions on Tier 01.</p>`);
idx = rep(idx, `<p>Full cinematic grade and effects. Our highest short-form tier.</p>`, `<p>Cinematic grade and effects.</p>`);
idx = rep(idx, `<small>Send your footage, get an exact quote before you commit.</small>`, `<small>Exact quote before you commit.</small>`);
idx = rep(idx, `<p class="lead">Add what you need to your cart and check out securely with PayPal or card. Tax is added at checkout. Prices are in USD.</p>`, `<p class="lead">PayPal or card checkout. Tax added at checkout. USD.</p>`);
idx = rep(idx, `<summary>How do I pay, and what happens next?</summary>`, `<summary>How do I pay?</summary>`);
idx = rep(idx, `<p>Most orders are delivered in 1–2 days. Large packs and long-form videos can take a little longer; we'll tell you in your order chat.</p>`, `<p>Most orders take 1–2 days. Large packs may take longer.</p>`);
idx = rep(idx, `<p>Checkout with PayPal or a debit or credit card. Once your payment is confirmed you get an order ID, an invoice, and a chat with your editor where you can send footage links and notes.</p>`, `<p>Pay with PayPal or card. You get an order ID, invoice and editor chat.</p>`);
idx = rep(idx, `<summary>What's the difference between the tiers?</summary>`, `<summary>What are the tiers?</summary>`);
idx = rep(idx, `<p>Tier 1 is a clean cut with captions and sound design. Tier 2 adds advanced animations and transitions. Tier 3 adds a full cinematic grade and effects. Growth and Scaling packs bundle shorts and include account management.</p>`, `<p>Tier 1: clean cut. Tier 2: animations. Tier 3: cinematic effects. Packs add management.</p>`);
idx = rep(idx, `<p>Tier 1 includes AI voiceover by default. Human voiceover is available as an add-on at checkout on supported items.</p>`, `<p>Tier 1 includes AI voiceover. Human voiceover is an add-on.</p>`);
idx = rep(idx, `<p>$0.75 per minute of raw footage you send. Enter the number of minutes at checkout, or message us for an exact quote first.</p>`, `<p>$0.75 per raw minute. Enter minutes at checkout.</p>`);
idx = rep(idx, `<summary>Can I get a custom or bigger project?</summary>`, `<summary>Can I get a custom project?</summary>`);
idx = rep(idx, `<p>Yes. Server trailers start at $20 and are quoted by length and animation. Use the contact form or Discord and we'll reply with a quote.</p>`, `<p>Yes. Trailers start at $20. Contact us for a quote.</p>`);
idx = rep(idx, `<p class="lead">Tell us what you're making, or ask for a quote. We usually reply within a day. The fastest way to reach us is Discord.</p>`, `<p class="lead">Tell us what you need. We reply within a day.</p>`);
idx = rep(idx, `placeholder="Tell us about your server or channel and what you need."`, `placeholder="Tell us about your project."`);
idx = rep(idx, `<p>Join the Discord, drop your footage and get a free sample edit before you commit.</p>`, `<p>Join Discord for a free sample edit.</p>`);
idx = idx.replace("js/app.js?v=6", "js/app.js?v=7");
fs.writeFileSync("index.html", idx);

let app = fs.readFileSync("js/app.js", "utf8");
app = rep(app, `h("small", { text: "Discount applies by itself at 10, 20 and 30 shorts." })`, `h("small", { text: "Auto-applies at 10, 20 and 30 shorts." })`);
app = rep(app, `h("div", { class: "notice", text: "The store is temporarily closed. Please check back soon, or message us on Discord." })`, `h("div", { class: "notice", text: "Store is closed. Check back soon or message us on Discord." })`);
app = rep(app, `h("div", { class: "notice", text: "Online checkout is being set up. You can still order through our Discord." })`, `h("div", { class: "notice", text: "Checkout is being set up. Order on Discord." })`);
app = rep(app, `h("p", { text: "Pick a short, a package or long-form to get started." })`, `h("p", { text: "Add a short, pack or long-form." })`);
fs.writeFileSync("js/app.js", app);

console.log("homepage text trimmed");
