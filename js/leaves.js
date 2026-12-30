/* Red pixel leaves and embers drifting behind the page content.
   They sit above section backgrounds and below text and cards. AMOUNT changes how many there are (1 = normal). */
(function () {
  var AMOUNT = 1;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var cv = document.createElement("canvas"), x = cv.getContext("2d"); if (!x) return;
  cv.className = "leaves"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);

  // pixel leaf shapes: 1 light, 2 main, 3 shade, 4 vein
  var ART = [
    ["......22.", "...22222.", "..1222242", ".12222422", ".1222423.", "12224233.", "1224233..", ".24333...", "44......."],
    ["...2.....", "..122.2..", ".1222422.", "122242222", ".1224223.", "..124233.", ".1243233.", "..433....", ".4......."],
    [".12..22..", "122222223", "122242223", ".1224233.", "..12423..", "...143...", "....4....", "....4...."]
  ];
  var TONE = [["#ff6a63", "#e11d2e", "#a81222", "#7d0c18"], ["#ff8a7a", "#f03a3f", "#c01a2a", "#8f0f1b"], ["#d92a38", "#b01525", "#7d0c18", "#5a0810"]];
  var SPR = [];
  ART.forEach(function (a) { TONE.forEach(function (t) {
    var c = document.createElement("canvas"), k = 8, g; c.width = 9 * k; c.height = 9 * k; g = c.getContext("2d");
    a.forEach(function (row, y) { row.split("").forEach(function (ch, i) { if (ch !== ".") { g.fillStyle = t[ch - 1]; g.fillRect(i * k, y * k, k, k); } }); });
    SPR.push(c);
  }); });

  var W = 0, H = 0, D = 1, P = [], run = 0, last = 0, sy = window.pageYOffset, mx = -999, my = -999;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function place(p, top) {
    var side = W > 900 && Math.random() < .68; // on wide screens most of them fall beside the content, not behind it
    var m = Math.max(90, (W - 1080) / 2);
    p.x = side ? (Math.random() < .5 ? rnd(-20, m) : rnd(W - m, W + 20)) : rnd(0, W);
    p.y = top ? rnd(-120, -30) : rnd(-40, H);
  }
  function make(ember) {
    var z = Math.random(), p = { e: ember, z: z, s: ember ? rnd(3, 6) : 15 + z * z * 27, v: ember ? -rnd(12, 34) : 22 + z * 40, r: rnd(0, 6.3), vr: rnd(-.7, .7), f: rnd(0, 6.3), vf: rnd(.8, 2), w: rnd(0, 6.3), sway: rnd(14, 38), i: Math.floor(Math.random() * SPR.length), a: ember ? rnd(.35, .8) : .5 + z * .4, px: 0, py: 0 };
    place(p); return p;
  }
  function size() {
    D = Math.min(window.devicePixelRatio || 1, 1.5); W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    var n = Math.round((W < 700 ? 13 : Math.min(40, W / 42)) * AMOUNT), m = Math.round(n * .7); P = [];
    for (var i = 0; i < n; i++) P.push(make(false)); for (i = 0; i < m; i++) P.push(make(true));
    P.sort(function (a, b) { return a.z - b.z; });
  }
  function frame(now) {
    run = 0; if (document.hidden) return;
    var dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
    var y = window.pageYOffset, ds = Math.max(-140, Math.min(140, y - sy)); sy = y;
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); x.imageSmoothingEnabled = true;
    for (var i = 0; i < P.length; i++) {
      var p = P[i]; p.w += dt * (.6 + p.z * .5);
      // the mouse pushes nearby leaves away
      var dx = p.x - mx, dy = p.y - my, d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < 130) { var k = (130 - d) * 5 * dt; p.px += dx / d * k; p.py += dy / d * k; }
      p.px *= Math.pow(.12, dt); p.py *= Math.pow(.12, dt);
      p.x += (Math.sin(p.w) * p.sway + 7 + p.px * 3) * dt; p.y += (p.v + p.py * 3) * dt - ds * (.12 + p.z * .38); // closer leaves move more when scrolling
      p.r += p.vr * dt * (1 + Math.abs(p.px) * .05); p.f += p.vf * dt;
      if (p.y > H + 60) { place(p, true); if (p.e) p.y = H + rnd(5, 40); } else if (p.y < -130) { place(p, true); p.y = H + rnd(10, 50); }
      if (p.x > W + 60) p.x = -40; else if (p.x < -60) p.x = W + 40;
      var mid = W > 900 && Math.abs(p.x - W / 2) < 470 ? .6 : W <= 900 ? .7 : 1;
      if (p.e) { x.globalAlpha = p.a * mid * (.55 + .45 * Math.sin(t * 3 + p.f)); x.fillStyle = p.i % 2 ? "#ff4b4b" : "#e11d2e"; x.fillRect(p.x, p.y, p.s, p.s); }
      else { var c = Math.cos(p.f), sx = (c < 0 ? -1 : 1) * Math.max(.22, Math.abs(c)); x.save(); x.globalAlpha = p.a * mid; x.translate(p.x, p.y); x.rotate(p.r + Math.sin(p.w) * .5); x.scale(sx, 1); x.drawImage(SPR[p.i], -p.s / 2, -p.s / 2, p.s, p.s); x.restore(); }
    }
    run = requestAnimationFrame(frame);
  }
  function wake() { if (!run && !document.hidden) { last = performance.now(); sy = window.pageYOffset; run = requestAnimationFrame(frame); } }
  var lw = 0; function re() { if (Math.abs(window.innerWidth - lw) > 2) { lw = window.innerWidth; size(); } else { H = window.innerHeight; cv.height = Math.round(H * D); } }
  re(); wake(); window.addEventListener("resize", re); document.addEventListener("visibilitychange", wake);
  if (window.matchMedia && matchMedia("(hover: hover)").matches) window.addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
})();
