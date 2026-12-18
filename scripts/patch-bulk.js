const fs = require("fs");

let css = fs.readFileSync("css/styles.css", "utf8");
const marker = "/* scale and scroll lock */";
if (!css.includes(marker)) {
  css += `\n${marker}\n` +
`html{overflow-x:clip}\n` +
`html,body{max-width:100%}\n` +
`.panel>.wrap{width:100%;max-width:1120px;margin-inline:auto}\n` +
`@media(max-width:1100px){\n` +
`  #services .grid4{grid-template-columns:repeat(2,1fr)}\n` +
`}\n` +
`@media(max-width:620px){\n` +
`  .panel>.wrap{width:100%}\n` +
`  #store .chips2{flex-wrap:wrap;overflow-x:visible;margin-inline:0;padding:4px 0 10px;min-width:0}\n` +
`  #store .bar{overflow:visible}\n` +
`}\n`;
  fs.writeFileSync("css/styles.css", css);
}

let idx = fs.readFileSync("index.html", "utf8").replace("css/styles.css?v=7", "css/styles.css?v=8");
fs.writeFileSync("index.html", idx);

let terms = fs.readFileSync("terms.html", "utf8").replace("css/styles.css?v=7", "css/styles.css?v=8");
fs.writeFileSync("terms.html", terms);

console.log("scale and scroll lock added");
