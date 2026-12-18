const fs = require("fs");

let css = fs.readFileSync("css/styles.css", "utf8");
const marker = "/* panel polish */";
if (!css.includes(marker)) {
  css += `\n${marker}\n` +
`#store .prod{overflow:visible}\n` +
`#store .prod::before{border-radius:26px 26px 0 0}\n` +
`.no-js .panel.rv{opacity:1;transform:none;clip-path:none}\n`;
  fs.writeFileSync("css/styles.css", css);
}

let idx = fs.readFileSync("index.html", "utf8").replace("css/styles.css?v=6", "css/styles.css?v=7");
fs.writeFileSync("index.html", idx);

let terms = fs.readFileSync("terms.html", "utf8").replace("css/styles.css?v=6", "css/styles.css?v=7");
fs.writeFileSync("terms.html", terms);

console.log("panel polish added");
