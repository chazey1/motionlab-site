/* Ink spill used when switching between light and dark. mlInk(button, swap) runs swap() and lets the new theme
   spread out of the button like spilled ink. Returns false if the browser can't do it, so the caller can just swap. */
window.mlInk = function (btn, swap) {
  var root = document.documentElement;
  if (!document.startViewTransition || root.classList.contains("inking")) return false;
  var W = window.innerWidth, H = window.innerHeight, b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  var far = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)), T = Math.PI * 2, N = 200, F = 30, MS = W < 700 ? 950 : 1200;
  function R(a, c) { return a + Math.random() * (c - a); }
  var ph = [R(0, T), R(0, T), R(0, T), R(0, T)], i, k;
  // runs: thin streams that race ahead of the main puddle
  var runs = []; for (i = 0; i < 13; i++) runs.push({ a: i / 13 * T + R(-.2, .2), w: R(.05, .13), h: R(.12, .42), s: R(0, .25) });
  // drops: splashes that land first and get swallowed later
  var drops = []; for (i = 0; i < 20; i++) drops.push({ a: R(0, T), d: far * R(.12, .95), r: R(9, 34) * (W < 700 ? .7 : 1), p: R(0, T) });
  function ease(t) { return t < .22 ? .055 * Math.sin(t / .22 * Math.PI / 2) : .055 + .945 * Math.pow((t - .22) / .78, 1.75); }
  function blob(t, grow, dt) { // dt: drops use this time, so a rim and its page edge line up
    var i, k; // must stay local: the loops below run inside another loop
    var e = ease(Math.max(0, t)), base = e * far * 1.32 + (t > 0 ? grow : 0), calm = 1 - .45 * t, P = [];
    for (k = 0; k <= N; k++) {
      var a = k / N * T, n = .1 * Math.sin(3 * a + ph[0] + t * 1.4) + .06 * Math.sin(7 * a + ph[1] - t * 2) + .03 * Math.sin(13 * a + ph[2] + t * 3) + .014 * Math.sin(29 * a + ph[3]);
      for (i = 0; i < runs.length; i++) { var q = runs[i], d = Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a)) / q.w; if (d > -3 && d < 3) n += q.h * Math.exp(-d * d) * Math.min(1, Math.max(0, (t - q.s) * 4)); }
      var r = Math.max(0, base * (1 + n * calm)); P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    var o = P[0];
    drops.forEach(function (d) {
      var u = t - (dt || 0), when = .1 + d.d / far * .5, rimw = Math.max(0, Math.min(1, 1 - (ease(Math.max(0, u)) * far * 1.32 - d.d + 40) / 90)), s = Math.max(0, Math.min(1, (u - when) / .13)), r = s ? (d.r * (1 - Math.pow(1 - s, 3)) + (u - when) * 26 + grow * .5 * rimw * s) : 0, cx = x + Math.cos(d.a) * d.d, cy = y + Math.sin(d.a) * d.d;
      for (k = 0; k <= 26; k++) { var a = k / 26 * T, w = r * (1 + .1 * Math.sin(2 * a + d.p) + .05 * Math.sin(5 * a - d.p)); P.push([cx + Math.cos(a) * w, cy + Math.sin(a) * w]); }
      P.push(o);
    });
    return P;
  }
  function css(P) { return "polygon(" + P.map(function (p) { return p[0].toFixed(1) + "px " + p[1].toFixed(1) + "px"; }).join(",") + ")"; }
  var page = [], rim = [], edge = W < 700 ? 9 : 15;
  for (var f = 0; f <= F; f++) (function (t) {
    var inner = blob(t, 0), outer = blob(t + .012, edge, .012);
    page.push({ clipPath: css(inner), offset: t }); rim.push({ clipPath: css(outer.concat(inner.slice().reverse(), [outer[0]])), offset: t });
  })(f / F);
  var ink = document.createElement("div"); ink.className = "inkrim";
  try {
    root.classList.add("inking");
    var vt = document.startViewTransition(function () { swap(); document.body.appendChild(ink); });
    var end = function () { root.classList.remove("inking"); ink.remove(); };
    vt.ready.then(function () {
      var o = { duration: MS, easing: "linear", fill: "both" };
      root.animate(page, Object.assign({ pseudoElement: "::view-transition-new(root)" }, o)); root.animate(rim, Object.assign({ pseudoElement: "::view-transition-new(inkrim)" }, o));
    }).catch(function () {});
    vt.finished.then(end, end);
    btn.animate([{ transform: "scale(1)" }, { transform: "scale(.78)", offset: .2 }, { transform: "scale(1.16) rotate(14deg)", offset: .55 }, { transform: "none" }], { duration: 520, easing: "ease-out" });
    return true;
  } catch (e) { root.classList.remove("inking"); return false; }
};
