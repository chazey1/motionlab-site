const fs = require("fs");

let idx = fs.readFileSync("index.html", "utf8");
if (!idx.includes('id="navTrack">Track order</a><a href="terms.html">Terms</a>')) {
  idx = idx.replace('    <a href="#work">Work</a><a href="#services">Services</a><a href="#reviews">Reviews</a><a href="#store">Store</a><a href="#faq">FAQ</a><a href="#track" id="navTrack">Track order</a>', '    <a href="#work">Work</a><a href="#services">Services</a><a href="#reviews">Reviews</a><a href="#store">Store</a><a href="#faq">FAQ</a><a href="#track" id="navTrack">Track order</a><a href="terms.html">Terms</a>');
  fs.writeFileSync("index.html", idx);
}

let t = fs.readFileSync("terms.html", "utf8");
if (!t.includes('index.html#track">Track order</a><a href="terms.html" class="on">Terms</a>')) {
  t = t.replace('    <a href="index.html#work">Work</a><a href="index.html#services">Services</a><a href="index.html#reviews">Reviews</a><a href="index.html#store">Store</a><a href="index.html#faq">FAQ</a><a href="index.html#track">Track order</a>', '    <a href="index.html#work">Work</a><a href="index.html#services">Services</a><a href="index.html#reviews">Reviews</a><a href="index.html#store">Store</a><a href="index.html#faq">FAQ</a><a href="index.html#track">Track order</a><a href="terms.html" class="on">Terms</a>');
  fs.writeFileSync("terms.html", t);
}

console.log("nav terms link added");
