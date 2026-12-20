import fs from "node:fs";

const MAIL = "help@motion-lab.in";
const LINK = '<a href="mailto:' + MAIL + '" style="color:var(--red);text-decoration:underline;text-underline-offset:3px">' + MAIL + "</a>";

function edit(file, pairs) {
  let s = fs.readFileSync(file, "utf8");
  let ok = 0;
  for (const [a, b] of pairs) {
    if (!s.includes(a)) { console.log("MISSING in " + file + ": " + a.slice(0, 90)); continue; }
    s = s.split(a).join(b);
    ok++;
  }
  fs.writeFileSync(file, s);
  console.log(file + ": " + ok + "/" + pairs.length);
}

edit("index.html", [
  [
    "<p>Yes. Trailers start at $20. Contact us for a quote.</p>",
    "<p>Yes. Trailers start at $20. Email " + LINK + " for a quote.</p>",
  ],
  [
    '<a class="btn" href="https://discord.gg/motionlab" target="_blank" rel="noopener">Talk to us on Discord</a>\n    </div>',
    '<a class="btn" href="https://discord.gg/motionlab" target="_blank" rel="noopener">Talk to us on Discord</a>\n      <p class="lead" style="margin:18px 0 0">Prefer email? Write to ' + LINK + ".</p>\n    </div>",
  ],
  [
    "<p>Join Discord for a free sample edit.</p>",
    "<p>Join Discord for a free sample edit. Or email " + LINK + ".</p>",
  ],
  [
    '<a href="terms.html">Terms</a><a href="https://discord.gg/motionlab" target="_blank" rel="noopener">Discord</a></nav>',
    '<a href="terms.html">Terms</a><a href="mailto:' + MAIL + '">' + MAIL + '</a><a href="https://discord.gg/motionlab" target="_blank" rel="noopener">Discord</a></nav>',
  ],
  ['js/app.js?v=9', 'js/app.js?v=10'],
]);

edit("terms.html", [
  [
    '<li>Each short comes with one revision but the request must be provided within a day after delivery.</li>',
    '<li>Each short comes with one revision but the request must be provided within a day after delivery. Email ' + LINK + " with your order ID.</li>",
  ],
  [
    "<li>Filing a chargeback after receiving the delivered product will result in a permanent blacklist from MotionLab.</li>",
    "<li>Filing a chargeback after receiving the delivered product will result in a permanent blacklist from MotionLab. If you have a problem with an order, email " + LINK + " first so we can help.</li>",
  ],
  [
    '<div class="agree">By ordering from MotionLab, you confirm that you have read, understood, and agreed to these Terms of Service.</div>',
    '<div class="agree">By ordering from MotionLab, you confirm that you have read, understood, and agreed to these Terms of Service.<br>Questions about these terms? Email ' + LINK + ".</div>",
  ],
  [
    '<a href="terms.html">Terms</a><a href="https://discord.gg/motionlab" target="_blank" rel="noopener">Discord</a></nav>',
    '<a href="terms.html">Terms</a><a href="mailto:' + MAIL + '">' + MAIL + '</a><a href="https://discord.gg/motionlab" target="_blank" rel="noopener">Discord</a></nav>',
  ],
]);

edit("js/app.js", [
  [
    'fld("Email (for your invoice & order updates)", "email"',
    'fld("Email (for your invoice & order updates from help@motion-lab.in)", "email"',
  ],
  [
    'ok.appendChild(h("p", { text: "Thank you. We\'ll assign an editor shortly. Save your order ID to track progress and chat with your editor." }));',
    'ok.appendChild(h("p", { text: "Thank you. We\'ll assign an editor shortly. Save your order ID to track progress and chat with your editor." }));\n      ok.appendChild(h("p", { class: "fine" }, "Need help? Email ", h("a", { href: "mailto:help@motion-lab.in", text: "help@motion-lab.in", style: "color:var(--red);text-decoration:underline" }), ". Add us to your contacts so order updates do not go to spam."));',
  ],
  [
    'body.appendChild(f); setTimeout(function () { id.focus(); }, 60);',
    'body.appendChild(f); body.appendChild(h("p", { class: "fine" }, "Need help with an order? Email ", h("a", { href: "mailto:help@motion-lab.in", text: "help@motion-lab.in", style: "color:var(--red);text-decoration:underline" }), ".")); setTimeout(function () { id.focus(); }, 60);',
  ],
  [
    "Checkout isn't available right now. Please order on Discord.",
    "Checkout isn't available right now. Please order on Discord or email help@motion-lab.in.",
  ],
  [
    "PayPal couldn't load. Turn off any ad blocker and try again, or order on Discord.",
    "PayPal couldn't load. Turn off any ad blocker and try again, or order on Discord or email help@motion-lab.in.",
  ],
  [
    "PayPal isn't available in this browser. Please order on Discord.",
    "PayPal isn't available in this browser. Please order on Discord or email help@motion-lab.in.",
  ],
]);

fs.writeFileSync("scripts/patch-bulk.js", 'console.log("no changes");\n');
