/* Google Analytics 4 loader. Kept as a file (not inline) so the Content Security Policy stays strict. */
(function () {
  var s = document.currentScript, id = s && s.getAttribute("data-id");
  if (!id || !/^G-[A-Z0-9]{4,16}$/.test(id)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id);
  var g = document.createElement("script");
  g.async = true;
  g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
  document.head.appendChild(g);
})();
