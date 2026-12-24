/* Call sheet, supplement log and food filter. All of it stays in the browser. */
(function () {
  "use strict";
  var c = document.getElementById("callsheet");
  if (c) {
    c.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (k) { var i = c.elements[k]; return (i && i.value.trim()) || "not sure"; }, s = c.querySelector(".sheet");
      s.hidden = false;
      s.textContent = "My dog weighs " + v("weight") + ".\nAge and breed: " + v("dog") + ".\nHe or she got into: " + v("product") + ".\nThe most that could be missing: " + v("amount") + ".\nWhen: " + v("time") + ".\nHow my dog looks now: " + v("signs") + ".\nOther medicines, supplements or conditions: " + v("meds") + ".\n\nI have the package in my hand and can read you the full label, including inactive ingredients.";
      s.focus();
    });
  }
  var log = document.getElementById("log");
  if (log) {
    var box = log.querySelector(".rows"), first = box.firstElementChild, n = 1;
    log.querySelector("[data-add]").addEventListener("click", function () {
      if (box.children.length >= 12) { return; }
      n++; var r = first.cloneNode(true);
      r.querySelectorAll("input").forEach(function (i) { i.value = ""; var id = i.id.replace(/\d+$/, "") + n; r.querySelector('label[for="' + i.id + '"]').htmlFor = id; i.id = id; });
      box.appendChild(r); r.querySelector("input").focus();
    });
    log.querySelector("[data-print]").addEventListener("click", function () { window.print(); });
  }
  var q = document.getElementById("foodq");
  if (q) {
    var rows = Array.prototype.slice.call(document.querySelectorAll("#foods tbody tr")), m = document.getElementById("foodmsg");
    q.addEventListener("input", function () {
      var s = q.value.trim().toLowerCase(), k = 0;
      rows.forEach(function (r) { var hit = !s || r.textContent.toLowerCase().indexOf(s) > -1; r.hidden = !hit; if (hit) { k++; } });
      m.textContent = !s ? "" : k ? k + (k === 1 ? " match" : " matches") + " in our list." : "Not in our list. That does not mean it is safe. If your dog already ate it, call one of the numbers above.";
    });
  }
})();
