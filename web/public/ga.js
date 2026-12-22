/* Google Analytics 4, only after the visitor says yes. Kept as a file (not inline) so the Content Security Policy stays strict.
   Until then nothing is sent to Google and no cookie is set.
   The page asks, and passes the answer on with:
     window.dispatchEvent(new CustomEvent("anzeyl:analytics", { detail: { accept: true } }))   // false to refuse or withdraw
   The answer is kept in localStorage "anz_ga" as "yes" or "no". No entry means the visitor has not been asked. */
(function () {
  var s = document.currentScript, id = s && s.getAttribute("data-id"), KEY = "anz_ga", loaded = false;
  if (!id || !/^G-[A-Z0-9]{4,16}$/.test(id)) return;

  function start() {
    if (loaded || window["ga-disable-" + id]) return;
    // These addresses can carry a reset token or something the visitor typed, and Google would receive the address.
    if (/^\/(admin|dashboard|reset-password)\//.test(location.pathname) || /[?&](q|next)=/.test(location.search)) { setTimeout(start, 2000); return; }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(g);
  }

  function stop() {
    window["ga-disable-" + id] = true; // Google's own off switch, for a tag that is already running
    var host = location.hostname.split(".");
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      var end = name + "=; Max-Age=0; path=/";
      document.cookie = end;
      for (var i = 0; i < host.length - 1; i++) document.cookie = end + "; domain=." + host.slice(i).join(".");
    });
  }

  window.addEventListener("anzeyl:analytics", function (e) {
    var yes = !!(e.detail && e.detail.accept === true);
    try { localStorage.setItem(KEY, yes ? "yes" : "no"); } catch (x) {}
    if (yes) { window["ga-disable-" + id] = false; start(); } else stop();
  });
  try { if (localStorage.getItem(KEY) === "yes") start(); } catch (x) {}
})();
