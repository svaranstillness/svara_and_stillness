// Last step of every admin login: hand the result to the /admin window that opened this popup.
// Only the site's own origin can receive it.

export function reply(origin, status, payload) {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  const html = `<!doctype html><meta charset="utf-8"><title>Signing in…</title><p>Signing in…</p>
<script>
(function () {
  var origin = ${JSON.stringify(origin)};
  var message = ${JSON.stringify(message).replace(/</g, "\\u003c")};
  if (!window.opener) { document.body.textContent = "Please start the login from /admin."; return; }
  window.addEventListener("message", function (e) {
    if (e.origin !== origin) return;
    window.opener.postMessage(message, origin);
    setTimeout(function () { window.close(); }, 200);
  }, false);
  window.opener.postMessage("authorizing:github", origin);
})();
</script>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": "oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
    }
  });
}
