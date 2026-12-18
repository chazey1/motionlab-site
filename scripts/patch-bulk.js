const fs = require("fs");

let css = fs.readFileSync("css/styles.css", "utf8");
const marker = "/* small screen nav fix */";
if (!css.includes(marker)) {
  css += `\n${marker}\n@media(max-width:380px){\n  .nav{gap:4px;padding:6px 6px 6px 8px}\n  .brand{gap:5px}\n  .brand-mark{width:24px;height:22px}\n  .brand-word{--h:11px}\n  .iconbtn{width:34px;height:34px;border-radius:10px}\n  .iconbtn svg{width:17px;height:17px}\n  .count{min-width:18px;height:18px;font-size:10px;top:-6px;right:-6px}\n}\n`;
  fs.writeFileSync("css/styles.css", css);
}

let idx = fs.readFileSync("index.html", "utf8").replace("css/styles.css?v=5", "css/styles.css?v=6");
fs.writeFileSync("index.html", idx);

let terms = fs.readFileSync("terms.html", "utf8").replace("css/styles.css?v=5", "css/styles.css?v=6");
fs.writeFileSync("terms.html", terms);

console.log("small nav fix added");
