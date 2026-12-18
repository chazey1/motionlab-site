const fs = require("fs");
const file = "js/app.js";
let s = fs.readFileSync(file, "utf8");

const badTotals = 'return h("div", { class: "sums" }, els);';
const goodTotals = 'return h.apply(null, ["div", { class: "sums" }].concat(els));';
if (s.includes(badTotals)) s = s.replace(badTotals, goodTotals);

const dupNotice = `    $("#notice").appendChild(h("div", { class: "notice", text: "Bulk discount: Tier One and Tier Two shorts drop in price at 10, 20 and 30 shorts. Applied automatically in your cart." }));
    $("#notice").appendChild(h("div", { class: "notice", text: "Bulk discount: Tier One and Tier Two shorts drop in price at 10, 20 and 30 shorts. Applied automatically in your cart." }));`;
const oneNotice = `    $("#notice").appendChild(h("div", { class: "notice", text: "Bulk discount: Tier One and Tier Two shorts drop in price at 10, 20 and 30 shorts. Applied automatically in your cart." }));`;
if (s.includes(dupNotice)) s = s.replace(dupNotice, oneNotice);

const dupPts = `      if (p.sku === "t1" || p.sku === "t2") pts.appendChild(h("li", { text: "Bulk discount at 10, 20 and 30 shorts" }));
      if (p.sku === "t1" || p.sku === "t2") pts.appendChild(h("li", { text: "Bulk discount at 10, 20 and 30 shorts" }));`;
const onePts = `      if (p.sku === "t1" || p.sku === "t2") pts.appendChild(h("li", { text: "Bulk discount at 10, 20 and 30 shorts" }));`;
if (s.includes(dupPts)) s = s.replace(dupPts, onePts);

fs.writeFileSync(file, s);
console.log("fixed checkout");
