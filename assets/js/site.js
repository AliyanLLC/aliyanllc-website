/* ALIYAN LLC — site behaviour */
(function () {
  "use strict";
  var d = document;
  d.documentElement.classList.add("js");

  // Mobile navigation
  var toggle = d.querySelector(".nav-toggle"), nav = d.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      var hdr = d.querySelector(".site-header");
      if (hdr) nav.style.top = Math.max(0, hdr.getBoundingClientRect().bottom) + "px";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      nav.classList.toggle("open", !open);
      d.body.style.overflow = open ? "" : "hidden";
    });
  }

  // Categories menu
  d.querySelectorAll(".has-menu").forEach(function (li) {
    var btn = li.querySelector(".menu-btn");
    var hoverable = window.matchMedia("(hover:hover) and (min-width:1061px)");
    function set(v) { li.classList.toggle("open", v); btn.setAttribute("aria-expanded", String(v)); }
    btn.addEventListener("click", function (e) { e.stopPropagation(); set(!li.classList.contains("open")); });
    li.addEventListener("mouseenter", function () { if (hoverable.matches) set(true); });
    li.addEventListener("mouseleave", function () { if (hoverable.matches) set(false); });
    d.addEventListener("click", function (e) { if (!li.contains(e.target)) set(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); } });
  });

  // Email links (addresses come from /assets/js/contact-config.js)
  var C = window.ALIYAN_CONTACT || {};
  function addr(k) { var v = String(C[k] || "").trim(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : ""; }
  d.querySelectorAll("[data-mail]").forEach(function (a) {
    var v = addr(a.getAttribute("data-mail"));
    if (!v) return;
    var sub = a.getAttribute("data-subject");
    a.href = "mailto:" + v + (sub ? "?subject=" + encodeURIComponent(sub) : "");
    if (a.hasAttribute("data-show")) a.textContent = v;
  });

  // Copy email buttons
  d.querySelectorAll("[data-copy-key]").forEach(function (b) {
    if (!addr(b.getAttribute("data-copy-key"))) { b.hidden = true; return; }
    b.addEventListener("click", function () {
      var t = addr(b.getAttribute("data-copy-key"));
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () {
        b.textContent = "Copied";
        setTimeout(function () { b.textContent = "Copy email"; }, 1800);
      }, function () { window.location.href = "mailto:" + t; });
    });
  });

  // Catalog search and category filter
  var grid = d.querySelector("[data-filter-grid]");
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-cat]"));
    var input = d.getElementById("catalog-search");
    var chips = d.querySelectorAll(".chip");
    var empty = d.querySelector(".empty"), count = d.querySelector(".count");
    var active = "all";
    var params = new URLSearchParams(location.search);
    if (params.get("q") && input) input.value = params.get("q");
    function apply() {
      var q = (input && input.value || "").trim().toLowerCase(), shown = 0;
      cards.forEach(function (c) {
        var ok = (active === "all" || c.getAttribute("data-cat") === active) &&
          (!q || c.getAttribute("data-text").indexOf(q) > -1);
        c.hidden = !ok; if (ok) shown++;
      });
      if (empty) empty.style.display = shown ? "none" : "block";
      if (count) count.textContent = shown + (shown === 1 ? " product type" : " product types");
    }
    chips.forEach(function (ch) {
      ch.addEventListener("click", function () {
        active = ch.getAttribute("data-value");
        chips.forEach(function (o) { o.setAttribute("aria-pressed", String(o === ch)); });
        apply();
      });
    });
    if (input) input.addEventListener("input", apply);
    apply();
  }

  // Inquiry form
  var form = d.querySelector("form.inq");
  if (form) {
    var msg = form.querySelector(".form-msg");
    var p = new URLSearchParams(location.search);
    var cat = form.querySelector("#f-category"), body = form.querySelector("#f-message");
    if (p.get("category") && cat) {
      Array.prototype.forEach.call(cat.options, function (o) { if (o.value === p.get("category")) cat.value = o.value; });
    }
    if (p.get("line") && body && !body.value) {
      body.value = "We supply " + p.get("line") + " and would like to discuss a wholesale account.\n\n";
    }
    function val(n) { var el = form.elements[n]; return el ? String(el.value || "").trim() : ""; }
    function say(t, cls) { if (msg) { msg.textContent = t; msg.className = "form-msg " + (cls || ""); } }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (val("website")) return; // spam trap
      var bad = null;
      ["name", "email", "message"].forEach(function (n) {
        var el = form.elements[n], empty = !val(n) || (n === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val(n)));
        el.setAttribute("aria-invalid", String(empty));
        if (empty && !bad) bad = el;
      });
      if (bad) { say("Please complete the highlighted fields.", "err"); bad.focus(); return; }
      var topic = val("topic");
      var to = /wholesale|supplier|distribut|brand/i.test(topic) ? (addr("wholesale") || addr("info")) : (addr("info") || addr("wholesale"));
      if (!to && !form.getAttribute("data-endpoint")) { say("Email is not configured yet. Please try again later.", "err"); return; }
      var subject = (topic || "Inquiry") + ": " + (val("company") || val("name"));
      var lines = [
        "Name: " + val("name"), "Company: " + val("company"), "Email: " + val("email"),
        "Phone: " + val("phone"), "Business type: " + val("type"), "Product category: " + val("category"),
        "Order volume / MOQ: " + val("volume"), "", val("message")
      ];
      var endpoint = form.getAttribute("data-endpoint");
      if (endpoint) {
        var fd = new FormData(form); fd.append("_subject", subject);
        say("Sending…");
        fetch(endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw 0; form.reset(); say("Thank you. Your message has been sent and we aim to reply within one business day.", "ok"); })
          .catch(function () { say("We could not send your message. Please email " + (to || "us") + " directly.", "err"); });
        return;
      }
      window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
      say("Your email app should open with the message ready to send to " + to + ". If it does not, email us directly at that address.", "ok");
    });
  }

  // Reveal on scroll
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -40px 0px" });
    d.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });
  } else {
    d.querySelectorAll(".rv").forEach(function (el) { el.classList.add("in"); });
  }
})();
