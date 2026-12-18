const fs = require("fs");

async function getBanner() {
  const path = "assets/og-banner.webp";
  if (fs.existsSync(path)) return;
  const page = "https://tmpfiles.org/wiAjBHLuXM8n/2e557da02007ff76a39f3a07aa4f9a87aa8499dbd06c32ab24be291ce7482a13.webp";
  let buf = null;
  try {
    const html = await (await fetch(page)).text();
    const m = html.match(/https:\/\/tmpfiles\.org\/dl\/[^"'\s]+/);
    if (m) {
      const r = await fetch(m[0]);
      if (r.ok) buf = Buffer.from(await r.arrayBuffer());
    }
  } catch (e) {}
  if (!buf) {
    const r = await fetch("https://tmpfiles.org/dl/1797611857.285f8cfeb1ff8279/wiAjBHLuXM8n/2e557da02007ff76a39f3a07aa4f9a87aa8499dbd06c32ab24be291ce7482a13.webp");
    if (r.ok) buf = Buffer.from(await r.arrayBuffer());
  }
  if (!buf || buf.length < 1000) throw new Error("banner download failed");
  fs.writeFileSync(path, buf);
}

async function main() {
  await getBanner();

  const title = "MotionLab | Minecraft Server Marketing";
  const desc = "MotionLab is a marketing agency for creators and Minecraft servers.";
  const img = "https://www.motion-lab.in/assets/og-banner.webp";

  let idx = fs.readFileSync("index.html", "utf8");
  idx = idx.replace("<title>MotionLab</title>", `<title>${title}</title>`);
  idx = idx.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${desc}">`);
  idx = idx.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${title}">`);
  idx = idx.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${desc}">`);
  if (!idx.includes('property="og:image"')) {
    const add = `\n<meta property="og:url" content="https://www.motion-lab.in/">\n<meta property="og:site_name" content="MotionLab">\n<meta property="og:image" content="${img}">\n<meta property="og:image:type" content="image/webp">\n<meta property="og:image:width" content="1600">\n<meta property="og:image:height" content="800">\n<meta property="og:image:alt" content="MotionLab banner">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${title}">\n<meta name="twitter:description" content="${desc}">\n<meta name="twitter:image" content="${img}">`;
    idx = idx.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="website">' + add);
  }
  fs.writeFileSync("index.html", idx);

  let terms = fs.readFileSync("terms.html", "utf8");
  if (!terms.includes('property="og:image"')) {
    const add = `\n<meta property="og:url" content="https://www.motion-lab.in/terms.html">\n<meta property="og:site_name" content="MotionLab">\n<meta property="og:image" content="${img}">\n<meta property="og:image:type" content="image/webp">\n<meta property="og:image:width" content="1600">\n<meta property="og:image:height" content="800">\n<meta property="og:image:alt" content="MotionLab banner">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="MotionLab · Terms of Service">\n<meta name="twitter:description" content="The rules for ordering edits from MotionLab.">\n<meta name="twitter:image" content="${img}">`;
    terms = terms.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="website">' + add);
    fs.writeFileSync("terms.html", terms);
  }

  console.log("banner and metadata updated");
}

main().catch(function (e) { console.error(e); process.exit(1); });
