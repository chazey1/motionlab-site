/* Hero background: a moving 3D wall of our shorts.
   assets/hero/wall.mp4 is one looping video holding 18 clips in a 6 x 3 sheet (wall-s.mp4 is the phone version, wall.webp a still).
   Each tile on the wall shows one part of that sheet, so the browser only plays a single video.
   The still is used until the video starts, and stays if the browser blocks autoplay. */
(function () {
  var box = document.getElementById("hvwrap"), hero = document.querySelector(".hero");
  if (!box || !hero) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: false, antialias: true, powerPreference: "low-power" });
  function fallback() { cv.remove(); box.classList.add("still"); }
  if (!gl) { fallback(); return; }
  box.appendChild(cv);

  var VS = "attribute vec2 p;uniform vec4 r;uniform vec4 s;uniform mat4 m;uniform float z;varying vec2 u;varying vec2 q;" +
    "void main(){q=p;u=s.xy+(p*.5+.5)*s.zw;gl_Position=m*vec4(r.xy+p*r.zw,z,1.);}";
  var FS = "precision mediump float;varying vec2 u;varying vec2 q;uniform sampler2D t;uniform float a;uniform float g;" +
    "void main(){vec2 h=vec2(.5625,1.);vec2 d=abs(q)*h-h+.075;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-.075;" +
    "float k=1.-smoothstep(-.008,.004,e);vec3 c=texture2D(t,u).rgb;" +
    "float rim=smoothstep(-.03,-.018,e)*g;c=mix(c*(1.+g*.35),vec3(.93,.13,.18),rim);gl_FragColor=vec4(c*a*k+vec3(.051,.027,.031)*(1.-a)*k,k);}";
  function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { fallback(); return; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); var pl = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(pl); gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ["r", "s", "m", "z", "t", "a", "g"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); gl.clearColor(.051, .027, .031, 1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });

  // which clip sits where: neighbours always differ
  var COLS = [[4, 9, 14, 1, 6, 11], [0, 5, 10, 15, 2, 7], [8, 13, 3, 17, 12, 16], [1, 6, 4, 9, 14, 11], [7, 0, 5, 10, 15, 2], [16, 8, 13, 3, 17, 12], [14, 1, 11, 6, 4, 9], [2, 7, 0, 5, 10, 15], [12, 17, 8, 3, 13, 16]];
  var SPEED = [.10, -.13, .085, -.11, .125, -.09, .115, -.10, .12];
  for (var e0 = 9; e0 < 13; e0++) { COLS.push(COLS[e0 - 9]); SPEED.push(-SPEED[e0 - 9]); }
  var TW = 1, TH = 16 / 9, GAP = .1, STEP = TH + GAP, W = 0, H = 0, small = false, cols = 13;
  var off = SPEED.map(function (_, i) { return (i * 0.37 % 1) * STEP; });
  var mx = 0, my = 0, cx = 0, cy = 0, boost = 0, lastY = window.pageYOffset, t0 = 0, last = 0, seen = true, ready = false, hot = [0, 0], hotAt = 0;

  function size() {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 1.5);
    W = Math.max(1, Math.round(w * d)); H = Math.max(1, Math.round(h * d)); cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); small = w < 700; if (ready && !run) draw(performance.now());
  }
  function mul(a, b) { var o = new Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { o[i * 4 + j] = 0; for (var k = 0; k < 4; k++) o[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j]; } return o; }
  function rot(ax, v) { var c = Math.cos(v), s = Math.sin(v); return ax === 0 ? [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1] : ax === 1 ? [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1] : [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 4); }

  function draw(now) {
    var t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    cx += (mx - cx) * Math.min(1, dt * 3); cy += (my - cy) * Math.min(1, dt * 3); boost *= Math.pow(.06, dt);
    var asp = W / H, f = 2.4, dist = small ? 6.2 : Math.max(5.4, 7.4 / Math.max(.85, asp / 1.6)), n = .1, F = 60;
    var P = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0];
    var M = mul(P, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -dist, 1]);
    M = mul(M, rot(0, -.34 + cy * .07)); M = mul(M, rot(1, (small ? .1 : .16) + cx * .13)); M = mul(M, rot(2, .13));
    gl.uniformMatrix4fv(U.m, false, new Float32Array(M)); gl.clear(gl.COLOR_BUFFER_BIT);
    // every few seconds one short lights up
    if (t - hotAt > 3.4) { hotAt = t; hot = [(small ? 5 : 3) + Math.floor(Math.random() * (small ? 3 : 7)), Math.floor(Math.random() * 6)]; }
    var pulse = reduce ? 0 : Math.max(0, Math.sin(Math.min(1, (t - hotAt) / 3) * Math.PI));
    var later = [];
    for (var c = 0; c < cols; c++) {
      var list = COLS[c], L = list.length * STEP, x = (c - (cols - 1) / 2) * (TW + GAP), inn = reduce ? 1 : ease((t - .1 - Math.abs(c - 6) * .09) / 1.5);
      off[c] += SPEED[c] * dt * (reduce ? 0 : 1) * (1 + boost) * 1.6;
      for (var i = 0; i < list.length; i++) {
        var y = (((i * STEP + off[c]) % L) + L) % L - L / 2;
        if (Math.abs(y) > 5.2) continue;
        var on = c === hot[0] && i === hot[1] ? pulse : 0;
        var o = { x: x, y: y + (1 - inn) * (SPEED[c] > 0 ? -5 : 5), k: list[i], a: inn, g: on, z: on * .28 };
        if (on) later.push(o); else tile(o);
      }
    }
    later.forEach(tile);
  }
  function tile(o) {
    var c = o.k % 6, r = Math.floor(o.k / 6), e = .0014;
    gl.uniform4f(U.r, o.x, o.y, TW / 2, TH / 2); gl.uniform4f(U.s, c / 6 + e, 1 - (r + 1) / 3 + e, 1 / 6 - 2 * e, 1 / 3 - 2 * e);
    gl.uniform1f(U.z, o.z); gl.uniform1f(U.a, o.a); gl.uniform1f(U.g, o.g); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function up(src) { try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); return true; } catch (e) { return false; } }
  var run = 0, vt = -1, vid = null;
  function loop(now) {
    run = 0; if (!seen || document.hidden) return;
    if (vid && vid.readyState >= 2 && vid.currentTime !== vt) { vt = vid.currentTime; up(vid); }
    draw(now); if (!reduce) run = requestAnimationFrame(loop);
  }
  function wake() {
    var go = seen && !document.hidden && ready;
    if (go && !run) { last = performance.now(); run = requestAnimationFrame(loop); }
    if (vid) { if (go) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause(); }
  }
  var img = new Image(); img.decoding = "async";
  img.onload = function () {
    if (!up(img)) { fallback(); return; }
    ready = true; size(); t0 = last = performance.now(); box.classList.add("live"); wake();
    var con = navigator.connection || {}; if (reduce || con.saveData) return;
    vid = document.createElement("video"); vid.muted = vid.defaultMuted = vid.loop = vid.playsInline = true; vid.setAttribute("muted", ""); vid.setAttribute("playsinline", ""); vid.preload = "auto";
    var cdn = window.ML_MEDIA || ""; if (cdn) vid.crossOrigin = "anonymous"; // the wall needs permission to read a video from another site
    vid.src = cdn + (window.innerWidth < 900 ? "assets/hero/wall-s.mp4?v=2" : "assets/hero/wall.mp4?v=2");
    vid.className = "hsrc"; box.appendChild(vid); wake();
    // phones that block autoplay start it on the first touch
    ["touchstart", "click"].forEach(function (e) { window.addEventListener(e, wake, { once: true, passive: true }); });
  };
  img.onerror = fallback; img.src = "assets/hero/wall.webp";

  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); ready = false; if (vid) vid.pause(); fallback(); });
  window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", wake);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; wake(); }).observe(hero);
  if (window.matchMedia && matchMedia("(hover: hover)").matches) hero.addEventListener("pointermove", function (e) { mx = e.clientX / window.innerWidth * 2 - 1; my = e.clientY / window.innerHeight * 2 - 1; }, { passive: true });
  window.addEventListener("scroll", function () { var y = window.pageYOffset; boost = Math.min(9, boost + Math.abs(y - lastY) * .035); lastY = y; }, { passive: true });
})();
