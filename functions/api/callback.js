// Step 2 of the admin login: GitHub sends the admin back here; swap the code for a token
// and hand it to the /admin window. Needs GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.

import { reply } from "./_reply.js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookie = request.headers.get("Cookie") || "";
  const saved = (cookie.match(/(?:^|;\s*)oauth_state=([^;]+)/) || [])[1];

  if (!code || !state || state !== saved) {
    return reply(url.origin, "error", { message: "Login expired or was tampered with. Please try again." });
  }

  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", "User-Agent": "svara-admin" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/api/callback`
    })
  });
  const data = await res.json().catch(() => ({}));

  if (!data.access_token) {
    return reply(url.origin, "error", { message: data.error_description || "GitHub did not return a token." });
  }
  return reply(url.origin, "success", { token: data.access_token, provider: "github" });
}
