const fs = require("fs");

const cssFile = "css/styles.css";
let c = fs.readFileSync(cssFile, "utf8");
const marker = "/* bulk promo animated border */";
if (!c.includes(marker)) {
  c += `\n${marker}\n.bulk-promo{border:0;isolation:isolate}\n.bulk-promo::before{content:"";position:absolute;inset:0;padding:2.5px;border-radius:inherit;background:repeating-linear-gradient(45deg,var(--red) 0 7px,transparent 7px 14px);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:promoDots .8s linear infinite;pointer-events:none;z-index:1}\n.bulk-promo::after{z-index:2}\n.bulk-promo > *{position:relative;z-index:3}\n@keyframes promoDots{to{background-position:14px 14px}}\n@media (prefers-reduced-motion:reduce){.bulk-promo::before{animation:none}}\n`;
  fs.writeFileSync(cssFile, c);
}

console.log("animated border updated");
