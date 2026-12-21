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
    if (!inner || inner.querySelector(".winter-deal")) return;
    var chip = document.createElement("a");
    chip.className = "winter-deal";
    chip.href = "#store";
    chip.setAttribute("aria-label", "Winter Sale: lower prices apply automatically on 10 or more shorts. Ends 27 December.");
    chip.innerHTML =
      '<span class="wd-main"><svg class="wd-flake" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M12 2.6v18.8M3.9 7.3l16.2 9.4M20.1 7.3L3.9 16.7"/>' +
      '<path d="M9.9 4.5L12 6.4l2.1-1.9M9.9 19.5L12 17.6l2.1 1.9"/>' +
      '</svg>Winter Sale</span>' +
      '<span class="wd-body"><b>10+ shorts</b><span>auto-applied</span></span>' +
      '<span class="wd-end"><em>Ends</em><b>27 Dec</b></span>';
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
    var c = document.querySelector(".winter-deal");
    if (c && c.parentNode) c.parentNode.removeChild(c);
    if (timer) { clearTimeout(timer); timer = null; }
  }

  if (active()) start(); else stop();
  window.addEventListener("pageshow", function () {
    if (active() && !root.classList.contains("winter")) start();
    else if (!active() && root.classList.contains("winter")) stop();
  });
})();
