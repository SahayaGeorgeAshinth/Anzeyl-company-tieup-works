// CloudFront viewer-request function for pages (not /api). Terraform puts the domain in (templatefile in cloudfront.tf),
// so keep dollar-brace and percent-brace out of the rest of this file. Tests: web/test/infra.test.ts.
// It adds index.html to folder addresses, and sends www, a missing end slash and doubled leading slashes to the
// one right address in a single redirect that keeps the query string (campaign tags, gclid).
var SITE = "https://${domain}";

function query(qs) {
  var out = [];
  for (var k in qs) {
    var all = qs[k].multiValue || [qs[k]];
    // Values arrive still percent-encoded, so they go back as they came.
    for (var i = 0; i < all.length; i++) out.push(all[i].value === "" ? k : k + "=" + all[i].value);
  }
  return out.length ? "?" + out.join("&") : "";
}

function handler(event) {
  var req = event.request;
  var host = req.headers.host ? req.headers.host.value.toLowerCase() : "";
  // "//evil.example/x" as a Location would leave the site, so leading slashes and backslashes become one slash.
  var uri = "/" + req.uri.replace(/^[\/\\]+/, "");
  if (!uri.endsWith("/") && uri.lastIndexOf(".") < uri.lastIndexOf("/")) uri += "/";
  if (uri !== req.uri || host.indexOf("www.") === 0) {
    return { statusCode: 301, statusDescription: "Moved Permanently", headers: { location: { value: SITE + uri + query(req.querystring) } } };
  }
  if (uri.endsWith("/")) req.uri = uri + "index.html";
  return req;
}
