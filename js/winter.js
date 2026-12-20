/* Winter theme for MotionLab. Active 17 Dec 2026 to 28 Dec 2026, 12:00 AM IST (through 27 Dec).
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
