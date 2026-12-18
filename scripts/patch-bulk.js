const fs = require("fs");

let css = fs.readFileSync("css/styles.css", "utf8");
function cut(s, start, end) {
  const a = s.indexOf(start);
  if (a < 0) return s;
  const b = s.indexOf(end, a);
  if (b < 0) return s;
  return s.slice(0, a) + s.slice(b);
}
css = cut(css, "/* modern curved panels */", "/* small screen nav fix */");
css = cut(css, "/* panel polish */", "/* scale and scroll lock */");
css = css.replace("\n.panel>.wrap{width:100%;max-width:1120px;margin-inline:auto}", "");
css = css.replace("\n  .panel>.wrap{width:100%}", "");
fs.writeFileSync("css/styles.css", css);

let idx = fs.readFileSync("index.html", "utf8");
idx = idx.replace('<section id="services" class="panel rv">', '<section id="services">');
idx = idx.replace('<section id="work" class="panel rv">', '<section id="work" style="padding-top:20px">');
idx = idx.replace('<section id="reviews" class="reviews panel rv">', '<section id="reviews" class="reviews">');
idx = idx.replace('<section id="store" class="panel rv">', '<section id="store">');
idx = idx.replace('<section id="faq" class="panel rv">', '<section id="faq" style="padding-top:20px">');
idx = idx.replace('<section id="contact" class="contact panel rv">', '<section id="contact" class="contact" style="padding-top:20px">');
idx = idx.replace("css/styles.css?v=9", "css/styles.css?v=10");
fs.writeFileSync("index.html", idx);

let terms = fs.readFileSync("terms.html", "utf8").replace("css/styles.css?v=9", "css/styles.css?v=10");
fs.writeFileSync("terms.html", terms);

console.log("section boxes removed");
