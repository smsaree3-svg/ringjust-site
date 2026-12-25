// Which ad or post brought a visitor, and how many visits each page gets. No cookies, nothing kept on the visitor's device and
// no visitor id: each page tells RingJust it was opened, and hands the ad's name (the utm_ words in the address) to the trial
// form. What RingJust keeps, and for how long, is on the privacy page.
(function () {
  "use strict";
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"], q = new URLSearchParams(location.search), tag = {};
  KEYS.forEach(function (k) { var v = (q.get(k) || "").trim().slice(0, 80); if (/^[\w .+-]+$/.test(v)) tag[k] = v; });
  var ref = ""; try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) { /* no referrer */ }
  var own = ref === location.hostname.replace(/^www\./, "");
  var page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  // The first page a visitor lands on is remembered in the links themselves, so the trial form knows it.
  var from = q.get("from"); if (!/^[\w-]{1,40}$/.test(from || "")) from = page;
  if (ref && !own && !tag.utm_source) { tag.utm_source = ref.slice(0, 80); tag.utm_medium = "referral"; }

  document.querySelectorAll("a[href]").forEach(function (a) {
    var u; try { u = new URL(a.getAttribute("href"), location.href); } catch (e) { return; }
    var trial = u.hostname === "app.ringjust.com" && u.pathname === "/trial", demo = u.hostname === "calendly.com";
    var inside = u.hostname === location.hostname && /(\/|\.html)$/.test(u.pathname) && !(u.pathname === location.pathname && u.hash);
    if (!trial && !demo && !inside) return;
    if (!inside || Object.keys(tag).length) {
      Object.keys(tag).forEach(function (k) { u.searchParams.set(k, tag[k]); });
      if (!demo) u.searchParams.set("from", from);
      a.href = u.href;
    }
    if (demo) a.addEventListener("click", function () { count("demo"); });
  });

  // A visitor who asks not to be tracked is not counted at all.
  function count(what) {
    if (navigator.globalPrivacyControl || navigator.doNotTrack === "1" || location.hostname !== "ringjust.com") return;
    try {
      var n = new URLSearchParams({ what: what, page: page, source: tag.utm_source || "", medium: tag.utm_medium || "", campaign: tag.utm_campaign || "", content: tag.utm_content || "", site: own ? "" : ref });
      fetch("https://app.ringjust.com/site-count?" + n, { mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true, cache: "no-store" }).catch(function () {});
    } catch (e) { /* counting never gets in the way */ }
  }
  count(own ? "view" : "visit");
})();
