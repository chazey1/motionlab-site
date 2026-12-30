/* MotionLab storefront. Talks to the existing backend (admin.motion-lab.in) using the same endpoints as before:
   GET /api/config, GET /api/catalog, POST /api/checkout/paypal/create, POST /api/checkout/paypal/capture,
   POST /api/track, POST /api/orders/:id/messages, POST /api/contact.
   PayPal keys never touch this file: the client ID comes from /api/config and the secret stays on the server. */
(function () {
  "use strict";

  // Backend address. Override with window.ML_API (before this script) for testing only.
  var API = (typeof window.ML_API === "string" ? window.ML_API : "https://admin.motion-lab.in").replace(/\/$/, "");

  /* ---------- tiny helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function h(tag, props) {
    var e = document.createElement(tag); props = props || {};
    for (var k in props) {
      var v = props[k];
      if (v == null || v === false) continue;
      if (k === "text") e.textContent = v;
      else if (k === "class") e.className = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return e;
  }
  function linkText(s) {
    var out = [], re = /https?:\/\/[^\s<>"]+/g, m, last = 0;
    while ((m = re.exec(s))) {
      if (m.index > last) out.push(document.createTextNode(s.slice(last, m.index)));
      out.push(h("a", { href: m[0], target: "_blank", rel: "noopener", text: m[0] }));
      last = m.index + m[0].length;
    }
    if (last < s.length) out.push(document.createTextNode(s.slice(last)));
    return out;
  }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var usd = function (n) { return "$" + Number(n).toFixed(2); };
  var okEmail = function (s) { return /^\S+@\S+\.\S+$/.test(s); };
  var toastT;
  function toast(msg, label, act) {
    var t = $("#toast"); t.textContent = msg; t.classList.toggle("act", !!label);
    if (label) t.appendChild(h("button", { type: "button", text: label, onclick: function () { t.classList.remove("on"); act(); } })); t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 3200);
  }
  async function api(path, body) {
    var r;
    try {
      r = await fetch(API + path, body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    } catch (e) { throw new Error("Can't reach the store right now. Check your connection and try again."); }
    var t = await r.text(), d = {};
    try { d = JSON.parse(t); } catch (e) {}
    if (!r.ok) throw new Error(d.error || "Something went wrong (" + r.status + ")");
    return d;
  }

  /* ---------- theme, menu, reveal, active link ---------- */
  var root = document.documentElement;
  function applyTheme(next) { root.setAttribute("data-theme", next); try { localStorage.setItem("ml_theme", next); } catch (e) {} }
  $("#theme").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { applyTheme(next); return; }
    var r = this.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var w = window.innerWidth || root.clientWidth, h = window.innerHeight || root.clientHeight;
    var rx = Math.max(x, w - x), ry = Math.max(y, h - y);
    var rad = Math.ceil(Math.sqrt(rx * rx + ry * ry)) + 2;
    root.style.setProperty("--ml-wx", x + "px");
    root.style.setProperty("--ml-wy", y + "px");
    root.style.setProperty("--ml-wr", rad + "px");
    if (document.startViewTransition) {
      try { var vt = document.startViewTransition(function () { applyTheme(next); }); if (vt && vt.finished && vt.finished.catch) vt.finished.catch(function () {}); return; } catch (e) {}
    }
    // Fallback: a circle of the old theme closes over the screen, then the theme swaps.
    var ov = document.createElement("div");
    ov.className = "ml-wipe";
    ov.style.setProperty("--ml-wx", x + "px");
    ov.style.setProperty("--ml-wy", y + "px");
    ov.style.setProperty("--ml-wr", rad + "px");
    ov.style.setProperty("--ml-wipe-bg", getComputedStyle(root).getPropertyValue("--bg").trim() || "#0d0708");
    ov.style.animationDirection = "reverse";
    document.body.appendChild(ov);
    var done = false, fin = function () { if (done) return; done = true; applyTheme(next); try { ov.remove(); } catch (e) {} };
    ov.addEventListener("animationend", fin);
    setTimeout(fin, 700);
  });
  $("#burger").addEventListener("click", function () {
    var on = document.body.classList.toggle("menu"); this.setAttribute("aria-expanded", on);
  });
  $$("#links a").forEach(function (a) { a.addEventListener("click", function () { document.body.classList.remove("menu"); }); });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: .1 });
    $$(".rv").forEach(function (el) { io.observe(el); });
    var links = {}; $$("#links a[href^='#']").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (x) { var a = links[x.target.id]; if (a && x.isIntersecting) { $$("#links a").forEach(function (l) { l.classList.remove("on"); }); a.classList.add("on"); } });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  } else { $$(".rv").forEach(function (el) { el.classList.add("in"); }); }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* ---------- splash text on the hero logo: add or edit lines here ---------- */
  (function () {
    var el = $("#splash"), L = ["2–3 day delivery!", "Shorts from $5!", "PayPal or card!", "Roblox too!", "Long-form too!", "60+ happy clients!"], i = 0;
    if (!el || reduce) return;
    setInterval(function () { if (document.hidden) return; i = (i + 1) % L.length; el.textContent = L[i]; }, 4200);
  })();
  /* ---------- client logo marquee ----------
     Logos are read from /logos by name: clientlogo1 ... clientlogo16 (.png, .webp, .jpg, .jpeg or .svg, lowercase).
     Change LOGO_COUNT below if you add more. A missing logo is skipped automatically. */
  (function () {
    var LOGO_COUNT = 16, EXT = ["png", "webp", "jpg", "jpeg", "svg"];
    function tile(n, dup) {
      var i = 0, img = h("img", { alt: dup ? "" : "Client " + n, decoding: "async", draggable: "false" });
      var t = h("div", { class: "logo-tile", "aria-hidden": dup ? "true" : null }, img);
      img.addEventListener("error", function () { i++; if (i < EXT.length) img.src = "logos/clientlogo" + n + "." + EXT[i]; else t.style.display = "none"; });
      img.src = "logos/clientlogo" + n + "." + EXT[0];
      return t;
    }
    function fill(track, reverse, dupAll) {
      for (var set = 0; set < 2; set++) for (var k = 1; k <= LOGO_COUNT; k++) track.appendChild(tile(reverse ? LOGO_COUNT + 1 - k : k, dupAll || set > 0));
      track.style.animationDuration = Math.max(40, LOGO_COUNT * 4) + "s";
    }
    fill($("#logos"), false, false);
  })();

  /* ---------- work: tabs + click-to-play videos ---------- */
  $$(".tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".tabs button").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      $("#tab-shorts").hidden = b.dataset.tab !== "shorts"; $("#tab-long").hidden = b.dataset.tab !== "long";
      if (b.dataset.tab === "long") $$("#tab-long iframe").forEach(function (f) { if (f.dataset.src && f.src.indexOf("about:blank") === 0) f.src = f.dataset.src; });
    });
  });
  // Example videos are found by file name in /videos: exampletierone1.mp4, exampletierone2.mp4 ... (also exampletiertwo*, exampletierthree*, examplelongform*).
  // Upload the files, and they show up. Numbering can skip; up to 12 per group.
  var allVideos = [], MAXV = 20;
  function exists(url) {
    return fetch(url, { method: "HEAD" }).then(function (r) { return r.ok && /video|octet-stream/i.test(r.headers.get("content-type") || ""); }).catch(function () { return false; });
  }
  // Short examples: a small thumbnail card, and one big player that opens on tap
  var lb = $("#lb"), lbFocus = null, lbSku = "";
  function closeLb() {
    if (!lb.classList.contains("on")) return;
    lb.classList.remove("on"); lb.setAttribute("aria-hidden", "true"); $("#lbFrame").textContent = "";
    if (lbFocus && lbFocus.focus) lbFocus.focus();
  }
  function openLb(o) {
    allVideos.forEach(function (v) { v.pause(); }); lbFocus = document.activeElement; lbSku = o.sku;
    var f = $("#lbFrame"); f.textContent = "";
    if (o.yt) f.appendChild(h("iframe", { title: o.title, allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: "", referrerpolicy: "strict-origin-when-cross-origin", src: "https://www.youtube-nocookie.com/embed/" + o.yt + "?autoplay=1&playsinline=1&rel=0" }));
    else { var v = h("video", { src: o.src, controls: "", playsinline: "", autoplay: "" }); f.appendChild(v); v.play().catch(function () {}); }
    $("#lbTitle").textContent = o.title; $("#lbSub").textContent = o.sub;
    $("#lbBuy").hidden = !prod(o.sku);
    lb.classList.add("on"); lb.setAttribute("aria-hidden", "false"); $("#lbClose").focus();
  }
  $("#lbClose").addEventListener("click", closeLb);
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
  $("#lbBuy").addEventListener("click", function () { var k = lbSku; closeLb(); addToCart(k, 1, false); openDrawer("cart"); });
  function addShort(g, src, info, tier, n) {
    info = info || {};
    var results = [info.views, info.players].filter(Boolean).join(" · "), title = info.server || tier + " example " + n, media;
    if (info.yt) {
      var base = "https://i.ytimg.com/vi/" + info.yt + "/";
      media = h("img", { class: "ytthumb", alt: "", loading: "lazy", decoding: "async" });
      // oar2 is the vertical frame; YouTube serves a 120px grey image when a size is missing
      var fallback = function () { if (media.src.indexOf("hqdefault") < 0) media.src = base + "hqdefault.jpg"; };
      media.addEventListener("error", fallback); media.addEventListener("load", function () { if (media.naturalWidth <= 120) fallback(); });
      media.src = base + "oar2.jpg";
    } else {
      // Small preview image from videos/posters; if there is none for this file, show a frame of the video instead
      media = h("img", { class: "ytthumb", alt: "", loading: "lazy", decoding: "async", src: src.replace("videos/", "videos/posters/").replace(".mp4", ".webp") });
      media.addEventListener("error", function () { media.replaceWith(h("video", { preload: "metadata", playsinline: "", tabindex: "-1", "aria-hidden": "true", src: src + "#t=1.3" })); });
    }
    var play = h("button", { class: "play", type: "button", "aria-label": "Play " + title + (results ? ", " + results : "") + " (" + tier + " example " + n + ")" });
    play.innerHTML = '<i><svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg></i>';
    var card = h("div", { class: "short" }, media, h("div", { class: "scap" }, h("b", { text: title }), results ? h("small", { text: results }) : null), play);
    play.addEventListener("click", function () { openLb({ yt: info.yt, src: src, title: title, sub: tier + (results ? " · " + results : ""), sku: g.dataset.sku }); });
    g.appendChild(card);
  }
  function addVideo(g, src, label, wide, info) {
    // Server name and results come from js/work.js
    info = info || {}; var results = [info.views, info.players].filter(Boolean).join(" · ");
    var tier = label; if (info.server) label = info.server + (results ? ", " + results : "") + " (" + tier + ")";
    var v = h("video", { preload: "metadata", playsinline: "", "aria-label": label });
    v.setAttribute("src", src + "#t=0.1");
    var play = h("button", { class: "play", type: "button", "aria-label": "Play " + label });
    play.innerHTML = '<i><svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg></i>';
    var frame = h("div", { class: "vframe" }, v, play);
    var card = h("div", { class: "card vcard" + (wide ? " wide" : "") }, wide ? null : h("div", { class: "vtag" }, h("span", { text: info.server || tier }), results ? h("small", { text: results }) : null), frame);
    play.addEventListener("click", function () {
      allVideos.forEach(function (o) { if (o !== v) o.pause(); });
      v.controls = true; v.play().catch(function () {});
    });
    v.addEventListener("play", function () { card.classList.add("playing"); });
    v.addEventListener("pause", function () { card.classList.remove("playing"); });
    v.addEventListener("error", function () { card.remove(); });
    allVideos.push(v); g.appendChild(card);
  }
  function loadGroup(g, wide) {
    var prefix = g.dataset.prefix, label = g.dataset.label || "Example", urls = [];
    for (var i = 1; i <= MAXV; i++) { var o = (window.ML_WORK || {})[prefix + i]; urls.push("videos/" + (o && o.file || prefix + i) + ".mp4"); }
    var yt = urls.map(function (u, i) { var w = (window.ML_WORK || {})[prefix + (i + 1)]; return !wide && w && w.yt ? w : null; });
    return Promise.all(urls.map(function (u, i) { return yt[i] ? true : exists(u); })).then(function (ok) {
      var n = 0; urls.forEach(function (u, i) { if (ok[i]) { n++; if (wide) addVideo(g, u, label + " " + (i + 1), wide); else addShort(g, u, (window.ML_WORK || {})[prefix + (i + 1)], label, i + 1); } });
      return n;
    });
  }
  var groups = $$(".vgrid[data-prefix]");
  Promise.all(groups.map(function (g) { return loadGroup(g, false); }).concat([loadGroup($("#lglocal"), true)])).then(function (counts) {
    var shorts = 0;
    groups.forEach(function (g, i) { shorts += counts[i]; if (!counts[i]) g.closest(".tier").hidden = true; });
    var longLocal = counts[counts.length - 1];
    if (longLocal) $("#lgdrive").hidden = true; else $("#lglocal").hidden = true;
    if (!shorts) $("#noex").hidden = false;
  });

  /* ---------- reviews ---------- */
  (function () {
    var box = $("#rgrid"), data = window.ML_REVIEWS || [];
    data.forEach(function (r) {
      var stars = "★★★★★".slice(0, r[1]) + "☆☆☆☆☆".slice(0, 5 - r[1]);
      var name = r[0] || "Client";
      var av = r[3] ? h("img", { class: "rav", src: r[3], alt: "", width: 46, height: 46 }) : h("span", { class: "rav", text: String(name).trim().charAt(0).toUpperCase() || "M" });
      box.appendChild(h("article", { class: "card rev" },
        h("div", { class: "revbar" }, h("i"), h("i"), h("i")),
        h("div", { class: "revin" },
          h("div", { class: "revtop" }, av, h("div", {}, h("b", { text: name }), h("small", { text: r[4] || "Discord" }))),
          h("div", { class: "revstars" }, h("span", { class: "stars", text: stars }), h("span", { class: "revscore", text: r[1] + "/5" })),
          h("p", { text: r[2] }))));
    });
    var prev = $("#rPrev"), next = $("#rNext"), fill = $("#rbarFill");
    function step() { var c = box.querySelector(".rev"); return c ? c.getBoundingClientRect().width + 20 : 320; }
    function sync() {
      var max = box.scrollWidth - box.clientWidth;
      var w = max > 0 ? Math.max(12, (box.clientWidth / box.scrollWidth) * 100) : 100;
      var pos = max > 0 ? Math.max(0, Math.min(1, box.scrollLeft / max)) : 0;
      if (fill) { fill.style.width = w + "%"; fill.style.marginLeft = (pos * (100 - w)) + "%"; }
      if (prev) prev.disabled = box.scrollLeft <= 2;
      if (next) next.disabled = max <= 0 || box.scrollLeft >= max - 2;
    }
    if (prev) prev.addEventListener("click", function () { box.scrollBy({ left: -step(), behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { box.scrollBy({ left: step(), behavior: "smooth" }); });
    box.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync(); setTimeout(sync, 400);
  })();

  /* ---------- store state ---------- */
  var config = { paypal: false, paypalClientId: "", storeOpen: true, taxRate: 0.15 };
  var catalog = [], filter = "all", loaded = false;
  var cart = store.get("ml_cart_v1", []);
  if (!Array.isArray(cart)) cart = [];
  var cust = store.get("ml_cust", { name: "", email: "", discord: "", notes: "" });
  var view = "cart", doneInfo = null;
  var CAT = { short: "Short-form", long: "Long-form", pack: "Package" };

  function rate() { var t = Number(config.taxRate); if (!isFinite(t) || t < 0) t = 0.15; return t > 1 ? t / 100 : t; }
  function prod(sku) { for (var i = 0; i < catalog.length; i++) if (catalog[i].sku === sku) return catalog[i]; return null; }
  var BULK = {
    t1: { base: 5, voRate: 0.6, bundles: [[10, 45], [20, 85], [30, 125]] },
    t2: { base: 7, voRate: 0, bundles: [[10, 65], [20, 125], [30, 185]] },
    t3: { base: 10, voRate: 0, bundles: [[10, 90], [20, 170], [30, 260]] }
  };
  function bundlePrice(bundles, base, qty) {
    var dp = [0];
    for (var q = 1; q <= qty; q++) {
      var best = dp[q - 1] + base;
      for (var i = 0; i < bundles.length; i++) {
        var sz = bundles[i][0], pr = bundles[i][1];
        if (q >= sz && isFinite(dp[q - sz])) { var c = dp[q - sz] + pr; if (c < best) best = c; }
      }
      dp[q] = best;
    }
    return dp[qty];
  }
  // Bulk pricing: auto-applies at 10, 20 and 30 shorts.
  function bulkShortsPrice(sku, qty) {
    var b = BULK[sku]; if (!b || !b.bundles.length || qty < 10) return null;
    return bundlePrice(b.bundles, b.base, qty);
  }
  var coupon = store.get("ml_coupon", null);
  if (!coupon || typeof coupon !== "object" || !coupon.code) coupon = null;
  function couponUsable() { return !!(coupon && coupon.code && (!coupon.expires_at || Date.now() <= Date.parse(coupon.expires_at))); }
  function couponDiscount(subtotal) {
    if (!couponUsable()) return 0;
    if (subtotal < (Number(coupon.min_subtotal) || 0)) return 0;
    var raw = coupon.type === "fixed" ? Number(coupon.value) : subtotal * Number(coupon.value) / 100;
    return Math.max(0, Math.min(subtotal, r2(raw)));
  }
  function saveCart() { store.set("ml_cart_v1", cart); }
  function lines() {
    var out = [], subtotal = 0, bulkDiscount = 0;
    cart.forEach(function (c) {
      var p = prod(c.sku); if (!p) return;
      var vo = !!(c.vo && p.vo > 0), qty = Math.max(1, Math.min(p.max || 100, Math.floor(c.qty) || 1));
      var baseUnit = r2(p.price + (vo ? p.vo : 0));
      var bp = bulkShortsPrice(p.sku, qty);
      var deal = bp;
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
      if (bp != null) bulkDiscount += saving;
      out.push({ c: c, p: p, vo: vo, unit: unit, qty: qty, line: line, bulk: isBulk, saving: saving });
    });
    subtotal = r2(subtotal); bulkDiscount = r2(bulkDiscount);
    var discount = bulkDiscount;
    var cpDiscount = couponDiscount(subtotal);
    var taxable = r2(subtotal - cpDiscount);
    var tax = r2(taxable * rate());
    return { rows: out, subtotal: subtotal, tax: tax, total: r2(taxable + tax), discount: discount, bulkDiscount: bulkDiscount, coupon: couponUsable() ? coupon : null, couponDiscount: cpDiscount };
  }
  function syncCart() {
    var L = lines(); // drop items that no longer exist, clamp quantities
    if (loaded) { cart = L.rows.map(function (r) { r.c.qty = r.qty; r.c.vo = r.vo; return r.c; }); saveCart(); /* same objects, so drawer buttons keep pointing at the live cart */ }
    var n = cart.reduce(function (s, c) { return s + (Number(c.qty) || 0); }, 0);
    var cc = $("#cartCount"); cc.textContent = n ? (n > 99 ? "99+" : n) : ""; cc.dataset.n = n;
    $("#cartTotalBtn").textContent = usd(L.subtotal);
    return L;
  }
  function added(b) { // the button itself says it worked, then goes back
    if (!b || b.dataset.busy) return; var t = b.textContent, w = b.offsetWidth; b.dataset.busy = "1"; b.style.minWidth = w + "px"; b.textContent = "Added ✓"; b.classList.add("added");
    setTimeout(function () { b.textContent = t; b.classList.remove("added"); b.style.minWidth = ""; delete b.dataset.busy; }, 1300);
  }
  function addToCart(sku, qty, vo) {
    var p = prod(sku); if (!p) return;
    qty = Math.max(1, Math.floor(qty) || 1); vo = !!(vo && p.vo > 0);
    var hit = cart.filter(function (c) { return c.sku === sku && !!c.vo === vo; })[0];
    if (hit) hit.qty = Math.min(p.max || 100, (Number(hit.qty) || 0) + qty); else cart.push({ sku: sku, qty: Math.min(p.max || 100, qty), vo: vo });
    saveCart(); syncCart(); renderDrawer();
    var cc = $("#cartCount"); cc.animate && cc.animate([{ transform: "scale(1.6)" }, { transform: "scale(1)" }], { duration: 280 });
    toast(qty > 1 ? "Added " + qty + " × " + p.name : "Added " + p.name, "View cart", function () { openDrawer("cart"); });
  }

  /* ---------- store UI ---------- */
  function qtyCtl(val, max, onChange) {
    var inp = h("input", { type: "number", min: 1, max: max, value: val, inputmode: "numeric", "aria-label": "Quantity" });
    function set(v) { v = Math.max(1, Math.min(max, Math.floor(Number(v)) || 1)); inp.value = v; if (onChange) onChange(v); }
    var minus = h("button", { type: "button", "aria-label": "Decrease", text: "−", onclick: function () { set(Number(inp.value) - 1); } });
    var plus = h("button", { type: "button", "aria-label": "Increase", text: "+", onclick: function () { set(Number(inp.value) + 1); } });
    inp.addEventListener("change", function () { set(inp.value); });
    return { el: h("div", { class: "qty" }, minus, inp, plus), get: function () { return Math.max(1, Math.min(max, Math.floor(Number(inp.value)) || 1)); } };
  }
  function rangeCtl(val, min, max, onInput, onCommit) {
    var out = h("output", { text: val + " min" });
    var inp = h("input", { type: "range", min: min, max: max, step: 1, value: val, "aria-label": "Minutes of raw footage" });
    function get() { return Math.max(min, Math.min(max, Math.floor(Number(inp.value)) || min)); }
    function fill() { inp.style.setProperty("--p", (((get() - min) / (max - min)) * 100).toFixed(1) + "%"); }
    inp.addEventListener("input", function () { var v = get(); out.textContent = v + " min"; fill(); if (onInput) onInput(v); });
    inp.addEventListener("change", function () { if (onCommit) onCommit(get()); });
    fill();
    return { el: h("div", { class: "range" }, h("div", { class: "rangehead" }, h("span", { text: "Drag to pick minutes" }), out), inp), get: get };
  }
  function maxMinutes(p) { return Math.max(1, Math.min(600, p.max || 600)); }
  function renderStore() {
    var g = $("#pgrid"); g.textContent = "";
    var open = config.storeOpen;
    $("#notice").textContent = "";
    if (!open) $("#notice").appendChild(h("div", { class: "notice", text: "Store is closed. Check back soon or message us on Discord." }));
    else if (!config.paypal) $("#notice").appendChild(h("div", { class: "notice", text: "Checkout is being set up. Order on Discord." }));
    // Bulk deals: prices come from BULK, savings are worked out against the single price. Tapping a deal adds it to the cart.
    if (filter === "all" || filter === "short") {
      var deals = h("div", { class: "bulk card", role: "group", "aria-label": "Bulk pricing" },
        h("div", { class: "bulk-head" }, h("span", { class: "tag", text: "Bulk discount" }), h("h3", { text: "Buy more, pay less" }), h("p", { text: "Tap a deal to add it to your cart." })));
      ["t1", "t2", "t3"].forEach(function (sku) {
        var p = prod(sku), b = BULK[sku]; if (!p) return;
        var row = h("div", { class: "bulk-deals" });
        var low = Math.min.apply(null, b.bundles.map(function (d) { return d[1] / d[0]; })); // highlight the lowest price per short
        b.bundles.forEach(function (d) {
          var save = r2(b.base * d[0] - d[1]), best = d[1] / d[0] === low;
          row.appendChild(h("button", { class: "bulk-deal" + (best ? " best" : ""), type: "button", disabled: !open, "aria-label": "Add " + d[0] + " " + p.name + "s for $" + d[1] + ", save $" + save, onclick: function (e) { addToCart(sku, d[0], false); var b = e.currentTarget; b.classList.add("picked"); setTimeout(function () { b.classList.remove("picked"); }, 1300); } },
            h("span", { class: "bd-n", text: d[0] + " shorts" }), h("b", { text: "$" + d[1] }),
            h("span", { class: "bd-e", text: usd(d[1] / d[0]) + " each" }), h("span", { class: "bd-s", text: "Save $" + save })));
        });
        deals.appendChild(h("div", { class: "bulk-row" }, h("div", { class: "bulk-name" }, h("b", { text: p.name.replace(/ Short$/, "") }), h("small", { text: usd(b.base) + " each normally" })), row));
      });
      $("#notice").appendChild(deals);
    }
    var list = catalog.filter(function (p) { return filter === "all" || p.cat === filter; });
    var HEADS = { short: ["Shorts", "One video at a time"], long: ["Long-form and trailers", "Full YouTube edits and server trailers"], pack: ["Packages", "Shorts plus account management"] }, lastCat = "";
    function trailer() {
      g.appendChild(h("article", { class: "card glow prod rv in half", style: "--i:" + g.children.length },
        h("div", { class: "cat", text: "Custom" }), h("h3", { text: "Server Trailer" }),
        h("div", { class: "price" }, "$20+", h("small", { text: "/ video" })),
        h("ul", {}, h("li", { text: "1–5 minute trailer" }), h("li", { text: "Animations included" }), h("li", { text: "1 revision, 2–3 day turnaround" })),
        h("a", { class: "btn alt", href: "#contact", "data-plan": "Server Trailer", text: "Request a quote", onclick: function () { $("#plan").value = "Server Trailer"; } })));
    }
    var ORDER = ["short", "long", "pack"];
    list = list.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return ORDER.indexOf(a[0].cat) - ORDER.indexOf(b[0].cat) || a[1] - b[1]; }).map(function (x) { return x[0]; });
    list.forEach(function (p) {
      if (p.cat !== lastCat) {
        if (lastCat === "long") trailer();
        if (filter === "all" && HEADS[p.cat]) g.appendChild(h("div", { class: "phead" }, h("h3", { text: HEADS[p.cat][0] }), h("p", { text: HEADS[p.cat][1] })));
        lastCat = p.cat;
      }
      var isLong = p.cat === "long";
      var q = isLong ? rangeCtl(10, 1, maxMinutes(p)) : qtyCtl(1, p.max || 100);
      var vo = p.vo > 0 ? h("input", { type: "checkbox" }) : null;
      var pts = h("ul"); (p.points || []).forEach(function (t) { pts.appendChild(h("li", { text: t })); });
      var bulk = BULK[p.sku] && BULK[p.sku].bundles;
      if (bulk && bulk.length) pts.appendChild(h("li", { text: "Cheaper per short from 10 (see deals above)" }));
      var add = h("button", { class: "btn", type: "button", text: "Add to cart", disabled: !open, onclick: function () { addToCart(p.sku, q.get(), vo && vo.checked); added(add); } });
      var card = h("article", { class: "card glow prod rv in" + (p.hot ? " hot" : "") + (isLong ? " half" : p.cat === "pack" ? " third" : ""), style: "--i:" + g.children.length },
        p.hot ? h("span", { class: "tag ribbon", text: "Most booked" }) : null,
        h("div", { class: "cat", text: CAT[p.cat] || p.cat }),
        h("h3", { text: p.name }),
        h("div", { class: "price" }, usd(p.price), h("small", { text: p.per || "/ pack" })),
        pts,
        vo ? h("label", { class: "vo" }, vo, h("span", { text: "Human voiceover +" + usd(p.vo) + (isLong ? " per min" : " each") })) : null,
        isLong ? h("div", { class: "qlab", text: "Minutes of raw footage (max 600)" }) : null,
        h("div", { class: "buy" + (isLong ? " long" : "") }, q.el, add));
      g.appendChild(card); enhance(card);
    });
    if (lastCat === "long") trailer();
    if (!list.length) g.appendChild(h("div", { class: "storemsg card", style: "grid-column:1/-1", text: "Nothing here yet." }));
  }
  async function loadStore() {
    try {
      var res = await Promise.all([api("/api/config"), api("/api/catalog")]);
      config = res[0]; catalog = Array.isArray(res[1]) ? res[1] : []; loaded = true;
      syncCart(); renderStore(); renderDrawer();
    } catch (e) {
      var g = $("#pgrid"); g.textContent = "";
      g.appendChild(h("div", { class: "storemsg card", style: "grid-column:1/-1" },
        h("p", { text: e.message }),
        h("button", { class: "btn sm", type: "button", text: "Try again", onclick: function () { g.textContent = "Loading the store…"; loadStore(); } }),
        " ", h("a", { class: "btn alt sm", href: "https://discord.gg/motionlab", target: "_blank", rel: "noopener", text: "Order on Discord" })));
    }
  }
  $$("#filters .chip").forEach(function (b) {
    b.addEventListener("click", function () { setFilter(b.dataset.f); });
  });
  function setFilter(f) {
    filter = f; $$("#filters .chip").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.f === f); });
    if (loaded) renderStore();
  }
  $$("[data-buy]").forEach(function (b) { b.addEventListener("click", function () { if (!prod(b.dataset.buy)) { location.hash = "#store"; return; } addToCart(b.dataset.buy, 1, false); openDrawer("cart"); }); });
  $$("[data-filter]").forEach(function (a) { a.addEventListener("click", function () { setFilter(a.dataset.filter); }); });
  $$("[data-plan]").forEach(function (a) { a.addEventListener("click", function () { $("#plan").value = a.dataset.plan; }); });

  /* ---------- drawer: cart -> checkout -> done ---------- */
  var drawer = $("#drawer"), veil = $("#veil"), dlg = $("#trackDlg"), lastFocus = null, pollT = null;
  function openDrawer(v) {
    lastFocus = document.activeElement; if (v) view = v; $("#toast").classList.remove("on");
    closeTrack(true); drawer.classList.add("on"); veil.classList.add("on"); drawer.setAttribute("aria-hidden", "false"); renderDrawer();
    setTimeout(function () { $("#dClose").focus(); }, 50);
  }
  function closeDrawer() {
    drawer.classList.remove("on"); drawer.setAttribute("aria-hidden", "true");
    if (!dlg.classList.contains("on")) veil.classList.remove("on");
    if (view === "done") view = "cart";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $("#cartBtn").addEventListener("click", function () { openDrawer("cart"); });
  $("#openCart").addEventListener("click", function () { openDrawer("cart"); });
  $("#dClose").addEventListener("click", closeDrawer);

  function totalsBlock(L) {
    var els = [];
    els.push(h("div", {}, h("span", { text: "Subtotal" }), h("span", { text: usd(r2(L.subtotal + (L.bulkDiscount || 0))) })));
    if (L.bulkDiscount && L.bulkDiscount > 0) els.push(h("div", { class: "save" }, h("span", { text: "Bulk discount" }), h("span", { text: "-" + usd(L.bulkDiscount) })));
    if (L.coupon && L.couponDiscount > 0) els.push(h("div", { class: "save" }, h("span", { text: "Coupon (" + L.coupon.code + ")" }), h("span", { text: "-" + usd(L.couponDiscount) })));
    els.push(h("div", {}, h("span", { text: "Tax (" + Math.round(rate() * 1000) / 10 + "%)" }), h("span", { text: usd(L.tax) })));
    els.push(h("div", { class: "grand" }, h("span", { text: "Total" }), h("span", { text: usd(L.total) })));
    return h.apply(null, ["div", { class: "sums" }].concat(els));
  }
  function couponBox(L) {
    var box = h("div", { class: "coupon-box" });
    if (L.coupon && L.couponDiscount > 0) {
      box.appendChild(h("div", { class: "coupon-applied" },
        h("span", {}, "Coupon ", h("b", { text: L.coupon.code }), " applied"),
        h("button", { class: "rm", type: "button", text: "Remove", onclick: function () { coupon = null; store.set("ml_coupon", null); renderDrawer(); } })));
      return box;
    }
    var inp = h("input", { type: "text", maxlength: 24, placeholder: "Coupon code", value: coupon && coupon.code ? coupon.code : "", autocomplete: "off", "aria-label": "Coupon code" });
    var msg = h("div", { class: "coupon-msg", role: "status" });
    var btn = h("button", { class: "btn alt sm", type: "button", text: "Apply", onclick: async function () {
      var code = inp.value.trim().toUpperCase();
      if (!code) { msg.textContent = "Enter a coupon code."; return; }
      btn.disabled = true; msg.textContent = "Checking…";
      try {
        var r = await api("/api/coupon/validate", { code: code, items: L.rows.map(function (x) { return { sku: x.p.sku, qty: x.qty, vo: x.vo }; }) });
        coupon = r.coupon || { code: r.code, type: r.type, value: r.value, min_subtotal: r.min_subtotal || 0 };
        store.set("ml_coupon", coupon);
        renderDrawer();
      } catch (e) { btn.disabled = false; msg.textContent = e.message; }
    } });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); btn.click(); } });
    box.appendChild(h("div", { class: "coupon-row" }, inp, btn));
    if (coupon && coupon.code) box.appendChild(h("div", { class: "coupon-msg", text: "This coupon needs a subtotal of at least $" + Number(coupon.min_subtotal || 0).toFixed(2) + "." }));
    box.appendChild(msg);
    return box;
  }
  var BADGE = { t1: "T1", t2: "T2", t3: "T3", roblox: "RB", "long": "LF" };
  function badge(p) { var m = /(\d+)x/.exec(p.name); return h("span", { class: "pbadge", "aria-hidden": "true", text: BADGE[p.sku] || (m ? m[1] + "×" : p.name.charAt(0)) }); }
  // If a few more shorts reach a bulk deal, say what they really cost
  function nudge(r) {
    var b = BULK[r.p.sku]; if (!b || r.vo) return null;
    for (var i = 0; i < b.bundles.length; i++) {
      var n = b.bundles[i][0], more = n - r.qty; if (more < 1) continue;
      if (more > 4) return null;
      var extra = r2(b.bundles[i][1] - r.line); if (extra >= r2(b.base * more)) return null;
      return h("button", { class: "nudge", type: "button", onclick: function () { r.c.qty = n; saveCart(); renderDrawer(); } },
        h("span", { text: extra <= 0 ? "Get " + more + " more for free" : "Get " + more + " more for only " + usd(extra) }), h("b", { text: "Make it " + n }));
    }
    return null;
  }
  function stepsBar(n) {
    var o = h("ol", { class: "cksteps", "aria-label": "Checkout progress" });
    ["Cart", "Pay", "Done"].forEach(function (t, i) { o.appendChild(h("li", { class: i + 1 < n ? "past" : i + 1 === n ? "now" : "", "aria-current": i + 1 === n ? "step" : null }, h("i", { text: i + 1 < n ? "✓" : String(i + 1) }), h("span", { text: t }))); });
    return o;
  }
  function renderDrawer() {
    var body = $("#dBody"), foot = $("#dFoot"); body.textContent = ""; foot.textContent = ""; foot.hidden = false;
    var L = syncCart();
    if (view === "checkout" && !L.rows.length) view = "cart";
    drawer.classList.toggle("wide", view === "checkout");
    var sb = $("#dSteps"); if (sb) sb.remove();
    if (view !== "cart" || L.rows.length) { sb = stepsBar(view === "cart" ? 1 : view === "checkout" ? 2 : 4); sb.id = "dSteps"; body.parentNode.insertBefore(sb, body); }
    if (view === "cart") {
      $("#dTitle").textContent = "Your cart";
      if (!L.rows.length) {
        body.appendChild(h("div", { class: "empty" }, h("b", { text: "Your cart is empty" }), h("p", { text: "Add a short, pack or long-form." }), h("a", { class: "btn", href: "#store", text: "Browse the store", onclick: closeDrawer })));
        foot.hidden = true; return;
      }
      var sumsWrap = h("div");
      L.rows.forEach(function (r) {
        var isLong = r.p.cat === "long";
        var smallText = isLong ? (r.qty + " min × " + usd(r.unit)) : (usd(r.unit) + " × " + r.qty + (r.bulk ? " · bulk price" : ""));
        var small = h("small", { text: smallText });
        var tot = h("div", { class: "tot", text: usd(r.line) });
        var q = isLong ? rangeCtl(r.qty, 1, maxMinutes(r.p), function (v) {
          r.qty = v; r.c.qty = v; r.line = r2(r.unit * v); saveCart();
          small.textContent = v + " min × " + usd(r.unit); tot.textContent = usd(r.line);
          var NL = syncCart(); sumsWrap.textContent = ""; sumsWrap.appendChild(totalsBlock(NL));
        }, function () { renderDrawer(); }) : qtyCtl(r.qty, r.p.max || 100, function (v) { r.c.qty = v; saveCart(); renderDrawer(); });
        body.appendChild(h("div", { class: "line" }, badge(r.p),
          h("div", {}, h("b", { text: r.p.name + (r.vo ? " (human voiceover)" : "") }), h("br"), small),
          tot,
          h("div", { class: "ctl" }, q.el, h("button", { class: "rm", type: "button", text: "Remove", onclick: function () { cart = cart.filter(function (x) { return x !== r.c; }); saveCart(); renderDrawer(); } })), nudge(r)));
      });
      sumsWrap.appendChild(totalsBlock(L));
      foot.appendChild(couponBox(L));
      foot.appendChild(sumsWrap);
      foot.appendChild(h("button", { class: "btn", type: "button", style: "width:100%;margin-top:16px", text: config.storeOpen ? "Continue to checkout" : "Store closed", disabled: !config.storeOpen || !config.paypal, onclick: function () { view = "checkout"; renderDrawer(); } }));
      if (!config.paypal) foot.appendChild(h("p", { class: "fine", text: "Online checkout isn't available right now. Message us on Discord to order." }));
      else foot.appendChild(h("p", { class: "fine", text: "Secure checkout with PayPal or debit/credit card." }));
    } else if (view === "checkout") {
      $("#dTitle").textContent = "Checkout"; foot.hidden = true;
      function fld(label, name, opts) {
        var note = h("small", { class: "fnote", id: "fn-" + name, text: opts.note || "" });
        var inp = h(opts.area ? "textarea" : "input", { name: name, id: "ck-" + name, maxlength: opts.max, autocomplete: opts.ac, type: opts.type, placeholder: opts.ph, inputmode: opts.type === "email" ? "email" : null, "aria-describedby": "fn-" + name });
        inp.value = cust[name] || "";
        inp.addEventListener("input", function () { cust[name] = inp.value; store.set("ml_cust", cust); setErr(""); if (inp.getAttribute("aria-invalid")) check(); });
        function check() { // only after they leave the field, so nobody is told off while typing
          var bad = opts.check ? opts.check(inp.value.trim()) : "";
          if (bad) inp.setAttribute("aria-invalid", "true"); else inp.removeAttribute("aria-invalid");
          note.textContent = bad || opts.note || ""; note.classList.toggle("bad", !!bad);
        }
        inp.addEventListener("blur", function () { if (inp.value.trim()) check(); }); inp.mlCheck = check;
        return h("label", { class: "field" }, h("span", {}, label, opts.opt ? h("em", { text: "Optional" }) : null), inp, note);
      }
      var form = h("div", { class: "ckform" }), side = h("aside", { class: "ckside", "aria-label": "Order summary" });
      form.appendChild(h("h4", { text: "Your details" }));
      form.appendChild(h("div", { class: "ck2" },
        fld("Name", "name", { max: 80, ac: "name", check: function (v) { return v ? "" : "Enter your name."; } }),
        fld("Email", "email", { max: 120, ac: "email", type: "email", note: "Your invoice and updates go here.", check: function (v) { return okEmail(v) ? "" : "Enter a valid email, like name@gmail.com."; } })));
      form.appendChild(fld("Discord username", "discord", { max: 60, opt: true, note: "So your editor can reach you faster." }));
      form.appendChild(fld("Notes for your editor", "notes", { max: 1500, area: true, opt: true, ph: "Server IP, what to show, links to footage or styles you like" }));
      form.appendChild(h("h4", { text: "Payment" }));
      form.appendChild(h("div", { class: "err", id: "ppErr", role: "alert" }));
      form.appendChild(h("div", { id: "pp" }, h("p", { class: "fine pload", text: "Loading secure payment…" })));
      form.appendChild(h("p", { class: "fine" }, "PayPal handles your payment, so we never see your card details. By ordering you agree to our ", h("a", { href: "terms.html", target: "_blank", rel: "noopener", text: "Terms of Service" }), "."));
      side.appendChild(h("div", { class: "ckhead" }, h("h4", { text: "Your order" }), h("button", { class: "rm", type: "button", text: "Edit cart", onclick: function () { view = "cart"; renderDrawer(); } })));
      L.rows.forEach(function (r) {
        side.appendChild(h("div", { class: "ckitem" }, badge(r.p), h("div", {}, h("b", { text: r.p.name }), h("small", { text: (r.p.cat === "long" ? r.qty + " minutes" : "Quantity " + r.qty) + (r.vo ? ", human voiceover" : "") })), h("span", { text: usd(r2(r.line + (r.saving || 0))) })));
      });
      side.appendChild(totalsBlock(L));
      var next = h("ol", { class: "cknext" }); ["Get your order ID and invoice by email", "Chat with your editor from Track order", "Most orders arrive in 2–3 days"].forEach(function (t) { next.appendChild(h("li", { text: t })); });
      side.appendChild(h("h4", { class: "nexth", text: "What happens next" })); side.appendChild(next);
      body.appendChild(h("div", { class: "ck" }, form, side)); body.scrollTop = 0;
      mountPayPal();
    } else if (view === "done") {
      $("#dTitle").textContent = "Order placed"; foot.hidden = true;
      var d = doneInfo || {};
      var ok = h("div", { class: "ok" });
      ok.innerHTML = '<div class="big"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg></div>';
      ok.appendChild(h("h3", { text: "Payment received!" }));
      ok.appendChild(h("p", { text: "Thank you. We'll assign an editor shortly. Save your order ID to track progress and chat with your editor." }));
      ok.appendChild(h("p", { class: "fine" }, "Need help? Email ", h("a", { href: "mailto:help@motion-lab.in", text: "help@motion-lab.in", style: "color:var(--red);text-decoration:underline" }), ". Add us to your contacts so order updates do not go to spam."));
      ok.appendChild(h("div", { class: "id", text: d.orderId || "" }));
      var inv = h("a", { class: "btn alt", href: "#", target: "_blank", rel: "noopener", text: "View invoice", hidden: true });
      ok.appendChild(h("div", { style: "display:grid;gap:12px;margin-top:10px" },
        h("button", { class: "btn", type: "button", text: "Track order & chat", onclick: function () { closeDrawer(); openTrack({ orderId: d.orderId, token: d.token }); } }), inv,
        h("button", { class: "btn alt", type: "button", text: "Keep shopping", onclick: function () { closeDrawer(); } })));
      body.appendChild(ok);
      if (d.orderId && d.token) api("/api/track", { orderId: d.orderId, token: d.token }).then(function (o) { if (o.invoiceUrl) { inv.href = API + o.invoiceUrl; inv.hidden = false; } }).catch(function () {});
    }
  }

  /* ---------- PayPal ---------- */
  var ppPromise = null, ppButtons = null;
  function loadPayPal() {
    if (window.paypal && window.paypal.Buttons) return Promise.resolve(window.paypal);
    if (ppPromise) return ppPromise;
    ppPromise = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "https://www.paypal.com/sdk/js?client-id=" + encodeURIComponent(config.paypalClientId) + "&currency=USD&intent=capture&components=buttons";
      s.onload = function () { window.paypal ? res(window.paypal) : rej(new Error("PayPal failed to load.")); };
      s.onerror = function () { ppPromise = null; rej(new Error("PayPal couldn't load. Turn off any ad blocker and try again, or order on Discord or email help@motion-lab.in.")); };
      document.head.appendChild(s);
    });
    return ppPromise;
  }
  function setErr(m) { var e = $("#ppErr"); if (e) e.textContent = m || ""; }
  function validateCust() {
    if (!String(cust.name || "").trim()) return "Please enter your name.";
    if (!okEmail(String(cust.email || "").trim())) return "Please enter a valid email.";
    return "";
  }
  function mountPayPal() {
    var box = $("#pp"); if (!box) return;
    if (!config.paypal || !config.paypalClientId) { box.textContent = ""; box.appendChild(h("p", { class: "err", text: "Checkout isn't available right now. Please order on Discord or email help@motion-lab.in." })); return; }
    var pending = null;
    loadPayPal().then(function (paypal) {
      var b = $("#pp"); if (!b || view !== "checkout") return; b.textContent = "";
      if (ppButtons && ppButtons.close) { try { ppButtons.close(); } catch (e) {} }
      ppButtons = paypal.Buttons({
        style: { layout: "vertical", shape: "rect", label: "paypal" },
        onClick: function (data, actions) {
          var e = validateCust();
          if (e) { setErr(e); ["email", "name"].forEach(function (n) { var x = $("#ck-" + n); if (x && x.mlCheck) { x.mlCheck(); if (x.getAttribute("aria-invalid")) x.focus(); } }); return actions.reject(); }
          setErr(""); return actions.resolve();
        },
        createOrder: async function () {
          var L = lines();
          try {
            var d = await api("/api/checkout/paypal/create", {
              name: String(cust.name).trim(), email: String(cust.email).trim(), discord: String(cust.discord || "").trim(), notes: String(cust.notes || "").trim(),
              coupon: L.coupon && L.couponDiscount > 0 ? L.coupon.code : "",
              items: L.rows.map(function (r) { return { sku: r.p.sku, qty: r.qty, vo: r.vo }; })
            });
            pending = d; return d.paypalOrderId;
          } catch (e) { setErr(e.message); throw e; }
        },
        onApprove: async function (data) {
          var d = await api("/api/checkout/paypal/capture", { orderId: pending.orderId, paypalOrderId: data.orderID });
          var list = store.get("ml_orders", []); if (!Array.isArray(list)) list = [];
          list = list.filter(function (x) { return x.id !== d.orderId; }); list.unshift({ id: d.orderId, token: d.token });
          store.set("ml_orders", list.slice(0, 8));
          cart = []; saveCart(); coupon = null; store.set("ml_coupon", null); doneInfo = d; view = "done"; syncCart(); renderDrawer();
        },
        onCancel: function () { toast("Payment cancelled. Your cart is still saved."); },
        onError: function (err) { setErr((err && err.message) ? err.message : "Something went wrong with the payment. You haven't been charged."); }
      });
      if (ppButtons.isEligible && !ppButtons.isEligible()) { b.appendChild(h("p", { class: "err", text: "PayPal isn't available in this browser. Please order on Discord or email help@motion-lab.in." })); return; }
      ppButtons.render("#pp");
    }).catch(function (e) { var b = $("#pp"); if (b) { b.textContent = ""; b.appendChild(h("p", { class: "err", text: e.message })); } });
  }

  /* ---------- order tracking + chat ---------- */
  var STEPS = { awaiting_payment: 0, order_confirmed: 1, queued: 1, in_progress: 2, in_review: 3, delivered: 4, cancelled: 0 };
  var creds = null;
  function closeTrack(keepVeil) {
    dlg.classList.remove("on"); dlg.setAttribute("aria-hidden", "true"); clearInterval(pollT); creds = null;
    if (!keepVeil && !drawer.classList.contains("on")) veil.classList.remove("on");
  }
  function openTrack(c) {
    drawer.classList.remove("on"); drawer.setAttribute("aria-hidden", "true");
    lastFocus = document.activeElement; dlg.classList.add("on"); dlg.setAttribute("aria-hidden", "false"); veil.classList.add("on");
    c && c.orderId && (c.token || c.email) ? lookup(c) : trackForm();
  }
  function trackForm(msg) {
    creds = null; clearInterval(pollT);
    var body = $("#tBody"); body.textContent = "";
    var saved = store.get("ml_orders", []); if (!Array.isArray(saved)) saved = [];
    if (saved.length) {
      body.appendChild(h("div", { class: "qlab", text: "Your recent orders" }));
      var rec = h("div", { class: "rec" });
      saved.forEach(function (s) { rec.appendChild(h("button", { class: "chip", type: "button", text: s.id, onclick: function () { lookup({ orderId: s.id, token: s.token }); } })); });
      body.appendChild(rec);
    }
    var id = h("input", { name: "orderId", placeholder: "ML-XXXXXXXX", autocomplete: "off", maxlength: 30 });
    var em = h("input", { name: "email", type: "email", placeholder: "you@example.com", autocomplete: "email", maxlength: 120 });
    var er = h("div", { class: "err", role: "alert", text: msg || "" });
    var f = h("form", { novalidate: true }, h("label", { class: "field" }, h("span", { text: "Order ID" }), id), h("label", { class: "field" }, h("span", { text: "Email used at checkout" }), em), er,
      h("button", { class: "btn", type: "submit", text: "Find my order", style: "width:100%" }));
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!id.value.trim() || !okEmail(em.value.trim())) { er.textContent = "Enter your order ID and the email you used."; return; }
      lookup({ orderId: id.value.trim().toUpperCase(), email: em.value.trim() });
    });
    body.appendChild(f); body.appendChild(h("p", { class: "fine" }, "Need help with an order? Email ", h("a", { href: "mailto:help@motion-lab.in", text: "help@motion-lab.in", style: "color:var(--red);text-decoration:underline" }), ".")); setTimeout(function () { id.focus(); }, 60);
  }
  async function lookup(c) {
    var body = $("#tBody"); body.textContent = "Looking up your order…";
    try {
      var o = await api("/api/track", c.token ? { orderId: c.orderId, token: c.token } : { orderId: c.orderId, email: c.email });
      creds = c; buildOrder(o);
      clearInterval(pollT);
      pollT = setInterval(function () {
        if (!creds || !dlg.classList.contains("on")) return;
        api("/api/track", creds.token ? { orderId: creds.orderId, token: creds.token } : { orderId: creds.orderId, email: creds.email }).then(fillOrder).catch(function () {});
      }, 12000);
    } catch (e) { trackForm(e.message); }
  }
  function buildOrder(o) {
    var body = $("#tBody"); body.textContent = "";
    body.appendChild(h("div", { id: "oHead" }));
    body.appendChild(h("div", { class: "sec", id: "oItems" }));
    body.appendChild(h("div", { class: "sec", id: "oChat" }));
    body.appendChild(h("div", { class: "sec", id: "oTime" }));
    body.appendChild(h("button", { class: "btn alt sm", type: "button", style: "margin-top:22px", text: "← Look up another order", onclick: function () { trackForm(); } }));
    fillOrder(o, true);
  }
  function fillOrder(o, first) {
    var head = $("#oHead"); if (!head) return;
    head.textContent = "";
    head.appendChild(h("div", { style: "display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap" },
      h("div", {}, h("div", { class: "qlab", text: "Order" }), h("b", { style: "font:700 20px var(--mono)", text: o.id })),
      h("span", { class: "status", text: o.payStatus === "refunded" ? "Refunded" : (o.statusLabel || o.status) })));
    var n = STEPS[o.status] || 0, st = h("div", { class: "steps", "aria-hidden": "true" });
    for (var i = 1; i <= 4; i++) st.appendChild(h("i", { class: i <= n ? "on" : "" }));
    head.appendChild(st);
    head.appendChild(h("div", { class: "qlab", style: "display:flex;justify-content:space-between" }, h("span", { text: "Queued" }), h("span", { text: "In progress" }), h("span", { text: "In review" }), h("span", { text: "Delivered" })));
    var it = $("#oItems"); it.textContent = "";
    it.appendChild(h("h4", { text: "Items" }));
    (o.items || []).forEach(function (i2) { it.appendChild(h("div", { style: "display:flex;justify-content:space-between;gap:12px;padding:4px 0" }, h("span", { text: i2.qty + " × " + i2.name }), h("b", { text: usd(i2.line) }))); });
    if (o.subtotal != null) it.appendChild(h("div", { style: "display:flex;justify-content:space-between;gap:12px;padding:4px 0;color:var(--mute)" }, h("span", { text: "Subtotal" }), h("span", { text: usd(o.subtotal) })));
    if (o.couponDiscount > 0) it.appendChild(h("div", { style: "display:flex;justify-content:space-between;gap:12px;padding:4px 0;color:var(--mute)" }, h("span", { text: "Coupon" + (o.coupon ? " (" + o.coupon + ")" : "") }), h("span", { text: "-" + usd(o.couponDiscount) })));
    if (o.tax != null) it.appendChild(h("div", { style: "display:flex;justify-content:space-between;gap:12px;padding:4px 0;color:var(--mute)" }, h("span", { text: "Tax" }), h("span", { text: usd(o.tax) })));
    it.appendChild(h("div", { style: "display:flex;justify-content:space-between;padding-top:8px;margin-top:6px;border-top:2px solid var(--bd);font-weight:800" }, h("span", { text: "Total paid" }), h("span", { text: usd(o.total) })));
    if (o.invoiceUrl) it.appendChild(h("a", { class: "btn alt sm", style: "margin-top:14px", href: API + o.invoiceUrl, target: "_blank", rel: "noopener", text: "View invoice " + (o.invoiceNo || "") }));
    var chat = $("#oChat"), prev = $("#tMsg") ? $("#tMsg").value : "", hadFocus = document.activeElement && document.activeElement.id === "tMsg";
    var wasBottom = true, oldBox = $("#chatBox"); if (oldBox) wasBottom = oldBox.scrollTop + oldBox.clientHeight >= oldBox.scrollHeight - 40;
    chat.textContent = ""; chat.appendChild(h("h4", { text: "Chat with your editor" }));
    var box = h("div", { class: "chat", id: "chatBox" });
    (o.messages || []).forEach(function (m) {
      var who = m.sender === "customer" ? "You" : m.sender === "system" ? "MotionLab" : m.sender === "admin" ? "MotionLab team" : "Editor";
      var sm = h("small", {}, who + " · " + new Date(m.created_at).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
      if (m.sender === "customer") sm.appendChild(h("span", { class: "tk" + (m.read_at ? " rd" : ""), title: m.read_at ? "Read by the team" : "Sent", text: m.read_at ? " ✓✓" : " ✓" }));
      var el = h("div", { class: "msg " + (m.sender === "customer" ? "me" : m.sender === "system" ? "system" : "") }, sm);
      linkText(m.body).forEach(function (n) { el.appendChild(n); });
      box.appendChild(el);
    });
    if (!(o.messages || []).length) box.appendChild(h("div", { class: "msg system", text: "No messages yet." }));
    chat.appendChild(box);
    if (first || wasBottom) box.scrollTop = box.scrollHeight;
    if (o.payStatus === "paid" && o.status === "delivered") chat.appendChild(h("p", { class: "fine", text: "This order is delivered, so the chat is closed." }));
    else if (o.payStatus === "paid") {
      var inp = h("input", { id: "tMsg", maxlength: 1000, placeholder: "Message your editor…", autocomplete: "off" }); inp.value = prev;
      var send = async function () {
        var t = inp.value.trim(); if (!t || !creds) return;
        try {
          await api("/api/orders/" + encodeURIComponent(creds.orderId) + "/messages", creds.token ? { token: creds.token, body: t } : { email: creds.email, body: t });
          inp.value = "";
          var o2 = await api("/api/track", creds.token ? { orderId: creds.orderId, token: creds.token } : { orderId: creds.orderId, email: creds.email }); fillOrder(o2, true);
        } catch (e) { toast(e.message); }
      };
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") send(); });
      chat.appendChild(h("div", { class: "sendrow" }, inp, h("button", { class: "btn sm", type: "button", text: "Send", onclick: send })));
      if (hadFocus) inp.focus();
    } else chat.appendChild(h("p", { class: "fine", text: "Chat opens once your payment is confirmed." }));
    var tl = $("#oTime"); tl.textContent = ""; tl.appendChild(h("h4", { text: "Timeline" }));
    var ul = h("ul", { class: "tl" });
    (o.events || []).forEach(function (e) { ul.appendChild(h("li", { text: new Date(e.created_at).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + " · " + e.label })); });
    tl.appendChild(ul);
  }
  ["#trackBtn", "#navTrack", "#footTrack"].forEach(function (s) {
    $(s).addEventListener("click", function (e) { e.preventDefault(); document.body.classList.remove("menu"); openTrack(); });
  });
  $("#tClose").addEventListener("click", function () { closeTrack(); });
  veil.addEventListener("click", function () { closeDrawer(); closeTrack(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeDrawer(); closeTrack(); } });
  if (location.hash === "#track") openTrack();

  /* ---------- contact form ---------- */
  $("#contactForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    var f = e.target, er = $("#cErr"), btn = $("#cBtn");
    var b = { name: f.name.value.trim(), email: f.email.value.trim(), plan: f.plan.value, message: f.message.value.trim() };
    if (!b.name || !okEmail(b.email) || !b.message) { er.textContent = "Please fill in your name, a valid email and a message."; return; }
    er.textContent = ""; btn.disabled = true; btn.textContent = "Sending…";
    try { await api("/api/contact", b); f.reset(); toast("Message sent! We'll reply soon."); btn.textContent = "Sent ✓"; setTimeout(function () { btn.textContent = "Send message"; btn.disabled = false; }, 2500); }
    catch (x) { er.textContent = x.message; btn.textContent = "Send message"; btn.disabled = false; }
  });

  /* ---------- motion: stagger, count-up, tilt, parallax, progress ---------- */
  function enhance(el) { /* no hover tilt on purpose */ }
  
  // staggered reveals + direction variants
  $$(".grid4,.faq,.rgrid").forEach(function (g) { Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--d", (i % 6) * 0.08 + "s"); }); });
  $$(".svc").forEach(function (c, i) { c.dataset.rv = "zoom"; });
  var cw = $(".contact .wrap"); if (cw) { cw.children[0].dataset.rv = "left"; cw.children[1].dataset.rv = "right"; }
  $$(".tier h3").forEach(function (c) { c.dataset.rv = "left"; });
  // stat count-up
  var stats = $$(".num b[data-to]");
  function runCount(b) {
    var to = parseFloat(b.dataset.to), dec = +b.dataset.dec || 0, pre = b.dataset.pre || "", suf = b.dataset.suf || "", t0 = null, dur = 1400;
    function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); b.textContent = pre + (to * e).toFixed(dec) + suf; if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if (!reduce && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { runCount(x.target); co.unobserve(x.target); } }); }, { threshold: .6 });
    stats.forEach(function (b) { co.observe(b); });
  }
  // client results: one pixel player per real player; they fill in while the number counts up, and hop on hover or tap
  $$(".crowd").forEach(function (c) {
    var n = +c.dataset.n, old = +c.dataset.old, box = c.closest(".rnum"), hot = $(".hot", box) || box.querySelector(".hot"), end = hot.textContent, suf = end.replace(/[0-9]/g, "");
    for (var i = 0; i < n; i++) c.appendChild(h("i", { class: i < old ? "old" : ["", "b", "c", "", "b"][(i * 7 + (i >> 2)) % 5], style: "--n:" + i + ";--x:" + (i % 18) }));
    if (reduce || !("IntersectionObserver" in window)) { c.classList.add("done"); return; }
    var busy = true; hot.style.minWidth = hot.offsetWidth + "px";
    function hop() { if (busy) return; busy = true; c.classList.add("hop"); setTimeout(function () { c.classList.remove("hop"); busy = false; }, 860); }
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect(); c.classList.add("go");
      var t0 = 0, dur = n * 17 + 200;
      requestAnimationFrame(function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur); hot.textContent = Math.round(old + (n - old) * k) + (k < 1 ? "" : suf); if (k < 1) requestAnimationFrame(step); else { hot.textContent = end; setTimeout(function () { c.classList.add("done"); c.classList.remove("go"); busy = false; }, 250); } });
    }, { threshold: .5 });
    io.observe(box); box.addEventListener("pointerenter", hop); box.addEventListener("click", hop);
  });
  // sticky nav state, hero parallax
  var nav = $("#nav"), heroEl = $(".hero"), heroIn = $(".hero .inner"), ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset, max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    nav.classList.toggle("stuck", y > 40);
    if (heroIn && !reduce) {
      var hh = heroEl.offsetHeight;
      if (y < hh) { heroIn.style.transform = "translate3d(0," + (y * .22).toFixed(1) + "px,0)"; heroIn.style.opacity = Math.max(0, 1 - y / (hh * .75)).toFixed(3); }
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- help chat widget (MotionLab support, admin "Chaze") ---------- */
  (function () {
    var wrap = $("#helpWrap"), fab = $("#helpFab"), panel = $("#helpPanel"), body = $("#helpBody"),
      stEl = $("#helpStatus"), unreadEl = $("#helpUnread"), closeBtn = $("#helpClose");
    if (!wrap || !fab) return;
    var KEY = "ml_support_v1", S = store.get(KEY, null), chat = null, online = false, agent = "Chaze", open = false, timer = null, msgsSig = "";
    function saveS() { try { if (S) store.set(KEY, S); else localStorage.removeItem(KEY); } catch (e) {} }
    function setStatus() {
      stEl.classList.toggle("on", !!online);
      stEl.lastElementChild.textContent = online ? agent + " is online" : agent + " is offline";
    }
    function linkify(s) {
      var out = [], re = /https?:\/\/[^\s<>"]+/g, m, last = 0;
      while ((m = re.exec(s))) {
        if (m.index > last) out.push(document.createTextNode(s.slice(last, m.index)));
        out.push(h("a", { href: m[0], target: "_blank", rel: "noopener", text: m[0] }));
        last = m.index + m[0].length;
      }
      if (last < s.length) out.push(document.createTextNode(s.slice(last)));
      return out;
    }
    function paintMsgs(c) {
      var sig = c.id + ":" + c.messages.length + ":" + c.status + ":" + (c.messages || []).map(function (m) { return m.read_at ? "1" : "0"; }).join("");
      if (sig === msgsSig && $("#helpMsgs")) return;
      msgsSig = sig;
      var prev = $("#helpMsg") ? $("#helpMsg").value : "", hadFocus = document.activeElement && document.activeElement.id === "helpMsg";
      var old = $("#helpMsgs"), wasBottom = old ? old.scrollTop + old.clientHeight >= old.scrollHeight - 40 : true;
      body.textContent = "";
      body.appendChild(h("p", { class: "help-intro", text: c.status === "closed" ? "This chat is closed. Send a message to open it again." : "This is a private chat with " + (c.agent || agent) + "." }));
      var box = h("div", { class: "help-msgs", id: "helpMsgs" });
      (c.messages || []).forEach(function (m) {
        var mine = m.sender === "customer";
        var sm = h("small", {}, (mine ? "You" : (c.agent || agent)) + " \u00b7 " + new Date(m.created_at).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
        if (mine) sm.appendChild(h("span", { class: "tk" + (m.read_at ? " rd" : ""), title: m.read_at ? "Read by " + (c.agent || agent) : "Sent", text: m.read_at ? " ✓✓" : " ✓" }));
        var el = h("div", { class: "help-m" + (mine ? " me" : "") }, sm);
        linkify(m.body).forEach(function (n) { el.appendChild(n); });
        box.appendChild(el);
      });
      body.appendChild(box);
      var inp = h("input", { id: "helpMsg", maxlength: 1000, placeholder: "Type your message\u2026", autocomplete: "off" });
      inp.value = prev;
      var send = async function () {
        var t = inp.value.trim(); if (!t || !S) return;
        inp.disabled = true;
        try {
          var d = await api("/api/support/message", { chatId: S.id, token: S.token, body: t });
          inp.value = ""; msgsSig = ""; apply(d);
          var nb = $("#helpMsgs"); if (nb) nb.scrollTop = nb.scrollHeight;
        } catch (e) { toast(e.message); }
        inp.disabled = false; inp.focus();
      };
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); send(); } });
      body.appendChild(h("div", { class: "help-send" }, inp, h("button", { class: "btn sm", type: "button", text: "Send", onclick: send })));
      if (hadFocus) inp.focus();
      if (!old || wasBottom) setTimeout(function () { box.scrollTop = box.scrollHeight; }, 0);
    }
    function apply(d) {
      if (d.chat) chat = d.chat;
      if (typeof d.online === "boolean") online = d.online;
      if (d.agent) agent = d.agent;
      setStatus();
      if (chat) {
        if (open && S) { S.read = (chat.messages || []).length; saveS(); }
        paintMsgs(chat);
      }
    }
    function paintStart(err) {
      msgsSig = "";
      body.textContent = "";
      body.appendChild(h("p", { class: "help-intro", text: online ? "Ask " + agent + " anything about edits, orders or prices. He is online now." : agent + " is offline right now. Leave your question here and he will reply." }));
      var nm = h("input", { maxlength: 80, autocomplete: "name", placeholder: "Your name (optional)" });
      var em = h("input", { type: "email", maxlength: 120, autocomplete: "email", placeholder: "Email (optional)" });
      var ms = h("textarea", { maxlength: 1000, placeholder: "Tell us what you need help with\u2026" });
      nm.value = (cust && cust.name) || ""; em.value = (cust && cust.email) || "";
      var errEl = h("div", { class: "help-err", role: "alert", text: err || "" });
      var btn = h("button", { class: "btn sm", type: "button", text: "Start chat", style: "width:100%" });
      var start = async function () {
        var t = ms.value.trim();
        if (!t) { errEl.textContent = "Please type your message first."; ms.focus(); return; }
        if (em.value.trim() && !okEmail(em.value.trim())) { errEl.textContent = "That email doesn't look right."; em.focus(); return; }
        errEl.textContent = ""; btn.disabled = true; btn.textContent = "Starting\u2026";
        try {
          var d = await api("/api/support/start", { name: nm.value.trim(), email: em.value.trim(), message: t });
          S = { id: d.chatId, token: d.token, read: 0 }; saveS();
          apply(d);
        } catch (e) { errEl.textContent = e.message; btn.disabled = false; btn.textContent = "Start chat"; }
      };
      btn.addEventListener("click", start);
      body.appendChild(h("label", { class: "help-field" }, h("span", { text: "Name" }), nm));
      body.appendChild(h("label", { class: "help-field" }, h("span", { text: "Email" }), em));
      body.appendChild(h("label", { class: "help-field" }, h("span", { text: "How can we help?" }), ms));
      body.appendChild(errEl);
      body.appendChild(btn);
      body.appendChild(h("p", { class: "help-note", text: "We use your email only to follow up on this chat." }));
    }
    function refreshChat() {
      if (!S) {
        api("/api/support/status").then(function (d) { online = !!d.online; if (d.agent) agent = d.agent; setStatus(); }).catch(function () {});
        return;
      }
      api("/api/support/poll", { chatId: S.id, token: S.token, open: open }).then(function (d) {
        var was = chat && chat.messages ? chat.messages.length : -1;
        chat = d.chat; online = !!d.online; if (d.agent) agent = d.agent; setStatus();
        var msgs = chat.messages || [], last = msgs[msgs.length - 1];
        if (open) {
          if (was !== msgs.length) msgsSig = "";
          paintMsgs(chat);
          if (S.read !== msgs.length) { S.read = msgs.length; saveS(); }
          unreadEl.classList.remove("on");
        } else if (last && last.sender !== "customer" && msgs.length > (S.read || 0)) unreadEl.classList.add("on");
      }).catch(function (e) {
        if (/chat not found/i.test((e && e.message) || "")) {
          S = null; chat = null; msgsSig = ""; saveS(); unreadEl.classList.remove("on");
          if (open) paintStart();
        }
      });
    }
    function setOpen(v) {
      open = v;
      wrap.classList.toggle("on", v);
      fab.setAttribute("aria-expanded", v ? "true" : "false");
      panel.setAttribute("aria-hidden", v ? "false" : "true");
      if (v) {
        unreadEl.classList.remove("on");
        if (S) {
          if (chat) { msgsSig = ""; paintMsgs(chat); }
          else { body.textContent = ""; body.appendChild(h("p", { class: "help-intro", text: "Loading your chat\u2026" })); }
          refreshChat();
        } else { refreshChat(); paintStart(); }
      }
      clearInterval(timer);
      timer = setInterval(refreshChat, v ? 4000 : 20000);
    }
    fab.addEventListener("click", function () { setOpen(!open); });
    closeBtn.addEventListener("click", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) setOpen(false); });
    api("/api/support/status").then(function (d) { online = !!d.online; if (d.agent) agent = d.agent; setStatus(); }).catch(function () {});
    if (S) { refreshChat(); timer = setInterval(refreshChat, 20000); }
  })();

  /* ---------- magnetic buttons ---------- */
  (function () {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia && !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var buttons = $$(".hero .actions .btn, .cta .btn, .rate .btn");
    if (!buttons.length) return;
    var PAD = 48, STR = 0.26;
    function set(b, x, y) { b.style.setProperty("--mx", x.toFixed(2) + "px"); b.style.setProperty("--my", y.toFixed(2) + "px"); }
    buttons.forEach(function (b) {
      b.classList.add("mag");
      b.addEventListener("pointerleave", function () { b.classList.remove("mag-on"); set(b, 0, 0); });
    });
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      buttons.forEach(function (b) {
        var r = b.getBoundingClientRect();
        var ox = parseFloat(b.style.getPropertyValue("--mx")) || 0, oy = parseFloat(b.style.getPropertyValue("--my")) || 0;
        var cx = r.left + r.width / 2 - ox, cy = r.top + r.height / 2 - oy;
        var dx = e.clientX - cx, dy = e.clientY - cy;
        if (Math.abs(dx) < r.width / 2 + PAD && Math.abs(dy) < r.height / 2 + PAD) {
          b.classList.add("mag-on");
          set(b, Math.max(-14, Math.min(14, dx * STR)), Math.max(-10, Math.min(10, dy * STR)));
        } else if (b.classList.contains("mag-on")) {
          b.classList.remove("mag-on"); set(b, 0, 0);
        }
      });
    });
  })();

  loadStore();
})();
