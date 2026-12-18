const fs = require("fs");

function read(p) { return fs.readFileSync(p, "utf8"); }
function write(p, s) { fs.writeFileSync(p, s); }

// 1) Add an SVG marching-dots border to the promo banner.
let a = read("js/app.js");
if (!a.includes("bp-border")) {
  const oldAppend = '    $("#notice").appendChild(promo);';
  const newAppend = `    var svgNS = "http://www.w3.org/2000/svg";
    var bsv = document.createElementNS(svgNS, "svg");
    bsv.setAttribute("class", "bp-border");
    bsv.setAttribute("aria-hidden", "true");
    var brect = document.createElementNS(svgNS, "rect");
    brect.setAttribute("x", "1.5");
    brect.setAttribute("y", "1.5");
    brect.setAttribute("rx", "14");
    brect.setAttribute("ry", "14");
    brect.setAttribute("fill", "none");
    brect.setAttribute("stroke", "currentColor");
    brect.setAttribute("stroke-width", "3");
    brect.setAttribute("stroke-linecap", "round");
    brect.setAttribute("stroke-dasharray", "0.1 9");
    bsv.appendChild(brect);
    function sizePromoBorder() {
      var w = promo.clientWidth, h = promo.clientHeight;
      brect.setAttribute("width", Math.max(0, w - 3));
      brect.setAttribute("height", Math.max(0, h - 3));
    }
    sizePromoBorder();
    if (window.ResizeObserver) new ResizeObserver(sizePromoBorder).observe(promo);
    else window.addEventListener("resize", sizePromoBorder);
    promo.insertBefore(bsv, promo.firstChild);
    $("#notice").appendChild(promo);`;
  if (a.includes(oldAppend)) {
    a = a.replace(oldAppend, newAppend);
    write("js/app.js", a);
  }
}

// 2) CSS for the always-visible marching dots.
let c = read("css/styles.css");
const marker = "/* bulk promo marching dots */";
if (!c.includes(marker)) {
  c += `\n${marker}\n.bulk-promo::before{display:none}\n.bulk-promo .bp-border{position:absolute;inset:0;width:100%;height:100%;color:var(--red);pointer-events:none;z-index:1;overflow:visible}\n.bulk-promo .bp-border rect{animation:promoMarch .7s linear infinite}\n@keyframes promoMarch{to{stroke-dashoffset:-9.1}}\n@media (prefers-reduced-motion:reduce){.bulk-promo .bp-border rect{animation:none}}\n`;
  write("css/styles.css", c);
}

// 3) Change 2-3 day turnaround to 1-2 days everywhere.
const files = ["index.html", "js/app.js", "motionlab-site-code/index.html", "motionlab-site-code/js/app.js"];
for (const f of files) {
  if (!fs.existsSync(f)) continue;
  let s = read(f);
  s = s.replace(/2–3/g, "1–2").replace(/2-3/g, "1–2");
  write(f, s);
}

// 4) Bump asset versions so browsers load the new files.
let idx = read("index.html");
idx = idx.replace("css/styles.css?v=2", "css/styles.css?v=3").replace("js/app.js?v=3", "js/app.js?v=4");
write("index.html", idx);

console.log("promo border and turnaround updated");
