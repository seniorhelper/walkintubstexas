/* School tax ceiling change estimator. Runs in the browser only. */
(function () {
  "use strict";
  var go = document.getElementById("txc-go");
  if (!go) { return; }
  var v = document.getElementById("txc-val"), r = document.getElementById("txc-rate"), out = document.getElementById("txc-out");
  function num(el) { return parseFloat(String(el.value).replace(/[^0-9.]/g, "")); }
  go.addEventListener("click", function () {
    var val = num(v), rate = num(r);
    v.removeAttribute("aria-invalid"); r.removeAttribute("aria-invalid");
    if (!(val >= 0) || isNaN(val)) { v.setAttribute("aria-invalid", "true"); out.textContent = "Please enter the added value as a number, for example 3000. Enter 0 if the district added nothing."; v.focus(); return; }
    if (!(rate > 0) || rate > 5) { r.setAttribute("aria-invalid", "true"); out.textContent = "Please enter the school tax rate per $100, usually a number between 0.5 and 1.5."; r.focus(); return; }
    var yr = val * rate / 100;
    out.textContent = val === 0
      ? "If the district adds no value for the work, your school tax ceiling should not change."
      : "Estimated rise in your yearly school tax ceiling: about $" + yr.toFixed(2) + " a year (about $" + (yr / 12).toFixed(2) + " a month). Your appraisal district has the final number.";
  });
})();
