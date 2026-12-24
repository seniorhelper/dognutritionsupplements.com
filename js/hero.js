/* Hero: the pour is a short pre-rendered clip. The lens is drawn live: it magnifies a second render
   of the same bowl, taken from the same camera, where every piece is swapped for what it is made of. */
(function () {
  "use strict";
  var hero = document.querySelector(".hero"), stage = hero && hero.querySelector(".stage"); if (!stage) { return; }
  var vid = stage.querySelector("video"), lens = stage.querySelector(".lens"), still = stage.querySelector("picture img");
  var cv = lens.querySelector("canvas"), g = cv.getContext("2d"), rim = lens.querySelector(".rim"), tag = lens.querySelector(".tag");
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  var X0 = 0.37, Y0 = 0.45;                       /* where the ingredient render starts inside the scene */
  var CX = 0.6852, CY = 0.690, RX = 0.245, RY = 0.125; /* bowl opening, in scene units (x of width, y of height) */
  var NAMES = ["Protein", "Fat", "Fiber", "Water", "Vitamins and minerals", "Supplements"];
  var MID = [0.045, 0.235, 0.395, 0.605, 0.735, 0.93]; /* a good viewing angle for each group, in turns */
  var W = 0, H = 0, D = 0, dpr = 1, under = null, ok = false, live = false, seen = true, raf = 0;
  var x = 1.08, y = 0.6, tx = x, ty = y, mode = "wait", t0 = 0, last = 0, drag = null, cur = -1;

  function size() {
    W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(1.75, window.devicePixelRatio || 1);
    D = Math.round(Math.max(150, Math.min(330, W * 0.26)));
    cv.width = cv.height = Math.round(D * dpr); cv.style.width = cv.style.height = D + "px"; cv.style.left = cv.style.top = -D / 2 + "px";
    var R = D * 2.0; rim.style.width = rim.style.height = R + "px"; rim.style.left = rim.style.top = -R / 2 + "px";
    tag.style.top = D * 0.58 + "px"; draw();
  }
  function img(im, m, cx, cy, sx, sy, sw, sh) {
    /* place an image that covers scene box (sx,sy,sw,sh) so that scene point x,y sits at the lens centre, magnified m times */
    g.drawImage(im, cx + (sx - x) * W * m, cy + (sy - y) * H * m, sw * W * m, sh * H * m);
  }
  function draw() {
    if (!ok || !W) { return; }
    var c = D / 2, R = c - 1, i, r, m, n = 9;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, D, D);
    for (i = 0; i < n; i++) {               /* thicker glass near the edge bends more */
      r = i ? R * (1 - 0.034 * i) : R; m = 1.42 - 0.62 * Math.pow((n - 1 - i) / (n - 1), 2);
      g.save(); g.beginPath(); g.arc(c, c, r, 0, 6.2832); g.clip();
      if (x < X0 + 0.14 || y < Y0 + 0.12 || x > 0.9) { img(still, m, c, c, 0, 0, 1, 1); }
      img(under, m, c, c, X0, Y0, 1 - X0, 1 - Y0); g.restore();
    }
    var s = g.createRadialGradient(c, c, R * 0.72, c, c, R); s.addColorStop(0, "rgba(20,30,20,0)"); s.addColorStop(1, "rgba(10,28,26,.42)");
    g.fillStyle = s; g.beginPath(); g.arc(c, c, R, 0, 6.2832); g.fill();
    s = g.createLinearGradient(c - R * 0.6, c - R * 0.8, c, c); s.addColorStop(0, "rgba(255,255,255,.55)"); s.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = s; g.beginPath(); g.ellipse(c - R * 0.36, c - R * 0.5, R * 0.46, R * 0.2, -0.72, 0, 6.2832); g.fill();
  }
  function group() { var a = Math.atan2(-(y - CY) / RY, (x - CX) / RX) / 6.28318; return Math.floor(((a + 1) % 1) * 6) % 6; }
  function put() {
    lens.style.transform = "translate(" + (x * W).toFixed(1) + "px," + (y * H).toFixed(1) + "px)";
    var k = group(), near = Math.pow((x - CX) / (RX + 0.03), 2) + Math.pow((y - CY) / (RY + 0.04), 2) < 1.5;
    if (!near) { k = -2; }
    if (k !== cur) { cur = k; tag.textContent = k < 0 ? "Drag me over the bowl" : NAMES[k]; lens.setAttribute("aria-valuenow", String(Math.max(0, k) + 1)); lens.setAttribute("aria-valuetext", k < 0 ? "Off the bowl" : NAMES[k]); }
    draw();
  }
  function at(k, f) { var a = MID[k] * 6.28318; tx = CX + Math.cos(a) * RX * f; ty = CY - Math.sin(a) * RY * f; }
  function hold() { tx = Math.max(0.46, Math.min(0.92, tx)); ty = Math.max(0.555, Math.min(0.86, ty)); }
  function frame(t) {
    raf = 0; if (!live || !seen || document.hidden) { return; }
    var dt = Math.max(1, Math.min(50, t - last)); last = t;
    if (mode === "tour") {
      var e = Math.max(0, t - t0) / 1000, step = Math.floor(e / 1.5);
      if (step >= 6) { mode = "rest"; t0 = t; } else { at([0, 5, 4, 3, 2, 1][step], 0.60); }
    }
    if (mode === "rest") { var b = Math.max(0, t - t0) / 1000; at(4, 0.45); var q = Math.min(1, b / 2); tx += q * Math.sin(b * 0.5) * 0.085; ty += q * Math.sin(b * 0.83) * 0.014; }
    hold();
    var k = 1 - Math.exp(-dt / (drag ? 45 : mode === "hand" ? 110 : 260)), dx = (tx - x) * k, dy = (ty - y) * k;
    x += dx; y += dy;
    if (Math.abs(dx) * W > 0.04 || Math.abs(dy) * H > 0.04) { put(); }
    if (mode === "hand" && !drag && Math.abs(tx - x) + Math.abs(ty - y) < 0.0004) { return; }
    raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && live) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function start() {
    if (live || !ok) { return; } live = true; size(); lens.classList.add("on"); lens.tabIndex = 0;
    if (calm.matches) { mode = "hand"; at(4, 0.4); x = tx; y = ty; put(); return; }
    mode = "tour"; t0 = performance.now(); put(); go();
  }
  function pos(e) { var r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
  function inBowl(p) { return Math.pow((p[0] - CX) / (RX + 0.04), 2) + Math.pow((p[1] - CY) / (RY + 0.05), 2) < 1; }
  lens.addEventListener("pointerdown", function (e) { var p = pos(e); drag = [x - p[0], y - p[1]]; mode = "hand"; tx = x; ty = y; try { lens.setPointerCapture(e.pointerId); } catch (z) { /* fine */ } e.preventDefault(); lens.focus({ preventScroll: true }); });
  lens.addEventListener("pointermove", function (e) { if (!drag) { return; } var p = pos(e); tx = p[0] + drag[0]; ty = p[1] + drag[1]; hold(); go(); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { lens.addEventListener(n, function () { drag = null; }); });
  hero.addEventListener("pointermove", function (e) { if (!live || drag || e.pointerType !== "mouse") { return; } var p = pos(e); if (inBowl(p)) { mode = "hand"; tx = p[0]; ty = p[1]; go(); } });
  hero.addEventListener("click", function (e) { if (!live || e.target.closest("a")) { return; } var p = pos(e); if (inBowl(p)) { mode = "hand"; tx = p[0]; ty = p[1]; go(); } });
  lens.addEventListener("keydown", function (e) {
    var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) { return; }
    e.preventDefault(); mode = "hand"; at((Math.max(0, group()) + d + 6) % 6, 0.6); go();
  });
  if ("IntersectionObserver" in window) { new IntersectionObserver(function (en) { seen = en[0].isIntersecting; if (seen) { go(); } else if (vid && !vid.ended) { vid.pause(); } if (seen && vid && vid.paused && !vid.ended && !vid.classList.contains("done")) { play(); } }, { threshold: 0.02 }).observe(hero); }
  document.addEventListener("visibilitychange", go);
  addEventListener("resize", function () { if (live) { size(); put(); go(); } });

  function poured() { if (vid) { vid.classList.add("done"); } start(); }
  function play() { var p = vid.play(); if (p && p.catch) { p.catch(function (er) { if (er && er.name === "NotAllowedError") { poured(); } }); } }
  var im = new Image(); im.decoding = "async"; im.onload = function () { under = im; ok = true; if (!vid || vid.classList.contains("done") || calm.matches) { start(); } };
  im.src = lens.getAttribute("data-under");
  if (!vid || calm.matches) { poured(); } else if (vid.ended) { poured(); } else { vid.addEventListener("ended", poured); vid.addEventListener("error", poured); vid.querySelector("source").addEventListener("error", poured); if (vid.networkState === 3) { poured(); } play(); setTimeout(function () { if (!vid.classList.contains("done") && vid.currentTime < 0.05 && seen) { poured(); } }, 6000); }
})();
