/* Texas quote forms (home form and every inner page).
   Posts straight to the Eye To Ad lead server (clients.eyetoad.com/lead/send.php), which saves the
   lead first and then emails the alert. No third-party form service is used.
   Spam guards: honeypot (_honey) and a 3 second minimum time on page. Success is shown only when the
   lead server answers {ok:true}; anything else shows the phone number. Details travel in the
   POST body only, never in the URL. */
(function () {
  "use strict";
  var LEAD = "https://clients.eyetoad.com/lead/send.php";
  var PHONE = "1-888-779-2284";
  var shown = Date.now();
  var SITE = location.hostname.replace(/^www\./, "");

  var m = document.querySelector(".menu-btn"), nav = document.getElementById("mnav");
  if (m && nav && !document.getElementById("quoteForm")) {
    m.__navWired = true;
    m.addEventListener("click", function () { var o = m.getAttribute("aria-expanded") === "true"; m.setAttribute("aria-expanded", o ? "false" : "true"); nav.hidden = o; });
  }

  function post(fd) {
    return fetch(LEAD, { method: "POST", body: fd, headers: { "Accept": "application/json" }, credentials: "omit", referrerPolicy: "strict-origin-when-cross-origin" })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.ok && j && j.ok) { return j; }
          throw new Error("lead-server " + r.status);
        });
      });
  }

  function wire(form) {
    if (form.__leadWired) { return; }
    form.__leadWired = true;
    var home = form.id === "quoteForm";
    var st = home ? document.getElementById("formStatus") : form.querySelector(".status");
    var btn = form.querySelector('button[type="submit"], .form-submit');
    if (!st || !btn) { return; }
    var label = btn.textContent;
    function say(text, kind) {
      st.textContent = text;
      if (home) { st.style.color = kind === "err" ? "#ff6b6b" : "#22c7a5"; }
      else { st.className = "status" + (kind ? " " + kind : ""); }
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements;
      var n = f.user_name, p = f.user_phone, z = f.user_zip, em = f.user_email;
      [n, p, z, em].forEach(function (i) { if (i) { i.classList.remove("bad"); i.removeAttribute("aria-invalid"); } });
      var bad = [];
      if (n.value.trim().length < 2) { bad.push(n); }
      if (p.value.replace(/\D/g, "").length < 10) { bad.push(p); }
      if (!/^\d{5}(-\d{4})?$/.test(z.value.trim())) { bad.push(z); }
      if (em && em.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) { bad.push(em); }
      if (bad.length) {
        bad.forEach(function (i) { i.classList.add("bad"); i.setAttribute("aria-invalid", "true"); });
        bad[0].focus();
        say("Please check your name, a 10-digit phone number and a 5-digit ZIP code.", "err");
        return;
      }
      var hp = form.querySelector('input[name="_honey"]');
      if (hp && hp.value.trim()) { say("Thank you. Your request was sent.", "ok"); form.reset(); return; }
      if (Date.now() - shown < 3000) { say("Please take a moment to check your details, then press send again.", "err"); return; }
      var fd = new FormData(form);
      fd.delete("_honey");
      fd.append("site", SITE);
      fd.append("page", location.pathname.slice(0, 300));
      fd.append("_t", String(shown));
      fd.append("_subject", "New lead - " + SITE);
      try {
        var q = new URLSearchParams(location.search);
        ["utm_source", "utm_medium", "utm_campaign", "gclid"].forEach(function (k) {
          var v = q.get(k); if (v) { fd.append("lead_" + k, v.slice(0, 120)); }
        });
        var ref = document.referrer && document.referrer.indexOf(location.host) === -1 ? document.referrer.slice(0, 200) : "";
        if (ref) { fd.append("lead_referrer", ref); }
      } catch (err) { /* ignore */ }
      fd.append("lead_device", window.innerWidth < 760 ? "phone" : "desktop");
      btn.disabled = true; btn.textContent = "Sending...";
      say("Sending your request...", "");
      // One retry, so a brief network blip does not lose a lead.
      post(fd).catch(function () { return new Promise(function (res) { setTimeout(res, 1200); }).then(function () { return post(fd); }); })
        .then(function () {
          form.reset();
          say("Thank you. Your request was sent and a specialist will call you. Need help sooner? Call " + PHONE + ".", "ok");
          if (window.gtag) { try { window.gtag("event", "generate_lead", { form_id: form.id || "txq" }); } catch (err) { /* ignore */ } }
        })
        .catch(function () { say("Sorry, that did not go through. Please call " + PHONE + " and we will help you by phone.", "err"); })
        .then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }

  function init() { Array.prototype.forEach.call(document.querySelectorAll("form.txq, #quoteForm"), wire); }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
