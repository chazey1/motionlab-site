import fs from "node:fs";
const file = "index.html";
let html = fs.readFileSync(file, "utf8");
const oldText = "<p>Tier 1: clean cut. Tier 2: animations. Tier 3: cinematic effects. Packs add management.</p>";
const newText = "<p>Tier One: Most affordable option. Tier Two: Stands between Tier One and Tier Three. Tier Three: The highest quality short you can find out there.</p>";
if (html.includes(oldText)) {
  html = html.replace(oldText, newText);
  fs.writeFileSync(file, html);
  console.log("patched FAQ tier text");
} else {
  console.log("no changes");
}
fs.writeFileSync("scripts/patch-bulk.js", 'console.log("no changes");\n');
