import fs from "node:fs";

function replace(path, pairs) {
  let s = fs.readFileSync(path, "utf8");
  for (const [a, b] of pairs) {
    if (!s.includes(a)) throw new Error(`pattern not found in ${path}: ${a.slice(0, 80)}`);
    s = s.replace(a, b);
  }
  fs.writeFileSync(path, s);
}

replace("js/app.js", [
  [
`  function bulkShortsPrice(sku, qty) {
    var b = BULK[sku]; if (!b || qty < 10) return null;
    var regularPrice = b.bundles.length ? bundlePrice(b.bundles, b.base, qty) : null;
    if (saleOn()) {
      var exactSale = null;
      for (var i = 0; i < b.sale.length; i++) if (b.sale[i][0] === qty) exactSale = b.sale[i][1];
      if (exactSale != null) return regularPrice != null ? Math.min(regularPrice, exactSale) : exactSale;
      return bundlePrice(b.bundles.concat(b.sale), b.base, qty);
    }
    return regularPrice;
  }`,
`  // Bulk pricing: its own discount, separate from the Winter Sale.
  function bulkShortsPrice(sku, qty) {
    var b = BULK[sku]; if (!b || !b.bundles.length || qty < 10) return null;
    return bundlePrice(b.bundles, b.base, qty);
  }
  // Winter Sale pricing: auto-applied, separate from bulk. No coupon code needed.
  function winterShortsPrice(sku, qty) {
    var b = BULK[sku]; if (!b || !b.sale.length || qty < 10 || !saleOn()) return null;
    for (var i = 0; i < b.sale.length; i++) if (b.sale[i][0] === qty) return b.sale[i][1];
    return bundlePrice(b.sale, b.base, qty);
  }`
  ],
  [
`  var SALE_START = Date.parse("2026-12-17T00:00:00+05:30"), SALE_END = Date.parse("2026-12-28T00:00:00+05:30"), SALE_CODE = "WINTER10";`,
`  var SALE_START = Date.parse("2026-12-17T00:00:00+05:30"), SALE_END = Date.parse("2026-12-28T00:00:00+05:30");`
  ],
  [
`  function lines() {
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
    var cpDiscount = couponDiscount(subtotal);
    var taxable = r2(subtotal - cpDiscount);
    var tax = r2(taxable * rate());
    return { rows: out, subtotal: subtotal, tax: tax, total: r2(taxable + tax), discount: discount, coupon: couponUsable() ? coupon : null, couponDiscount: cpDiscount };
  }`,
`  function lines() {
    var out = [], subtotal = 0, bulkDiscount = 0, winterDiscount = 0;
    cart.forEach(function (c) {
      var p = prod(c.sku); if (!p) return;
      var vo = !!(c.vo && p.vo > 0), qty = Math.max(1, Math.min(p.max || 100, Math.floor(c.qty) || 1));
      var baseUnit = r2(p.price + (vo ? p.vo : 0));
      var wp = winterShortsPrice(p.sku, qty);
      var bp = wp == null ? bulkShortsPrice(p.sku, qty) : null;
      var deal = wp != null ? wp : bp, kind = wp != null ? "winter" : bp != null ? "bulk" : "";
      var unit, line, isBulk = false, saving = 0;
      if (deal != null) {
        isBulk = true;
        var voCost = vo && BULK[p.sku] ? BULK[p.sku].voRate * qty : 0;
        line = r2(deal + voCost);
        unit = r2(line / qty);
        var original = r2(baseUnit * qty);
        saving = r2(original - line);
      } else {
        unit = baseUnit;
        line = r2(unit * qty);
      }
      subtotal += line;
      if (kind === "winter") winterDiscount += saving; else if (kind === "bulk") bulkDiscount += saving;
      out.push({ c: c, p: p, vo: vo, unit: unit, qty: qty, line: line, bulk: isBulk, kind: kind, saving: saving });
    });
    subtotal = r2(subtotal); bulkDiscount = r2(bulkDiscount); winterDiscount = r2(winterDiscount);
    var discount = r2(bulkDiscount + winterDiscount);
    var cpDiscount = couponDiscount(subtotal);
    var taxable = r2(subtotal - cpDiscount);
    var tax = r2(taxable * rate());
    return { rows: out, subtotal: subtotal, tax: tax, total: r2(taxable + tax), discount: discount, bulkDiscount: bulkDiscount, winterDiscount: winterDiscount, coupon: couponUsable() ? coupon : null, couponDiscount: cpDiscount };
  }`
  ],
  [
`    var sale = saleOn();
    var promo = sale
      ? h("div", { class: "bulk-promo winter-promo", role: "note", "aria-label": "Winter Sale" },
          h("span", { class: "bp-tag", text: "❄ Winter Sale" }),
          h("div", { class: "bp-head" },
            h("strong", { text: "Winter Sale: lowest prices on 10+ shorts" }),
            h("small", { text: "Auto-applies at 10+ shorts. Ends 28 Dec, 12 AM IST. Use code " + SALE_CODE + " for an extra 10% off at checkout." })),
          h("div", { class: "bp-plans" },
            h("span", { class: "bp-tier" }, h("em", { text: "Tier One" }), h("span", { text: "10: $40 · 20: $80 · 30: $125 · 40: $190 · 60: $250" })),
            h("span", { class: "bp-tier" }, h("em", { text: "Tier Two" }), h("span", { text: "10: $60 · 20: $120 · 30: $180 · 40: $245" })),
            h("span", { class: "bp-tier" }, h("em", { text: "Tier Three" }), h("span", { text: "10: $90 · 20: $190 · 30: $270 · 40: $355" }))))
      : h("div", { class: "bulk-promo", role: "note", "aria-label": "Bulk discount" },
          h("span", { class: "bp-tag", text: "Bulk discount" }),
          h("div", { class: "bp-head" },
            h("strong", { text: "More shorts, lower price" }),
            h("small", { text: "Auto-applies at 10, 20 and 30 shorts." })),
          h("div", { class: "bp-plans" },
            h("span", { class: "bp-tier" }, h("em", { text: "Tier One" }), h("span", { text: "10: $45 · 20: $85 · 30: $130" })),
            h("span", { class: "bp-tier" }, h("em", { text: "Tier Two" }), h("span", { text: "10: $65 · 20: $125 · 30: $185" }))));
    var svgNS = "http://www.w3.org/2000/svg";
    var bsv = document.createElementNS(svgNS, "svg");
    bsv.setAttribute("class", "bp-border");
    bsv.setAttribute("aria-hidden", "true");
    var brect = document.createElementNS(svgNS, "rect");
    brect.setAttribute("x", "1.5");
    brect.setAttribute("y", "1.5");
    brect.setAttribute("rx", "14");
    brect.setAttribute("ry", "14");
    brect.setAttribute("fill", "none");
    brect.setAttribute("stroke", "currentColor");
    brect.setAttribute("stroke-width", "3");
    brect.setAttribute("stroke-linecap", "round");
    brect.setAttribute("stroke-dasharray", "0.1 9");
    bsv.appendChild(brect);
    function sizePromoBorder() {
      var w = promo.clientWidth, h = promo.clientHeight;
      brect.setAttribute("width", Math.max(0, w - 3));
      brect.setAttribute("height", Math.max(0, h - 3));
    }
    promo.insertBefore(bsv, promo.firstChild);
    $("#notice").appendChild(promo);
    sizePromoBorder();
    if (window.ResizeObserver) new ResizeObserver(sizePromoBorder).observe(promo);
    else window.addEventListener("resize", sizePromoBorder);`,
`    var sale = saleOn();
    function promoBox(promo) {
      var svgNS = "http://www.w3.org/2000/svg";
      var bsv = document.createElementNS(svgNS, "svg");
      bsv.setAttribute("class", "bp-border");
      bsv.setAttribute("aria-hidden", "true");
      var brect = document.createElementNS(svgNS, "rect");
      brect.setAttribute("x", "1.5");
      brect.setAttribute("y", "1.5");
      brect.setAttribute("rx", "14");
      brect.setAttribute("ry", "14");
      brect.setAttribute("fill", "none");
      brect.setAttribute("stroke", "currentColor");
      brect.setAttribute("stroke-width", "3");
      brect.setAttribute("stroke-linecap", "round");
      brect.setAttribute("stroke-dasharray", "0.1 9");
      bsv.appendChild(brect);
      function sizePromoBorder() {
        brect.setAttribute("width", Math.max(0, promo.clientWidth - 3));
        brect.setAttribute("height", Math.max(0, promo.clientHeight - 3));
      }
      promo.insertBefore(bsv, promo.firstChild);
      $("#notice").appendChild(promo);
      sizePromoBorder();
      if (window.ResizeObserver) new ResizeObserver(sizePromoBorder).observe(promo);
      else window.addEventListener("resize", sizePromoBorder);
    }
    if (sale) promoBox(h("div", { class: "bulk-promo winter-promo", role: "note", "aria-label": "Winter Sale" },
      h("span", { class: "bp-tag", text: "❄ Winter Sale" }),
      h("div", { class: "bp-head" },
        h("strong", { text: "Winter Sale: lowest prices on 10+ shorts" }),
        h("small", { text: "Applied automatically at 10+ shorts. No coupon code needed. Separate from bulk pricing. Ends 28 Dec, 12 AM IST." })),
      h("div", { class: "bp-plans" },
        h("span", { class: "bp-tier" }, h("em", { text: "Tier One" }), h("span", { text: "10: $40 · 20: $80 · 30: $125 · 40: $190 · 60: $250" })),
        h("span", { class: "bp-tier" }, h("em", { text: "Tier Two" }), h("span", { text: "10: $60 · 20: $120 · 30: $180 · 40: $245" })),
        h("span", { class: "bp-tier" }, h("em", { text: "Tier Three" }), h("span", { text: "10: $90 · 20: $190 · 30: $270 · 40: $355" })))));
    promoBox(h("div", { class: "bulk-promo bulk-promo-sep", role: "note", "aria-label": "Bulk discount" },
      h("span", { class: "bp-tag", text: "Bulk discount" }),
      h("div", { class: "bp-head" },
        h("strong", { text: "Bulk pricing (separate offer)" }),
        h("small", { text: sale ? "Separate from the Winter Sale. Applies at 10, 20 and 30 shorts when the Winter Sale is not active." : "Auto-applies at 10, 20 and 30 shorts." })),
      h("div", { class: "bp-plans" },
        h("span", { class: "bp-tier" }, h("em", { text: "Tier One" }), h("span", { text: "10: $45 · 20: $85 · 30: $130" })),
        h("span", { class: "bp-tier" }, h("em", { text: "Tier Two" }), h("span", { text: "10: $65 · 20: $125 · 30: $185" })))));`
  ],
  [
`      if (sale && WINTER_BUNDLES[p.sku]) pts.appendChild(h("li", { text: "Winter Sale price at 10+ shorts" }));
      else if (p.sku === "t1" || p.sku === "t2") pts.appendChild(h("li", { text: "Bulk discount at 10, 20 and 30 shorts" }));
      var bulkText = sale && WINTER_BUNDLES[p.sku]
        ? "Winter Sale: " + WINTER_BUNDLES[p.sku].map(function (b) { return b[0] + " for $" + b[1]; }).join(" · ")
        : p.sku === "t1" ? "Bulk: 10 for $45 · 20 for $85 · 30 for $130" : p.sku === "t2" ? "Bulk: 10 for $65 · 20 for $125 · 30 for $185" : "";`,
`      if (sale && WINTER_BUNDLES[p.sku]) pts.appendChild(h("li", { text: "Winter Sale price applies automatically at 10+ shorts" }));
      if (p.sku === "t1" || p.sku === "t2") pts.appendChild(h("li", { text: "Bulk discount at 10, 20 and 30 shorts (separate)" }));
      var dealLines = [];
      if (sale && WINTER_BUNDLES[p.sku]) dealLines.push("Winter Sale (auto, no code): " + WINTER_BUNDLES[p.sku].map(function (b) { return b[0] + " for $" + b[1]; }).join(" · "));
      if (p.sku === "t1") dealLines.push("Bulk: 10 for $45 · 20 for $85 · 30 for $130");
      else if (p.sku === "t2") dealLines.push("Bulk: 10 for $65 · 20 for $125 · 30 for $185");
      var dealBox = dealLines.length ? h.apply(null, ["div", { style: "margin-top:4px;display:grid;gap:2px" }].concat(dealLines.map(function (t) { return h("small", { text: t, style: "font-size:12px;color:var(--mute);font-weight:500" }); }))) : null;`
  ],
  [
`        h("div", { class: "price" }, usd(p.price), h("small", { text: p.per || "/ pack" }), bulkText ? h("small", { text: bulkText, style: "display:block;margin-top:4px;font-size:12px;color:var(--mute)" }) : null),`,
`        h("div", { class: "price" }, usd(p.price), h("small", { text: p.per || "/ pack" }), dealBox),`
  ],
  [
`    if (L.discount && L.discount > 0) els.push(h("div", {}, h("span", { text: saleOn() ? "Bulk / Winter Sale savings" : "Bulk discount" }), h("span", { text: "-" + usd(L.discount) })));`,
`    if (L.winterDiscount && L.winterDiscount > 0) els.push(h("div", {}, h("span", { text: "Winter Sale savings" }), h("span", { text: "-" + usd(L.winterDiscount) })));
    if (L.bulkDiscount && L.bulkDiscount > 0) els.push(h("div", {}, h("span", { text: "Bulk discount" }), h("span", { text: "-" + usd(L.bulkDiscount) })));`
  ],
  [
`        var smallText = isLong ? (r.qty + " min × " + usd(r.unit)) : (usd(r.unit) + " × " + r.qty + (r.bulk ? (saleOn() ? " · winter sale price" : " · bulk price") : ""));`,
`        var smallText = isLong ? (r.qty + " min × " + usd(r.unit)) : (usd(r.unit) + " × " + r.qty + (r.bulk ? (r.kind === "winter" ? " · winter sale price" : " · bulk price") : ""));`
  ]
]);

replace("css/styles.css", [
  [
    ".coupon-msg{font-size:12px;color:var(--mute);margin-top:6px}\n",
    `.coupon-msg{font-size:12px;color:var(--mute);margin-top:6px}

/* winter theme (17-27 Dec) */
html.winter{--snow:rgba(255,255,255,.9);--frost:rgba(150,205,255,.16);--ice:#9bd4ff}
:root[data-theme="light"].winter{--snow:rgba(70,130,200,.45);--frost:rgba(120,180,255,.2);--ice:#2f7fb8}
html.winter body{background-image:radial-gradient(ellipse at 50% 0,var(--frost),transparent 52%),radial-gradient(ellipse at 50% 100%,var(--frost),transparent 45%);background-attachment:fixed;background-repeat:no-repeat}
.winter-snow{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:4;contain:strict}
.winter-snow i{position:absolute;top:-12vh;left:var(--x);width:var(--s);height:var(--s);border-radius:50%;background:var(--snow);opacity:var(--o);box-shadow:0 0 6px rgba(180,225,255,.65);animation:snowFall var(--d) linear var(--dl) infinite;will-change:transform}
@keyframes snowFall{0%{transform:translate3d(0,-12vh,0) rotate(0deg)}100%{transform:translate3d(var(--dx),112vh,0) rotate(360deg)}}
.winter-chip{display:flex;width:fit-content;align-items:center;justify-content:center;gap:8px;margin:0 auto 16px;padding:9px 15px;border:2px solid rgba(190,228,255,.7);border-radius:999px;background:linear-gradient(105deg,rgba(225,29,46,.95),rgba(125,18,32,.95));color:#fff;font:700 11.5px var(--mono);letter-spacing:.05em;text-transform:uppercase;line-height:1.3;box-shadow:0 4px 0 var(--btn-bd),0 0 26px rgba(155,212,255,.35);transition:transform .15s,box-shadow .15s}
.winter-chip:hover{transform:translateY(-2px);box-shadow:0 6px 0 var(--btn-bd),0 0 32px rgba(155,212,255,.5)}
html.winter .nav{border-color:color-mix(in srgb,var(--ice) 30%,var(--bd));box-shadow:0 5px 0 var(--sh),0 0 26px rgba(155,212,255,.2)}
html.winter .winter-promo .bp-border{color:var(--ice)}
html.winter .winter-promo .bp-tier{background:linear-gradient(135deg,var(--surface),var(--surface2));border-color:color-mix(in srgb,var(--ice) 35%,var(--bd))}
html.winter .winter-promo .bp-tier em{color:var(--red)}
html.winter .bulk-promo-sep .bp-tag{background:var(--surface);color:var(--ink);border-color:var(--bd)}
html.winter .tag{box-shadow:3px 3px 0 var(--btn-bd),0 0 0 3px rgba(155,212,255,.14)}
html.winter .bulk-promo{margin-bottom:16px}
html.winter .hero .shade{background:radial-gradient(ellipse at center,rgba(13,7,8,.42) 0%,rgba(13,7,8,.62) 75%),linear-gradient(180deg,rgba(25,65,110,.28),rgba(13,7,8,.08) 30%,rgba(13,7,8,.7))}
@media(max-width:640px){.winter-chip{font-size:10px;letter-spacing:.03em;padding:8px 12px}}
@media(prefers-reduced-motion:reduce){.winter-snow{display:none}.winter-chip{transition:none}}
`
  ]
]);

replace("index.html", [
  ['<link rel="stylesheet" href="css/styles.css?v=11">', '<link rel="stylesheet" href="css/styles.css?v=12">'],
  ['<script src="js/reviews.js"></script>\n<script src="js/app.js?v=8"></script>', '<script src="js/reviews.js"></script>\n<script src="js/winter.js?v=1"></script>\n<script src="js/app.js?v=9"></script>']
]);

replace("terms.html", [
  ['<link rel="stylesheet" href="css/styles.css?v=11">', '<link rel="stylesheet" href="css/styles.css?v=12">'],
  ['</script>\n</body>\n</html>', '</script>\n<script src="js/winter.js?v=1"></script>\n</body>\n</html>']
]);

fs.writeFileSync("js/winter.js", `/* Winter theme for MotionLab. Active 17 Dec 2026 to 28 Dec 2026, 12:00 AM IST (through 27 Dec).
   It adds snow and winter accents, then removes itself when the sale window ends. */
(function () {
  "use strict";
  var START = Date.parse("2026-12-17T00:00:00+05:30");
  var END = Date.parse("2026-12-28T00:00:00+05:30");
  var root = document.documentElement;
  var timer = null;

  function active() { var t = Date.now(); return t >= START && t < END; }

  function makeSnow() {
    if (document.getElementById("winterSnow")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var layer = document.createElement("div");
    layer.id = "winterSnow";
    layer.className = "winter-snow";
    layer.setAttribute("aria-hidden", "true");
    var count = window.innerWidth < 700 ? 18 : 36;
    for (var i = 0; i < count; i++) {
      var f = document.createElement("i");
      f.style.setProperty("--x", (Math.random() * 100).toFixed(1) + "vw");
      f.style.setProperty("--s", (4 + Math.random() * 7).toFixed(1) + "px");
      f.style.setProperty("--o", (0.35 + Math.random() * 0.55).toFixed(2));
      f.style.setProperty("--d", (9 + Math.random() * 14).toFixed(1) + "s");
      f.style.setProperty("--dl", (-Math.random() * 20).toFixed(1) + "s");
      f.style.setProperty("--dx", ((Math.random() * 16) - 8).toFixed(1) + "vw");
      layer.appendChild(f);
    }
    document.body.appendChild(layer);
  }

  function makeChip() {
    var inner = document.querySelector(".hero .inner");
    if (!inner || inner.querySelector(".winter-chip")) return;
    var chip = document.createElement("a");
    chip.className = "winter-chip";
    chip.href = "#store";
    chip.setAttribute("aria-label", "Winter Sale prices apply automatically on 10+ shorts. Ends 27 December.");
    chip.textContent = "❄ Winter Sale · 17–27 Dec · auto-applied on 10+ shorts";
    inner.insertBefore(chip, inner.firstChild);
  }

  function start() {
    root.classList.add("winter");
    makeSnow();
    makeChip();
    if (timer) clearTimeout(timer);
    var left = END - Date.now();
    if (left > 0 && left < 2147483647) timer = setTimeout(stop, left + 1000);
  }

  function stop() {
    root.classList.remove("winter");
    var s = document.getElementById("winterSnow");
    if (s && s.parentNode) s.parentNode.removeChild(s);
    var c = document.querySelector(".winter-chip");
    if (c && c.parentNode) c.parentNode.removeChild(c);
    if (timer) { clearTimeout(timer); timer = null; }
  }

  if (active()) start(); else stop();
  window.addEventListener("pageshow", function () {
    if (active() && !root.classList.contains("winter")) start();
    else if (!active() && root.classList.contains("winter")) stop();
  });
})();
`);

fs.writeFileSync("scripts/patch-bulk.js", 'console.log("no changes");\n');
