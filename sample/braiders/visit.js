// Notes that this page was opened, how long it stayed open and how far it was scrolled. No cookies, nothing personal.
(function () {
  "use strict";
  var set = document.currentScript.dataset, q = new URLSearchParams(location.search);
  var b = (set.b || q.get("b") || "").trim().slice(0, 60), c = (set.c || q.get("c") || "").trim().slice(0, 60);
  if (!b || navigator.globalPrivacyControl || navigator.doNotTrack === "1" || !navigator.sendBeacon) return;
  if (q.has("test")) b = "Our test: " + b;
  var t0 = Date.now(), hidden = 0, hid = 0, deep = 0, did = {}, sent = 0, view = Math.random().toString(36).slice(2, 12);
  addEventListener("scroll", function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    deep = Math.max(deep, h > 0 ? Math.round(100 * scrollY / h) : 100);
  }, { passive: true });
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('a[href^="tel:"]')) did.call = 1; });
  document.addEventListener("input", function (e) { if (e.target.closest && e.target.closest("form")) did.form = 1; });
  // text/plain keeps it a simple request when the address is on another site
  var send = function () {
    navigator.sendBeacon(set.to, new Blob([JSON.stringify({ v: view, b: b, c: c, p: set.p,
      s: Math.round((Date.now() - t0 - hidden) / 1000), d: Math.min(deep, 100), a: Object.keys(did) })], { type: "text/plain" }));
  };
  var flush = function () { if (!sent) { sent = 1; send(); } };
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { hid = Date.now(); flush(); } else if (hid) { hidden += Date.now() - hid; sent = 0; }
  });
  addEventListener("pagehide", flush);
  send(); // the opening itself, so a visit counts even if the browser is killed
})();
