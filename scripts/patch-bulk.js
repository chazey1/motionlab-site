const fs = require("fs");

const terms = `<!DOCTYPE html>
<html lang="en" data-theme="light" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#e11d2e">
<meta name="description" content="MotionLab Terms of Service: delivery, payment, refunds, revisions, client responsibilities, content restrictions, portfolio rights and chargebacks.">
<meta property="og:title" content="MotionLab · Terms of Service">
<meta property="og:description" content="The rules for ordering edits from MotionLab.">
<meta property="og:type" content="website">
<link rel="icon" type="image/png" href="assets/logo-nav-mark-outlined.png?v=4">
<link rel="apple-touch-icon" href="assets/logo-nav-mark-outlined.png?v=4">
<link rel="manifest" href="site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<title>Terms of Service · MotionLab</title>
<link rel="stylesheet" href="css/styles.css?v=4">
<link rel="stylesheet" href="css/responsive-fix.css?v=1">
<script>
(function(){var d=document.documentElement;d.className="";try{var t=localStorage.getItem("ml_theme");d.setAttribute("data-theme",t==="dark"?"dark":"light")}catch(e){}})();
</script>
<style>
.legal{padding-top:140px}
.legal .card{padding:clamp(22px,4vw,44px);max-width:880px;margin:0 auto}
.legal .card h2{font:800 clamp(22px,3vw,30px) var(--display);margin:34px 0 10px}
.legal .card h2:first-child{margin-top:0}
.legal .card p,.legal .card li{color:var(--mute);font-size:16px;line-height:1.65}
.legal .card p{margin:0 0 10px}
.legal .card ul{margin:8px 0 0;padding-left:22px;display:grid;gap:8px}
.legal .agree{margin-top:34px;padding:18px 20px;border:2.5px solid var(--bd);border-radius:14px;background:var(--bg);color:var(--ink);font-weight:700}
@media (max-width:640px){.legal{padding-top:110px}}
</style>
</head>
<body>

<header class="nav" id="nav">
  <a class="brand" href="index.html" aria-label="MotionLab home"><i class="brand-mark" aria-hidden="true"></i><span class="brand-word" aria-hidden="true"><i class="bw-m"></i><i class="bw-l"></i></span></a>
  <nav class="links" id="links" aria-label="Main">
    <a href="index.html#work">Work</a><a href="index.html#services">Services</a><a href="index.html#reviews">Reviews</a><a href="index.html#store">Store</a><a href="index.html#faq">FAQ</a><a href="index.html#track">Track order</a>
  </nav>
  <button class="iconbtn" id="theme" type="button" aria-label="Switch light/dark theme">
    <svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
    <svg class="moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
  </button>
  <a class="btn sm" href="https://discord.gg/motionlab" target="_blank" rel="noopener">Join Discord</a>
  <button class="iconbtn burger" id="burger" type="button" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
</header>

<main id="top">
<section class="legal">
  <div class="wrap">
    <div class="head">
      <span class="tag">Legal</span>
      <h2 class="title">Terms of Service</h2>
      <p class="lead">At MotionLab, we strive to provide a smooth and professional experience for every client. These Terms of Service are in place to ensure transparency, protect both parties, and maintain the quality of our work.</p>
    </div>
    <div class="card">
      <h2>Delivery</h2>
      <ul>
        <li>Delivery times are estimates and may vary depending on workload, project complexity, and revision requests.</li>
        <li>Delays caused by a lack of client response are not the responsibility of MotionLab.</li>
      </ul>

      <h2>Payment</h2>
      <ul>
        <li>Full payment is required before work begins unless otherwise agreed upon by MotionLab staff.</li>
        <li>Failure to complete payment will result in the order not being processed.</li>
      </ul>

      <h2>Refund Policy</h2>
      <ul>
        <li>Refunds are not available once work has started.</li>
        <li>Completed orders are non-refundable.</li>
      </ul>

      <h2>Revisions</h2>
      <ul>
        <li>Each short comes with one revision but the request must be provided within a day after delivery.</li>
      </ul>

      <h2>Client Responsibilities</h2>
      <ul>
        <li>Clients must provide all details, instructions, references, and specific elements they want included in the video before work begins.</li>
        <li>Any additional details or requests submitted after the editing process has started may not be incorporated into the final product and are not guaranteed to be accommodated.</li>
      </ul>

      <h2>Content Restrictions</h2>
      <ul>
        <li>MotionLab reserves the right to reject any project involving illegal, offensive, or prohibited content.</li>
        <li>Any violation of Discord's Terms of Service will result in immediate cancellation of the order.</li>
      </ul>

      <h2>Portfolio Rights</h2>
      <ul>
        <li>MotionLab may showcase completed work in its portfolio and promotional materials.</li>
        <li>Clients requesting confidentiality must inform us before the project starts.</li>
      </ul>

      <h2>Chargebacks</h2>
      <ul>
        <li>Filing a chargeback after receiving the delivered product will result in a permanent blacklist from MotionLab.</li>
      </ul>

      <h2>Changes to Terms</h2>
      <ul>
        <li>MotionLab reserves the right to update or modify these Terms of Service at any time without prior notice.</li>
      </ul>

      <h2>Agreement</h2>
      <div class="agree">By ordering from MotionLab, you confirm that you have read, understood, and agreed to these Terms of Service.</div>
    </div>
  </div>
</section>
</main>

<footer>
  <div class="wrap">
    <a class="brand" href="index.html" style="margin:0"><i class="brand-mark" aria-hidden="true"></i><span class="brand-word" aria-hidden="true"><i class="bw-m"></i><i class="bw-l"></i></span></a>
    <nav aria-label="Footer"><a href="index.html#work">Work</a><a href="index.html#services">Services</a><a href="index.html#store">Store</a><a href="index.html#faq">FAQ</a><a href="index.html#track">Track order</a><a href="terms.html">Terms</a><a href="https://discord.gg/motionlab" target="_blank" rel="noopener">Discord</a></nav>
    <small>© 2026 MOTIONLAB · MOTION-LAB.IN</small>
  </div>
</footer>

<script>
(function(){
  var d=document.documentElement;
  var th=document.getElementById("theme");
  if(th) th.addEventListener("click",function(){var n=d.getAttribute("data-theme")==="light"?"dark":"light";d.setAttribute("data-theme",n);try{localStorage.setItem("ml_theme",n)}catch(e){}});
  var b=document.getElementById("burger");
  if(b) b.addEventListener("click",function(){var on=document.body.classList.toggle("menu");b.setAttribute("aria-expanded",on?"true":"false")});
})();
</script>
</body>
</html>
`;

fs.writeFileSync("terms.html", terms);

let idx = fs.readFileSync("index.html", "utf8");
const oldNav = '<nav aria-label="Footer"><a href="#work">Work</a><a href="#services">Services</a><a href="#store">Store</a><a href="#faq">FAQ</a><a href="#track" id="footTrack">Track order</a><a href="https://discord.gg/motionlab" target="_blank" rel="noopener">Discord</a></nav>';
const newNav = '<nav aria-label="Footer"><a href="#work">Work</a><a href="#services">Services</a><a href="#store">Store</a><a href="#faq">FAQ</a><a href="#track" id="footTrack">Track order</a><a href="terms.html">Terms</a><a href="https://discord.gg/motionlab" target="_blank" rel="noopener">Discord</a></nav>';
if (idx.includes(oldNav)) {
  idx = idx.replace(oldNav, newNav);
  fs.writeFileSync("index.html", idx);
}

let app = fs.readFileSync("js/app.js", "utf8");
const oldFine = '      body.appendChild(h("p", { class: "fine", text: "Payments are processed by PayPal. We never see your card details." }));';
const newFine = '      body.appendChild(h("p", { class: "fine", text: "Payments are processed by PayPal. We never see your card details." }));\n      body.appendChild(h("p", { class: "fine" }, "By ordering you agree to our ", h("a", { href: "terms.html", target: "_blank", rel: "noopener", text: "Terms of Service" }), "."));';
if (app.includes(oldFine) && !app.includes("By ordering you agree to our")) {
  app = app.replace(oldFine, newFine);
  fs.writeFileSync("js/app.js", app);
}

idx = idx.replace("js/app.js?v=5", "js/app.js?v=6");
fs.writeFileSync("index.html", idx);

console.log("terms page added");
