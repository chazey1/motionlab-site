const fs = require("fs");

const appFile = "js/app.js";
let a = fs.readFileSync(appFile, "utf8");

const oldNotice = '    $("#notice").appendChild(h("div", { class: "notice", text: "Bulk discount: Tier One and Tier Two shorts drop in price at 10, 20 and 30 shorts. Applied automatically in your cart." }));';
const newNotice = `    var promo = h("div", { class: "bulk-promo", role: "note", "aria-label": "Bulk discount" },
      h("span", { class: "bp-tag", text: "Bulk discount" }),
      h("div", { class: "bp-head" },
        h("strong", { text: "More shorts, lower price" }),
        h("small", { text: "Discount applies by itself at 10, 20 and 30 shorts." })),
      h("div", { class: "bp-plans" },
        h("span", { class: "bp-tier" }, h("em", { text: "Tier One" }), h("span", { text: "10: $45 · 20: $85 · 30: $130" })),
        h("span", { class: "bp-tier" }, h("em", { text: "Tier Two" }), h("span", { text: "10: $65 · 20: $125 · 30: $185" }))));
    $("#notice").appendChild(promo);`;

if (!a.includes("bulk-promo") && a.includes(oldNotice)) {
  a = a.replace(oldNotice, newNotice);
  fs.writeFileSync(appFile, a);
}

const cssFile = "css/styles.css";
let c = fs.readFileSync(cssFile, "utf8");
const marker = "/* bulk promo */";
if (!c.includes("bulk-promo")) {
  c += `\n${marker}\n.bulk-promo{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin:0 0 22px;padding:16px 18px;border:2.5px dashed var(--red);border-radius:16px;background:linear-gradient(120deg,var(--surface),var(--bg2),var(--surface));background-size:200% 200%;overflow:hidden;animation:promoShift 9s ease-in-out infinite}\n.bulk-promo::after{content:"";position:absolute;top:0;bottom:0;left:0;width:55%;background:linear-gradient(105deg,transparent,rgba(255,255,255,.38),transparent);transform:translateX(-130%);animation:promoShine 5.5s ease-in-out infinite;pointer-events:none}\n.bulk-promo .bp-tag{flex:none;font:700 11px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#fff;background:var(--red);border:2px solid var(--btn-bd);border-radius:999px;padding:6px 10px;box-shadow:0 3px 0 var(--btn-bd);animation:promoPulse 2.4s ease-in-out infinite}\n.bulk-promo .bp-head{display:flex;flex-direction:column;gap:2px;min-width:180px;flex:1 1 220px}\n.bulk-promo .bp-head strong{font:800 16px var(--display);line-height:1.15}\n.bulk-promo .bp-head small{color:var(--mute);font-size:12.5px}\n.bulk-promo .bp-plans{display:flex;flex-wrap:wrap;gap:8px;min-width:0}\n.bulk-promo .bp-tier{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px;padding:6px 10px;border:2px solid var(--bd);border-radius:12px;background:var(--surface);font:700 12px var(--mono);line-height:1.35}\n.bulk-promo .bp-tier em{font-style:normal;color:var(--red)}\n@keyframes promoShift{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}\n@keyframes promoShine{0%,45%{transform:translateX(-130%)}75%,100%{transform:translateX(240%)}}\n@keyframes promoPulse{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-1px) scale(1.04)}}\n@media (max-width:640px){.bulk-promo{padding:14px;gap:10px;border-radius:14px}.bulk-promo .bp-head{flex-basis:100%;min-width:0}.bulk-promo .bp-plans{width:100%}.bulk-promo .bp-tier{flex:1 1 100%;justify-content:space-between}}\n@media (prefers-reduced-motion:reduce){.bulk-promo,.bulk-promo::after,.bulk-promo .bp-tag{animation:none}}\n`;
  fs.writeFileSync(cssFile, c);
}

console.log("promo updated");
