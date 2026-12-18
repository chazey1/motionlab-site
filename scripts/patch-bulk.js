const fs = require("fs");

const cssFile = "css/styles.css";
let c = fs.readFileSync(cssFile, "utf8");
const marker = "/* bulk promo moving dots */";
if (!c.includes(marker)) {
  c += `\n${marker}\n.bulk-promo::before{background-image:radial-gradient(circle,var(--red) 0 1.4px,transparent 1.6px);background-size:9px 9px;background-repeat:repeat;animation:promoDotsMove .7s linear infinite}\n@keyframes promoDotsMove{to{background-position:9px 9px}}\n@media (prefers-reduced-motion:reduce){.bulk-promo::before{animation:none}}\n`;
  fs.writeFileSync(cssFile, c);
}

const htmlFile = "index.html";
let h = fs.readFileSync(htmlFile, "utf8");
h = h.replace('href="css/styles.css"', 'href="css/styles.css?v=2"');
h = h.replace('src="js/app.js"', 'src="js/app.js?v=3"');
fs.writeFileSync(htmlFile, h);

console.log("moving dots updated");
