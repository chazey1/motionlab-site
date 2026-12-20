import fs from "node:fs";

function replace(path, pairs) {
  let s = fs.readFileSync(path, "utf8");
  for (const [a, b] of pairs) {
    if (!s.includes(a)) throw new Error(`pattern not found in ${path}: ${a.slice(0, 80)}`);
    s = s.replace(a, b);
  }
  fs.writeFileSync(path, s);
}

replace("css/styles.css", [
  [
`.hero .yt{position:absolute;inset:0;overflow:hidden;container-type:size;background:#0d0708 url(https://i.ytimg.com/vi/dWoTIygtSZ8/maxresdefault.jpg) center/contain no-repeat}
.hero .yt iframe{max-width:none;max-height:none;position:absolute;top:50%;left:50%;width:100%;height:auto;aspect-ratio:16/9;transform:translate(-50%,-50%);border:0;pointer-events:none;opacity:0;transition:opacity 1.2s ease .4s}`,
`.hero .yt{position:absolute;inset:0;overflow:hidden;container-type:size;background:#0d0708 url(https://i.ytimg.com/vi/dWoTIygtSZ8/maxresdefault.jpg) center/cover no-repeat}
.hero .yt iframe{max-width:none;max-height:none;position:absolute;top:50%;left:50%;width:100%;height:100%;width:max(100cqw,177.78cqh);height:max(100cqh,56.25cqw);transform:translate(-50%,-50%);border:0;pointer-events:none;opacity:0;transition:opacity 1.2s ease .4s}`
  ]
]);

replace("index.html", [
  ['<link rel="stylesheet" href="css/styles.css?v=12">', '<link rel="stylesheet" href="css/styles.css?v=13">']
]);

replace("terms.html", [
  ['<link rel="stylesheet" href="css/styles.css?v=12">', '<link rel="stylesheet" href="css/styles.css?v=13">']
]);

fs.writeFileSync("scripts/patch-bulk.js", 'console.log("no changes");\n');
