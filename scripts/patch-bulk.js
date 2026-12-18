const fs = require("fs");

let css = fs.readFileSync("css/styles.css", "utf8");
const marker = "/* phone service columns */";
if (!css.includes(marker)) {
  css += `\n${marker}\n@media(max-width:620px){\n  #services .grid4{grid-template-columns:1fr}\n}\n`;
  fs.writeFileSync("css/styles.css", css);
}

let idx = fs.readFileSync("index.html", "utf8").replace("css/styles.css?v=8", "css/styles.css?v=9");
fs.writeFileSync("index.html", idx);

let terms = fs.readFileSync("terms.html", "utf8").replace("css/styles.css?v=8", "css/styles.css?v=9");
fs.writeFileSync("terms.html", terms);

console.log("phone service columns fixed");
