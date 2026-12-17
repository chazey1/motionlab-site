const fs = require('fs');
const file = 'js/app.js';
let s = fs.readFileSync(file, 'utf8');

const anchor = "  function prod(sku) { for (var i = 0; i < catalog.length; i++) if (catalog[i].sku === sku) return catalog[i]; return null; }";
const helper = anchor + "\n  var BULK = { t1: { base: 5, voRate: 0.6, bundles: [[10, 45], [20, 85], [30, 130]] }, t2: { base: 7, voRate: 0, bundles: [[10, 65], [20, 125], [30, 185]] } };\n  function bulkShortsPrice(sku, qty) {\n    var b = BULK[sku]; if (!b || qty < 10) return null;\n    var dp = [0];\n    for (var q = 1; q <= qty; q++) {\n      var best = dp[q - 1] + b.base;\n      for (var i = 0; i < b.bundles.length; i++) {\n        var sz = b.bundles[i][0], pr = b.bundles[i][1];\n        if (q >= sz && isFinite(dp[q - sz])) { var c = dp[q - sz] + pr; if (c < best) best = c; }\n      }\n      dp[q] = best;\n    }\n    return dp[qty];\n  }";
if (s.includes(anchor) && !s.includes('var BULK =')) s = s.replace(anchor, helper);

const oldLines = `  function lines() {
    var out = [], subtotal = 0;
    cart.forEach(function (c) {
      var p = prod(c.sku); if (!p) return;
      var vo = !!(c.vo && p.vo > 0), unit = r2(p.price + (vo ? p.vo : 0)), qty = Math.max(1, Math.min(p.max || 100, Math.floor(c.qty) || 1)), line = r2(unit * qty);
      subtotal += line; out.push({ c: c, p: p, vo: vo, unit: unit, qty: qty, line: line });
    });
    subtotal = r2(subtotal);
    var tax = r2(subtotal * rate());
    return { rows: out, subtotal: subtotal, tax: tax, total: r2(subtotal + tax) };
  }`;
const newLines = `  function lines() {
    var out = [], subtotal = 0, discount = 0;
    cart.forEach(function (c) {
      var p = prod(c.sku); if (!p) return;
      var vo = !!(c.vo && p.vo > 0), qty = Math.max(1, Math.min(p.max || 100, Math.floor(c.qty) || 1));
      var baseUnit = r2(p.price + (vo ? p.vo : 0));
      var bulkShorts = bulkShortsPrice(p.sku, qty);
      var unit, line, isBulk = false, saving = 0;
      if (bulkShorts != null) {
        isBulk = true;
        var voCost = vo && BULK[p.sku] ? BULK[p.sku].voRate * qty : 0;
        line = r2(bulkShorts + voCost);
        unit = r2(line / qty);
        var original = r2(baseUnit * qty);
        saving = r2(original - line);
      } else {
        unit = baseUnit;
        line = r2(unit * qty);
      }
      subtotal += line; discount += saving;
      out.push({ c: c, p: p, vo: vo, unit: unit, qty: qty, line: line, bulk: isBulk, saving: saving });
    });
    subtotal = r2(subtotal); discount = r2(discount);
    var tax = r2(subtotal * rate());
    return { rows: out, subtotal: subtotal, tax: tax, total: r2(subtotal + tax), discount: discount };
  }`;
if (s.includes(oldLines)) s = s.replace(oldLines, newLines);

const oldTotals = `  function totalsBlock(L) {
    return h("div", { class: "sums" },
      h("div", {}, h("span", { text: "Subtotal" }), h("span", { text: usd(L.subtotal) })),
      h("div", {}, h("span", { text: "Tax (" + Math.round(rate() * 1000) / 10 + "%)" }), h("span", { text: usd(L.tax) })),
      h("div", { class: "grand" }, h("span", { text: "Total" }), h("span", { text: usd(L.total) })));
  }`;
const newTotals = `  function totalsBlock(L) {
    var els = [];
    els.push(h("div", {}, h("span", { text: "Subtotal" }), h("span", { text: usd(L.subtotal) })));
    if (L.discount && L.discount > 0) els.push(h("div", {}, h("span", { text: "Bulk discount" }), h("span", { text: "-" + usd(L.discount) })));
    els.push(h("div", {}, h("span", { text: "Tax (" + Math.round(rate() * 1000) / 10 + "%)" }), h("span", { text: usd(L.tax) })));
    els.push(h("div", { class: "grand" }, h("span", { text: "Total" }), h("span", { text: usd(L.total) })));
    return h("div", { class: "sums" }, els);
  }`;
if (s.includes(oldTotals)) s = s.replace(oldTotals, newTotals);

const oldSmall = `        var small = h("small", { text: (isLong ? r.qty + " min × " : usd(r.unit) + " × ") + (isLong ? usd(r.unit) : r.qty) });`;
const newSmall = `        var smallText = isLong ? (r.qty + " min × " + usd(r.unit)) : (usd(r.unit) + " × " + r.qty + (r.bulk ? " · bulk price" : ""));
        var small = h("small", { text: smallText });`;
if (s.includes(oldSmall)) s = s.replace(oldSmall, newSmall);

const oldPtsLoop = `      var pts = h("ul"); (p.points || []).forEach(function (t) { pts.appendChild(h("li", { text: t })); });`;
const newPtsLoop = `      var pts = h("ul"); (p.points || []).forEach(function (t) { pts.appendChild(h("li", { text: t })); });
      if (p.sku === "t1" || p.sku === "t2") pts.appendChild(h("li", { text: "Bulk discount at 10, 20 and 30 shorts" }));`;
if (s.includes(oldPtsLoop)) s = s.replace(oldPtsLoop, newPtsLoop);

const oldPrice = `        h("div", { class: "price" }, usd(p.price), h("small", { text: p.per || "/ pack" }))`;
const newPrice = `        h("div", { class: "price" }, usd(p.price), h("small", { text: p.per || "/ pack" }), (p.sku === "t1" || p.sku === "t2") ? h("small", { text: p.sku === "t1" ? "Bulk: 10 for $45 · 20 for $85 · 30 for $130" : "Bulk: 10 for $65 · 20 for $125 · 30 for $185", style: "display:block;margin-top:4px;font-size:12px;color:var(--mute)" }) : null)`;
if (s.includes(oldPrice)) s = s.replace(oldPrice, newPrice);

const oldNoticeEnd = `    else if (!config.paypal) $("#notice").appendChild(h("div", { class: "notice", text: "Online checkout is being set up. You can still order through our Discord." }));`;
const newNoticeEnd = `    else if (!config.paypal) $("#notice").appendChild(h("div", { class: "notice", text: "Online checkout is being set up. You can still order through our Discord." }));
    $("#notice").appendChild(h("div", { class: "notice", text: "Bulk discount: Tier One and Tier Two shorts drop in price at 10, 20 and 30 shorts. Applied automatically in your cart." }));`;
if (s.includes(oldNoticeEnd)) s = s.replace(oldNoticeEnd, newNoticeEnd);

fs.writeFileSync(file, s);
console.log('done');
