/* Label reader: everything is worked out in the browser. Nothing typed here is sent anywhere. */
(function () {
  "use strict";
  var t = document.getElementById("reader"); if (!t) { return; }
  var out = t.querySelector(".bars"), msg = t.querySelector(".msg"), ROW = [["protein", "Protein", "min"], ["fat", "Fat", "min"], ["fiber", "Crude fiber", "max"]];
  function num(id) { var v = t.querySelector("#" + id).value.trim().replace(",", "."); if (v === "") { return null; } v = Number(v); return isFinite(v) && v >= 0 ? v : NaN; }
  function el(k, c, s) { var e = document.createElement(k); if (c) { e.className = c; } if (s !== undefined) { e.textContent = s; } return e; }
  function read(p) {
    var o = { m: num(p + "-moisture"), k: num(p + "-kcal") }, bad = false;
    ROW.forEach(function (r) { o[r[0]] = num(p + "-" + r[0]); if (o[r[0]] !== o[r[0]] || o[r[0]] > 100) { bad = true; } });
    if (o.m !== o.m || o.m >= 100 || o.k !== o.k) { bad = true; }
    if (!bad && o.m !== null && (o.protein || 0) + (o.fat || 0) + (o.fiber || 0) + o.m > 100.5) { return { sum: true }; }
    o.bad = bad; o.ready = !bad && o.m !== null; return o;
  }
  function calc() {
    var a = read("a"), b = read("b"); out.textContent = ""; msg.className = "msg";
    if (a.sum || b.sum) { msg.className = "msg err"; msg.textContent = "Those percentages add up to more than 100. Check the numbers against the bag."; return; }
    if (a.bad || b.bad) { msg.className = "msg err"; msg.textContent = "Use plain numbers from the label. Percentages must be between 0 and 100."; return; }
    if (!a.ready && !b.ready) { msg.textContent = "Enter the moisture number first. It is what makes the comparison fair."; return; }
    function line(title, va, vb, unit, max) {
      var r = el("div", "brow"), w = el("div"); r.appendChild(el("b", "", title));
      [[va, "bar2", "Food A"], [vb, "bar2 b", "Food B"]].forEach(function (x) {
        if (x[0] === null) { return; }
        var d = el("div", x[1]), i = el("i"); i.style.width = Math.min(72, x[0] / max * 72) + "%"; d.appendChild(i); d.appendChild(el("span", "", x[0].toFixed(1) + unit)); d.setAttribute("role", "img"); d.setAttribute("aria-label", x[2] + ", " + title + ": " + x[0].toFixed(1) + unit); w.appendChild(d);
      });
      if (w.firstChild) { r.appendChild(w); out.appendChild(r); }
    }
    function dm(o, k) { return o.ready && o[k] !== null ? o[k] / (100 - o.m) * 100 : null; }
    ROW.forEach(function (r) { line(r[1] + " (" + r[2] + "), dry matter", dm(a, r[0]), dm(b, r[0]), "%", 60); });
    function kc(o) { return !o.bad && o.protein !== null && o.k ? o.protein * 10000 / o.k : null; }
    line("Protein per 1,000 calories", kc(a), kc(b), " g", 150);
    msg.textContent = "Same foods, with the water taken out. These are the label's minimums and maximums, not lab results.";
  }
  t.addEventListener("input", calc);
  t.querySelector("[data-example]").addEventListener("click", function () {
    var v = { "a-protein": 26, "a-fat": 15, "a-fiber": 4, "a-moisture": 10, "a-kcal": 3600, "b-protein": 9, "b-fat": 6, "b-fiber": 1.5, "b-moisture": 78, "b-kcal": 1100 };
    Object.keys(v).forEach(function (k) { t.querySelector("#" + k).value = v[k]; }); calc();
  });
  t.querySelector("[data-clear]").addEventListener("click", function () { t.querySelectorAll("input").forEach(function (i) { i.value = ""; }); calc(); });
  calc();
})();
(function () {
  "use strict";
  var L = document.querySelector(".label"), x = document.querySelector(".expl"); if (!L || !x) { return; }
  L.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) { return; }
    L.querySelectorAll("button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
    var s = document.getElementById(b.getAttribute("data-for")); x.querySelectorAll("div").forEach(function (d) { d.hidden = d !== s; });
  });
})();
