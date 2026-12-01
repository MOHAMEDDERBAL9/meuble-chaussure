/* ===== trackers: Meta Pixel first, then GA4 + Clarity (all after the first touch/scroll, or 3.5 s) ===== */
(function () {
  "use strict";
  var w = window, d = document, loaded = false, evs = ["touchstart", "pointerdown", "scroll", "keydown", "mousemove"];
  w.__fbReady = false;
  function startGA() {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag("js", new Date()); w.gtag("config", CONFIG.GA4_ID, { lp: CONFIG.LP });
    var g = d.createElement("script"); g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + CONFIG.GA4_ID; d.head.appendChild(g);
  }
  function load() {
    if (loaded) return; loaded = true;
    evs.forEach(function (e) { w.removeEventListener(e, load); });
    var restOn = false;
    function rest() {
      if (restOn) return; restOn = true; startGA();
      (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(w, d, "clarity", "script", CONFIG.CLARITY_ID);
      try { w.clarity("set", "lp", CONFIG.LP); } catch (e) {}
    }
    var f = d.createElement("script"); f.async = true;
    f.onload = function () { w.__fbReady = true; setTimeout(rest, 300); };
    f.onerror = rest; setTimeout(rest, 5000);
    f.src = "https://connect.facebook.net/en_US/fbevents.js"; d.head.appendChild(f);
  }
  evs.forEach(function (e) { w.addEventListener(e, load, { passive: true }); });
  if (d.readyState === "complete") setTimeout(load, 3500); else w.addEventListener("load", function () { setTimeout(load, 3500); });
  setTimeout(function () { try { w.fbq("trackCustom", "viewedafter30s"); } catch (e) {} }, 30000);
})();

/* ===== videos =====
   .media[data-video]            → loads near the screen, plays muted in a loop
   .media[data-video][data-tap]  → poster only, plays with sound on tap (customer clips)
   .media[data-captions]         → timed captions [[seconds,"text"],…] over a muted video */
(function () {
  "use strict";
  var boxes = [].slice.call(document.querySelectorAll(".media[data-video]"));
  boxes.forEach(function (box) {
    var v = box.querySelector("video"), src = box.getAttribute("data-video"), started = false, tap = box.hasAttribute("data-tap");
    function start(withSound) {
      if (!started) {
        started = true; v.src = src;
        v.addEventListener("playing", function () { box.classList.add("is-playing"); }, { once: true });
      }
      if (withSound) { v.muted = false; v.loop = false; v.controls = true; }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
    if (tap) {
      var b = box.querySelector(".play");
      if (b) b.addEventListener("click", function () {
        start(true);
        try { window.clarity && window.clarity("event", "clip_play"); } catch (e) {}
      });
    } else if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { start(false); if (v.paused && v.src) v.play().catch(function () {}); } else if (started) v.pause(); });
      }, { rootMargin: "200px 0px" }).observe(box);
    } else { start(false); }
    var btn = box.querySelector(".sound");
    if (btn) {
      v.addEventListener("playing", function () { if (v.muted) btn.hidden = false; }, { once: true });
      var on = function () { start(false); v.muted = false; v.currentTime = 0; v.play().catch(function () {}); btn.hidden = true; try { window.clarity && window.clarity("event", "video_sound_on"); } catch (e) {} };
      btn.addEventListener("click", on);
      v.addEventListener("click", function () { if (v.muted) on(); });
    }
    var capBox = box.querySelector(".cap"), caps = null;
    try { caps = JSON.parse(box.getAttribute("data-captions") || "null"); } catch (e) {}
    if (capBox && caps && caps.length) {
      var last = -1;
      var show = function (t) {
        var i = -1; for (var k = 0; k < caps.length; k++) { if (t >= caps[k][0]) i = k; }
        if (i === last) return; last = i;
        capBox.innerHTML = i < 0 || !caps[i][1] ? "" : "<span>" + caps[i][1] + "</span>";
      };
      show(0);
      v.addEventListener("timeupdate", function () { show(v.currentTime); });
    }
  });
})();

/* ===== order form → n8n (Google Sheet + Meta CAPI) → Pixel Purchase with the same event_id ===== */
(function () {
  "use strict";
  var W = ["أدرار","الشلف","الأغواط","أم البواقي","باتنة","بجاية","بسكرة","بشار","البليدة","البويرة","تمنراست","تبسة","تلمسان","تيارت","تيزي وزو","الجزائر","الجلفة","جيجل","سطيف","سعيدة","سكيكدة","سيدي بلعباس","عنابة","قالمة","قسنطينة","المدية","مستغانم","المسيلة","معسكر","ورقلة","وهران","البيض","إليزي","برج بوعريريج","بومرداس","الطارف","تندوف","تيسمسيلت","الوادي","خنشلة","سوق أهراس","تيبازة","ميلة","عين الدفلى","النعامة","عين تموشنت","غرداية","غليزان","تيميمون","برج باجي مختار","أولاد جلال","بني عباس","عين صالح","عين قزام","تقرت","جانت","المغير","المنيعة"];
  var w = window, d = document, C = CONFIG;
  var $ = function (id) { return d.getElementById(id); };
  var form = $("orderForm"), nameEl = $("fName"), phoneEl = $("fPhone"), wilEl = $("fWilaya"), comEl = $("fCommune");
  var qtyOut = $("qty"), minus = $("qtyMinus"), plus = $("qtyPlus"), totalEl = $("total"), submitBtn = $("submitBtn"), formErr = $("formErr");
  var sumProduct = $("sumProduct"), sumDelivery = $("sumDelivery");
  var qty = 1, sending = false, started = false;

  function fillWilayas(sel) { W.forEach(function (n, i) { var o = d.createElement("option"); o.value = String(i + 1); o.textContent = (i < 9 ? "0" : "") + (i + 1) + " - " + n; sel.appendChild(o); }); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " DA"; }

  /* delivery lookup blocks ("شحال التوصيل لولايتك؟"), kept in sync with the form */
  var lookups = [].slice.call(d.querySelectorAll(".js-lookup"));
  function showLookup(box, code) {
    var r = C.DELIVERY[code], out = box.querySelector(".lookup-out");
    if (!r) { out.hidden = true; return; }
    out.querySelector(".js-home").textContent = fmt(r[0]);
    out.querySelector(".js-desk").textContent = fmt(r[1]);
    out.hidden = false;
  }
  lookups.forEach(function (box) {
    var sel = box.querySelector("select"); fillWilayas(sel);
    sel.addEventListener("change", function () {
      showLookup(box, sel.value);
      if (wilEl && sel.value && wilEl.value !== sel.value) { wilEl.value = sel.value; wilEl.dispatchEvent(new Event("change", { bubbles: true })); }
      try { w.clarity && w.clarity("event", "delivery_lookup"); } catch (e) {}
    });
  });
  function syncLookups() { lookups.forEach(function (box) { var sel = box.querySelector("select"); if (sel.value !== wilEl.value) { sel.value = wilEl.value; showLookup(box, wilEl.value); } }); }

  /* "measure your entrance" checker (only on pages that have it, only when widths are known) */
  var chk = $("chkWidth");
  if (chk) {
    var outEl = $("chkOut");
    var run = function () {
      var cm = parseFloat(String(chk.value).replace(",", "."));
      if (!(cm > 0)) { outEl.textContent = ""; return; }
      var fit = ["2", "3", "4"].filter(function (k) { var wd = parseFloat(C.WIDTH[k]); return wd && wd <= cm; });
      outEl.textContent = fit.length ? "تدخل عندك: " + fit.map(function (k) { return C.SIZE_NAME[k]; }).join("، ") + "." : "العرض قليل. كي نعيطولك نشوفو معاك الحل.";
    };
    chk.addEventListener("input", run);
  }

  if (!form) return;
  fillWilayas(wilEl);

  function pick(name) { return form.querySelector('input[name="' + name + '"]:checked').value; }
  function price() { return C.PRICE[pick("size")][pick("color")]; }
  function total() { return price() * qty; }
  function deliveryFee() { var r = C.DELIVERY[wilEl.value]; return r ? r[pick("delivery") === "desk" ? 1 : 0] : null; }
  function contents() {
    var s = pick("size"), c = pick("color");
    return { content_ids: ["MC" + s + "-" + c], content_name: "Meuble chaussure - " + C.SIZE_NAME[s] + " · " + C.COLOR_NAME[c], content_type: "product", num_items: qty, value: total(), currency: "DZD" };
  }
  function refresh() {
    var c = pick("color");
    form.querySelectorAll(".js-price").forEach(function (el) { el.textContent = fmt(C.PRICE[el.getAttribute("data-size")][c]); });
    qtyOut.textContent = qty; minus.disabled = qty <= 1; plus.disabled = qty >= C.MAX_QTY;
    var fee = deliveryFee(), rates = C.DELIVERY[wilEl.value];
    form.querySelectorAll(".js-del").forEach(function (el) { el.textContent = rates ? fmt(rates[+el.getAttribute("data-type")]) : ""; });
    sumProduct.textContent = fmt(total());
    sumDelivery.textContent = fee === null ? "اختار الولاية" : fmt(fee);
    sumDelivery.className = fee === null ? "muted" : "";
    sumDelivery.dir = fee === null ? "rtl" : "ltr";
    totalEl.textContent = fmt(total() + (fee || 0));
    form.querySelectorAll(".opt").forEach(function (l) { l.classList.toggle("is-on", l.querySelector("input").checked); });
    syncLookups();
  }
  minus.addEventListener("click", function () { if (qty > 1) { qty--; refresh(); begin(); } });
  plus.addEventListener("click", function () { if (qty < C.MAX_QTY) { qty++; refresh(); begin(); } });
  form.addEventListener("change", function (e) { refresh(); if (e.target.name !== "website") begin(); });
  form.addEventListener("input", function (e) { if (e.target.name !== "website") begin(); });

  function cleanPhone(v) {
    v = String(v || "").replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; }).replace(/\D/g, "");
    if (v.indexOf("00213") === 0) v = "0" + v.slice(5); else if (v.indexOf("213") === 0) v = "0" + v.slice(3); else if (v.length === 9) v = "0" + v;
    return v;
  }
  function setErr(el, msg) { var b = $(el.id + "Err"); if (b) b.textContent = msg || ""; el.setAttribute("aria-invalid", msg ? "true" : "false"); }
  function check() {
    var bad = null;
    function rule(el, ok, msg) { setErr(el, ok ? "" : msg); if (!ok && !bad) bad = el; }
    // order of the checks = order of the fields on the page
    var rules = [
      [phoneEl, function () { return /^0[567]\d{8}$/.test(cleanPhone(phoneEl.value)); }, "الرقم لازم يبدا بـ 05 ولا 06 ولا 07 وفيه 10 أرقام"],
      [nameEl, function () { return nameEl.value.trim().replace(/\s+/g, " ").length >= 3; }, "اكتب اسمك ولقبك"],
      [wilEl, function () { return wilEl.value !== ""; }, "اختار ولايتك"],
      [comEl, function () { return comEl.value.trim().length >= 2; }, "اكتب بلديتك"]
    ];
    rules.sort(function (a, b) { return a[0].compareDocumentPosition(b[0]) & 4 ? -1 : 1; });
    rules.forEach(function (r) { rule(r[0], r[1](), r[2]); });
    return bad;
  }
  [nameEl, phoneEl, wilEl, comEl].forEach(function (el) { el.addEventListener(el.tagName === "SELECT" ? "change" : "input", function () { if (el.getAttribute("aria-invalid") === "true") check(); }); });

  function begin() {
    if (started) return; started = true;
    var c = contents();
    try { w.fbq("track", "InitiateCheckout", c); } catch (e) {}
    try { w.gtag && w.gtag("event", "begin_checkout", { currency: "DZD", value: c.value, lp: C.LP, items: [{ item_id: c.content_ids[0], item_name: c.content_name, price: price(), quantity: qty }] }); } catch (e) {}
    try { w.clarity && w.clarity("event", "form_start"); } catch (e) {}
  }

  // price tags / buttons / tappable rows: jump to the form, preselect size / colour / delivery, track the click
  var bar = $("bar");
  function preset(name, value) { var r = value && form.querySelector('input[name="' + name + '"][value="' + value + '"]'); if (r) { r.checked = true; refresh(); } }
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-cta]");
    if (!a) return;
    preset("size", a.getAttribute("data-size"));
    preset("color", a.getAttribute("data-color"));
    preset("delivery", a.getAttribute("data-delivery"));
    var pos = C.LP + "_" + a.getAttribute("data-cta");
    try { if (w.__fbReady) w.fbq("trackCustom", "CTA_Click", { cta_position: pos }); else { var u = "https://www.facebook.com/tr?id=" + C.PIXEL_ID + "&ev=CTA_Click&cd[cta_position]=" + encodeURIComponent(pos) + "&noscript=1"; if (!(navigator.sendBeacon && navigator.sendBeacon(u))) new Image().src = u; } } catch (x) {}
    try { w.gtag && w.gtag("event", "cta_click", { cta_position: pos }); } catch (x) {}
    if ((a.getAttribute("href") === "#order" || a.hasAttribute("data-go")) && !form.hidden) { e.preventDefault(); $("order").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
  });
  // sticky bar: visible when the top "اطلب" button is off screen, hidden over the form
  var heroCta = d.querySelector('[data-cta="hero"]');
  if (bar && "IntersectionObserver" in w) {
    var heroOut = !heroCta, formIn = false, upd = function () { bar.classList.toggle("is-on", heroOut && !formIn); };
    if (heroCta) new IntersectionObserver(function (es) { heroOut = !es[es.length - 1].isIntersecting; upd(); }).observe(heroCta);
    new IntersectionObserver(function (es) { formIn = es[es.length - 1].isIntersecting; upd(); }).observe($("order"));
  } else if (bar) { bar.classList.add("is-on"); }

  function cookie(k) { var m = d.cookie.match(new RegExp("(?:^|; )" + k + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : ""; }
  var params = new URLSearchParams(w.location.search);

  function done(orderId, eventId) {
    var c = contents();
    // same event name + same event_id as the server (CAPI) event → Meta counts it once
    if (eventId) { // real orders only (bots: eventId = null)
      try { w.fbq("track", "Purchase", c, { eventID: eventId }); } catch (e) {}
      try { w.gtag && w.gtag("event", "purchase", { transaction_id: orderId, currency: "DZD", value: c.value, lp: C.LP, items: [{ item_id: c.content_ids[0], item_name: c.content_name, price: price(), quantity: qty }] }); } catch (e) {}
      try { w.clarity && w.clarity("event", "purchase"); } catch (e) {}
    }
    $("orderId").textContent = orderId;
    form.hidden = true; if (bar) bar.style.display = "none";
    var box = $("done"); box.hidden = false;
    try { box.focus({ preventScroll: true }); } catch (e) {}
    box.scrollIntoView({ block: "center" });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending) return;
    formErr.textContent = "";
    var bad = check(); if (bad) { bad.focus(); return; }
    var eventId = "mc_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
    if (form.elements.website.value) { done("MC-OK", null); return; } // bot trap: nothing is sent, no Purchase
    sending = true; submitBtn.classList.add("is-busy"); submitBtn.textContent = "… راهي تتسجّل";
    var data = new URLSearchParams();
    data.set("name", nameEl.value.trim());
    data.set("phone", cleanPhone(phoneEl.value));
    data.set("wilaya", wilEl.value);
    data.set("commune", comEl.value.trim());
    data.set("delivery", pick("delivery"));
    data.set("delivery_fee", String(deliveryFee() || ""));
    data.set("size", pick("size"));
    data.set("color", pick("color"));
    data.set("qty", String(qty));
    data.set("event_id", eventId);
    data.set("fbp", cookie("_fbp"));
    data.set("fbc", cookie("_fbc"));
    data.set("page_url", w.location.href.slice(0, 500));
    data.set("lp", C.LP);
    data.set("ua", navigator.userAgent || "");
    ["fbclid", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "test_event_code"].forEach(function (k) { if (params.get(k)) data.set(k, params.get(k)); });
    var ctrl = w.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
    fetch(C.ORDER_ENDPOINT, { method: "POST", body: data, signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) { clearTimeout(timer); if (res.ok && res.j && res.j.ok) { done(res.j.order_id || "", eventId); return; } throw new Error("bad response"); })
      .catch(function () {
        clearTimeout(timer); sending = false; submitBtn.classList.remove("is-busy"); submitBtn.textContent = C.SUBMIT_TEXT;
        formErr.textContent = "ما تبعثتش الطلبية. تأكد من الأنترنت وعاود اضغط «" + C.SUBMIT_TEXT + "».";
      });
  });

  refresh();
})();
