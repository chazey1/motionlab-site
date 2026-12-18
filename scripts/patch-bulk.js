const fs = require("fs");
function rep(s, old, nw) { return s.includes(old) ? s.replace(old, nw) : s; }

let idx = fs.readFileSync("index.html", "utf8");
idx = rep(idx, `<section id="services">`, `<section id="services" class="panel rv">`);
idx = rep(idx, `<section id="work" style="padding-top:20px">`, `<section id="work" class="panel rv">`);
idx = rep(idx, `<section id="reviews" class="reviews">`, `<section id="reviews" class="reviews panel rv">`);
idx = rep(idx, `<section id="store">`, `<section id="store" class="panel rv">`);
idx = rep(idx, `<section id="faq" style="padding-top:20px">`, `<section id="faq" class="panel rv">`);
idx = rep(idx, `<section id="contact" class="contact" style="padding-top:20px">`, `<section id="contact" class="contact panel rv">`);
idx = rep(idx, `<p class="lead">PayPal or card checkout. Tax added at checkout. USD.</p>`, `<p class="lead">PayPal or card checkout. Tax added at checkout.</p>`);
idx = idx.replace("css/styles.css?v=4", "css/styles.css?v=5");
fs.writeFileSync("index.html", idx);

let terms = fs.readFileSync("terms.html", "utf8");
terms = terms.replace("css/styles.css?v=4", "css/styles.css?v=5");
fs.writeFileSync("terms.html", terms);

let css = fs.readFileSync("css/styles.css", "utf8");
const marker = "/* modern curved panels */";
if (!css.includes(marker)) {
  css += `\n${marker}\n` +
`.panel{--panel-pad:clamp(48px,6vw,84px);position:relative;width:min(1240px,calc(100% - 28px));margin:clamp(18px,2.4vw,30px) auto;padding:var(--panel-pad) clamp(18px,4vw,48px);border:2.5px solid var(--bd);border-radius:clamp(30px,4.5vw,56px);background:var(--surface);box-shadow:0 8px 0 var(--sh);overflow:hidden;isolation:isolate;transition:opacity .7s ease,transform .8s cubic-bezier(.2,.75,.2,1),clip-path .9s cubic-bezier(.2,.75,.2,1)}\n` +
`.panel.rv{opacity:0;transform:translateY(38px) scale(.985);clip-path:inset(7% 4% round clamp(30px,4.5vw,56px))}\n` +
`.panel.rv.in{opacity:1;transform:none;clip-path:inset(0 0 round clamp(30px,4.5vw,56px))}\n` +
`.panel>.wrap{position:relative;z-index:2}\n` +
`.panel::before{content:"";position:absolute;z-index:0;pointer-events:none;width:min(540px,72vw);aspect-ratio:1;border-radius:50%;top:-30%;right:-14%;background:radial-gradient(circle,rgba(225,29,46,.16),transparent 68%);transform:scale(.55);opacity:0;transition:transform 1.1s cubic-bezier(.2,.75,.2,1),opacity .9s ease}\n` +
`.panel.rv.in::before{transform:scale(1);opacity:1}\n` +
`.panel::after{content:"";position:absolute;z-index:0;pointer-events:none;left:-10%;bottom:-45%;width:60%;aspect-ratio:1;border-radius:50%;border:2.5px dashed color-mix(in srgb,var(--red) 28%,transparent);opacity:.55;transform:rotate(-12deg)}\n` +
`#services{background:linear-gradient(180deg,var(--surface),var(--bg) 72%)}\n` +
`#work{background:var(--bg)}\n` +
`#reviews{background:linear-gradient(180deg,var(--bg2),var(--surface) 72%)}\n` +
`#store{background:linear-gradient(180deg,var(--surface),var(--bg2) 75%)}\n` +
`#faq{background:var(--bg)}\n` +
`#contact{background:linear-gradient(180deg,var(--surface),var(--bg2))}\n` +
`.panel .head{margin-bottom:clamp(30px,4vw,48px)}\n` +
`.panel .head .tag{border-radius:999px;padding:8px 14px}\n` +
`.panel .lead{max-width:580px}\n` +
`#services .grid4{gap:18px;counter-reset:svc}\n` +
`#services .svc{counter-increment:svc;padding:26px 22px 24px;border-radius:24px;background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--bg2) 70%,var(--surface)));box-shadow:0 6px 0 var(--sh);overflow:hidden;transition:transform .3s cubic-bezier(.2,.75,.2,1),box-shadow .3s ease,border-color .3s ease}\n` +
`#services .svc::before{content:"";position:absolute;width:150px;height:150px;border-radius:50%;right:-60px;top:-60px;background:radial-gradient(circle,rgba(225,29,46,.2),transparent 70%);transition:transform .45s ease;pointer-events:none}\n` +
`#services .svc:hover::before{transform:scale(1.3)}\n` +
`#services .svc::after{content:"0" counter(svc);position:absolute;top:18px;right:20px;font:700 12px var(--mono);letter-spacing:.1em;color:var(--mute);opacity:.65}\n` +
`#services .svc .ic{width:54px;height:54px;border-radius:17px;background:linear-gradient(135deg,var(--red),var(--red-hi));box-shadow:0 4px 0 var(--btn-bd);margin-bottom:20px}\n` +
`#services .svc h3{font-size:clamp(18px,1.7vw,22px);letter-spacing:.01em;margin-bottom:8px}\n` +
`#services .svc p{font-size:14.5px;line-height:1.55;margin-bottom:18px}\n` +
`#services .svc a{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;padding:8px 12px;border-radius:999px;background:color-mix(in srgb,var(--red) 10%,var(--surface));border:2px solid color-mix(in srgb,var(--red) 25%,var(--bd));transition:background .2s,transform .2s}\n` +
`#services .svc a:hover{background:var(--red);color:#fff;text-decoration:none;transform:translateY(-2px)}\n` +
`#work .tabs{border-radius:999px;padding:6px;background:var(--surface);box-shadow:0 4px 0 var(--sh);gap:4px}\n` +
`#work .tabs button{border-radius:999px;padding:10px 20px}\n` +
`#work .tier{padding:clamp(18px,2.2vw,28px);border:2.5px solid var(--bd);border-radius:clamp(24px,3vw,34px);background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--bg2) 55%,var(--surface)));box-shadow:0 6px 0 var(--sh);position:relative;overflow:hidden;margin-bottom:28px}\n` +
`#work .tier::before{content:"";position:absolute;left:0;top:0;bottom:0;width:7px;background:linear-gradient(180deg,var(--red),var(--red-hi));border-right:2px solid var(--btn-bd)}\n` +
`#work .tier h3 em{border-radius:999px;background:var(--surface);box-shadow:0 2px 0 var(--sh)}\n` +
`#work .vcard{border-radius:26px;box-shadow:0 6px 0 var(--sh)}\n` +
`#work .vcard .vtag{border-radius:999px}\n` +
`#work .rate{border-radius:26px;background:linear-gradient(120deg,var(--surface),color-mix(in srgb,var(--red) 9%,var(--surface)));box-shadow:0 6px 0 var(--sh);position:relative;overflow:hidden}\n` +
`#work .rate::before{content:"";position:absolute;right:-40px;top:-70px;width:190px;height:190px;border-radius:50%;border:2.5px dashed rgba(225,29,46,.25)}\n` +
`#reviews .score{background:var(--surface);border:2.5px solid var(--bd);border-radius:999px;padding:12px 22px;width:fit-content;margin:0 auto 26px;box-shadow:0 4px 0 var(--sh)}\n` +
`#reviews .score .n{font-size:34px}\n` +
`#reviews .rgrid{gap:18px;padding:8px 6px 22px}\n` +
`#reviews .rev{border-radius:26px;background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--bg2) 50%,var(--surface)));box-shadow:0 6px 0 var(--sh);position:relative}\n` +
`#reviews .rev::before{content:"\\201C";position:absolute;top:38px;right:18px;font:800 84px/1 var(--display);color:var(--red);opacity:.12;pointer-events:none}\n` +
`#reviews .revbar{background:linear-gradient(90deg,var(--red),var(--red-hi))}\n` +
`#reviews .revin{position:relative;z-index:1;padding:20px 20px 22px}\n` +
`#reviews .rbar{border-radius:999px}\n` +
`#store .bar{background:color-mix(in srgb,var(--surface) 80%,transparent);border:2.5px solid var(--bd);border-radius:20px;padding:12px;box-shadow:0 4px 0 var(--sh)}\n` +
`#store .chip{border-radius:999px}\n` +
`#store .pgrid{gap:20px}\n` +
`#store .prod{border-radius:26px;background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--bg2) 55%,var(--surface)));box-shadow:0 6px 0 var(--sh);overflow:hidden}\n` +
`#store .prod::before{content:"";position:absolute;inset:0 0 auto 0;height:5px;background:linear-gradient(90deg,var(--red),var(--red-hi),var(--red));opacity:.85}\n` +
`#store .prod.hot{box-shadow:0 6px 0 var(--red)}\n` +
`#store .prod .ribbon{border-radius:999px}\n` +
`#store .prod .price{min-height:0;margin-bottom:14px}\n` +
`#store .prod ul{font-size:14px}\n` +
`#store .prod .btn{border-radius:12px}\n` +
`#store .bulk-promo{border-radius:22px;box-shadow:0 5px 0 var(--sh)}\n` +
`#faq .faq{max-width:860px;gap:12px}\n` +
`#faq details{border-radius:20px;background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--bg2) 45%,var(--surface)));box-shadow:0 4px 0 var(--sh);overflow:hidden;transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}\n` +
`#faq details[open]{border-color:var(--red);box-shadow:0 6px 0 var(--sh);transform:translateY(-2px)}\n` +
`#faq summary{padding:18px 22px;font-size:clamp(16px,1.8vw,18px)}\n` +
`#faq summary::after{border-radius:999px;width:30px;height:30px;background:var(--red);box-shadow:0 2px 0 var(--btn-bd);transition:transform .3s cubic-bezier(.2,.75,.2,1)}\n` +
`#faq details[open] summary::after{transform:rotate(180deg)}\n` +
`#faq details p{padding:0 22px 20px;font-size:15px;animation:faqOpen .35s ease both}\n` +
`@keyframes faqOpen{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}\n` +
`#contact .wrap{gap:clamp(24px,4vw,48px);align-items:center}\n` +
`#contact h2{font-size:clamp(30px,4.2vw,48px)}\n` +
`#contact .lead{max-width:420px}\n` +
`#contact .card{border-radius:26px;background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--bg2) 45%,var(--surface)));box-shadow:0 6px 0 var(--sh)}\n` +
`#contact form{padding:clamp(20px,3vw,30px)}\n` +
`#contact .field input,#contact .field select,#contact .field textarea{border-radius:14px}\n` +
`@media(max-width:980px){\n` +
`  .panel{width:calc(100% - 20px);padding:clamp(42px,6vw,64px) clamp(16px,3vw,28px);border-radius:34px}\n` +
`  #services .grid4{grid-template-columns:repeat(2,1fr)}\n` +
`}\n` +
`@media(max-width:820px){\n` +
`  .panel{--panel-pad:clamp(38px,6vw,58px)}\n` +
`  #services .grid4{grid-template-columns:repeat(2,1fr)}\n` +
`}\n` +
`@media(max-width:620px){\n` +
`  .panel{width:calc(100% - 16px);margin:12px auto;padding:38px 14px;border-radius:26px;box-shadow:0 5px 0 var(--sh)}\n` +
`  #services .grid4{grid-template-columns:1fr;gap:14px}\n` +
`  #services .svc{padding:22px 18px}\n` +
`  #work .tier{padding:18px 14px}\n` +
`  #work .vgrid .vcard{width:calc(50% - 8px)}\n` +
`  #store .bar{padding:10px;margin-inline:0}\n` +
`  #store .chips2{margin-inline:-10px;padding-inline:10px}\n` +
`  #store .prod{padding:22px 16px 16px}\n` +
`  #faq summary{padding:16px 16px}\n` +
`  #faq details p{padding:0 16px 16px}\n` +
`  #contact .card{border-radius:20px}\n` +
`  #reviews .score{padding:10px 16px}\n` +
`  #reviews .rev{flex-basis:min(280px,84vw)}\n` +
`}\n` +
`@media(max-width:380px){\n` +
`  #services .grid4{grid-template-columns:1fr}\n` +
`  #work .vgrid .vcard{width:100%}\n` +
`}\n` +
`@media(hover:none){\n` +
`  #services .svc:hover,#services .svc.rv.in:hover,#services .svc a:hover{transform:none}\n` +
`  #faq details[open]{transform:none}\n` +
`}\n` +
`@media(prefers-reduced-motion:reduce){\n` +
`  .panel.rv{opacity:1!important;transform:none!important;clip-path:none!important}\n` +
`  .panel::before{transform:none!important;opacity:1!important}\n` +
`  #faq details p{animation:none}\n` +
`}\n`;
  fs.writeFileSync("css/styles.css", css);
}

console.log("modern curved panels added");
