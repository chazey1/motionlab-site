const fs = require("fs");
function read(p) { return fs.readFileSync(p, "utf8"); }
function write(p, s) { fs.writeFileSync(p, s); }

let a = read("js/app.js");
const oldSeq = `    sizePromoBorder();
    if (window.ResizeObserver) new ResizeObserver(sizePromoBorder).observe(promo);
    else window.addEventListener("resize", sizePromoBorder);
    promo.insertBefore(bsv, promo.firstChild);
    $("#notice").appendChild(promo);`;
const newSeq = `    promo.insertBefore(bsv, promo.firstChild);
    $("#notice").appendChild(promo);
    sizePromoBorder();
    if (window.ResizeObserver) new ResizeObserver(sizePromoBorder).observe(promo);
    else window.addEventListener("resize", sizePromoBorder);`;
if (a.includes(oldSeq)) {
  a = a.replace(oldSeq, newSeq);
  write("js/app.js", a);
}

let c = read("css/styles.css");
const marker = "/* bulk promo svg size */";
if (!c.includes(marker)) {
  c += `\n${marker}\n.bulk-promo .bp-border rect{width:calc(100% - 3px);height:calc(100% - 3px);animation:promoMarch .7s linear infinite}\n@media (prefers-reduced-motion:reduce){.bulk-promo .bp-border rect{animation:none}}\n`;
  write("css/styles.css", c);
}

let idx = read("index.html");
idx = idx.replace("css/styles.css?v=3", "css/styles.css?v=4").replace("js/app.js?v=4", "js/app.js?v=5");
write("index.html", idx);

console.log("promo border sizing fixed");
