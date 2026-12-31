/* Chocolate dose estimate. Runs in the browser; nothing is sent. Never reports an amount as safe. */
(function () {
  "use strict";
  var f = document.getElementById("choc");
  if (!f) { return; }
  var out = document.getElementById("k-out"), err = document.getElementById("k-err");
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var g = function (k) { return f.elements[k]; }, w = parseFloat(g("w").value), a = parseFloat(g("a").value), mg = parseFloat(g("t").value);
    var bad = !(w > 0) ? "w" : !mg ? "t" : !(a > 0) ? "a" : "";
    err.textContent = ""; out.hidden = true;
    if (bad) {
      err.textContent = { w: "Enter your dog\u2019s weight.", t: "Choose the kind of chocolate. Pick \u201cNot sure\u201d if you cannot tell.", a: "Enter the amount. If you do not know, use the full size of the package." }[bad] + " If you cannot, skip this and call.";
      g(bad).focus(); return;
    }
    var kg = g("wu").value === "kg" ? w : w * 0.45359237, oz = g("au").value === "g" ? a / 28.349523 : a, d = oz * mg / kg;
    var n = d < 1 ? "under 1" : "about " + Math.round(d), x = g("x").value;
    var m = d >= 60 ? "This is at or above the level where Merck describes seizures. Go to an emergency vet now and call on the way."
      : d >= 40 ? "This is at or above the level where Merck describes effects on the heart. Call now and be ready to leave for an emergency vet."
      : d >= 20 ? "This is at or above the level where Merck describes vomiting, diarrhea and heavy thirst. Call now."
      : "This is below the level where Merck describes the first signs. It is not an all clear. Small, old or sick dogs, fatty chocolate and wrong guesses all change the risk. Call your vet or a poison line.";
    if (x === "yes") { m = "Call now, whatever the chocolate number says. Raisins, coffee, macadamia nuts and some sugar-free sweeteners can harm dogs on their own.\n\n" + m; }
    if (x === "unsure") { m += "\n\nCheck the label for raisins, coffee, macadamia nuts and xylitol (birch sugar), and tell them if you cannot."; }
    out.textContent = "Estimated dose: " + n + " mg/kg.\n\n" + m + "\n\nRead this on the call: My dog weighs " + w + " " + g("wu").value + " and may have eaten up to " + a + " " + g("au").value + ". Type: " + g("t").options[g("t").selectedIndex].text + ". My estimate is " + n + " mg/kg.\n\nASPCA Poison Control (888) 426-4435. Pet Poison Helpline 855-764-7661.";
    out.hidden = false; out.focus();
    if (typeof gtag === "function") { gtag("event", "chocolate_calculator_used"); }
  });
})();
