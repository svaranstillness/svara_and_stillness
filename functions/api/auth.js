// Admin login, step 1. The /admin "Log in" button opens this page in a popup.
//
// Two ways in, each switched on by Cloudflare secrets (Settings > Variables and Secrets):
//   Username and password: ADMIN_USERS ("name:password; name2:password2") and
//                          GITHUB_TOKEN (fine-grained token with Contents read/write on this repo only)
//   GitHub account:        GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET (OAuth app)

import { reply } from "./_reply.js";

const MIN_PASSWORD = 10;

function parseUsers(raw) {
  return String(raw || "")
    .split(/[;\n]/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const i = entry.indexOf(":");
      return i > 0 ? { name: entry.slice(0, i).trim().toLowerCase(), password: entry.slice(i + 1) } : null;
    })
    .filter((u) => u && u.password.length >= MIN_PASSWORD);
}

async function digest(text) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

/* Compare without leaking how many characters matched */
async function same(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

function githubRedirect(url, env) {
  const state = crypto.randomUUID();
  const github = new URL("https://github.com/login/oauth/authorize");
  github.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  github.searchParams.set("redirect_uri", `${url.origin}/api/callback`);
  github.searchParams.set("scope", url.searchParams.get("scope") === "public_repo" ? "public_repo" : "repo");
  github.searchParams.set("state", state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: github.toString(),
      "Set-Cookie": `oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
    }
  });
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

function loginPage({ passwordOn, githubOn, error = "", username = "", query = "" }) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Log in | Svara and Stillness</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond&family=Jost:wght@400;500&display=swap">
<style>
  :root { --ivory: #FAF5F1; --sand: #F3EBE4; --beige: #E0D6CC; --charcoal: #374140; --soft: #616A68; --terracotta: #C6805C; --ink: #9E5A37; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px 16px; background: var(--sand); color: var(--charcoal); font: 400 1rem/1.6 "Jost", Arial, sans-serif; }
  main { width: 100%; max-width: 380px; padding: 36px 32px; background: var(--ivory); border-radius: 6px; box-shadow: 0 20px 50px -30px rgba(47,56,55,.5); }
  .mark { width: 54px; margin-bottom: 18px; }
  .mark path { fill: none; stroke: var(--charcoal); stroke-width: 7; stroke-linecap: round; }
  .mark circle { fill: var(--terracotta); }
  h1 { margin: 0 0 6px; font: 400 2rem/1.1 "EB Garamond", Georgia, serif; }
  p.sub { margin: 0 0 26px; color: var(--soft); font-size: .9375rem; }
  label { display: block; margin: 0 0 6px; font-size: .875rem; font-weight: 500; }
  input { width: 100%; height: 48px; margin: 0 0 18px; padding: 0 14px; border: 1px solid var(--beige); border-radius: 4px; background: #fff; font: inherit; color: inherit; }
  input:focus { outline: 2px solid var(--ink); outline-offset: 1px; border-color: transparent; }
  .button { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; min-height: 50px; border: 1px solid var(--charcoal); border-radius: 999px; background: var(--charcoal); color: var(--ivory); font: 500 .9375rem/1 "Jost", Arial, sans-serif; letter-spacing: .03em; text-decoration: none; cursor: pointer; }
  .button:hover { background: #2F3837; }
  .button--ghost { background: transparent; color: var(--charcoal); }
  .button--ghost:hover { background: var(--sand); }
  .button svg { width: 18px; height: 18px; fill: currentColor; }
  .error { margin: 0 0 18px; padding: 10px 14px; border-radius: 4px; background: #F6E3DA; color: var(--ink); font-size: .875rem; }
  .or { display: flex; align-items: center; gap: 12px; margin: 22px 0; color: var(--soft); font-size: .8125rem; }
  .or::before, .or::after { content: ""; flex: 1; height: 1px; background: var(--beige); }
  .note { margin: 18px 0 0; color: var(--soft); font-size: .8125rem; text-align: center; }
</style>
</head>
<body>
<main>
  <svg class="mark" viewBox="440 185 430 240" aria-hidden="true"><path d="M624 214C636 206 634 194 620 195C598 197 584 222 574 262C564 302 556 334 530 366C506 396 468 420 455 412C444 404 470 372 520 344C600 300 700 242 792 228C832 222 857 238 850 274"/><circle cx="828" cy="320" r="25"/></svg>
  <h1>Admin log in</h1>
  <p class="sub">Edit the Svara and Stillness website.</p>
  ${error ? `<p class="error" role="alert">${escapeHtml(error)}</p>` : ""}
  ${passwordOn ? `<form method="post" action="/api/auth${escapeHtml(query)}">
    <label for="u">Username</label>
    <input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${escapeHtml(username)}"${username ? "" : " autofocus"}>
    <label for="p">Password</label>
    <input id="p" name="password" type="password" autocomplete="current-password" required${username ? " autofocus" : ""}>
    <button class="button" type="submit">Log in</button>
  </form>` : ""}
  ${passwordOn && githubOn ? `<div class="or">or</div>` : ""}
  ${githubOn ? `<a class="button${passwordOn ? " button--ghost" : ""}" href="/api/auth?method=github${escapeHtml(query.replace("?", "&"))}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.5 7.5 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.8-3.6 4 .3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 0z"/></svg>Continue with GitHub</a>` : ""}
  ${!passwordOn && !githubOn ? `<p class="error">Admin login has not been set up yet. See SITE-GUIDE.md.</p>` : ""}
  <p class="note">This window closes by itself once you are logged in.</p>
</main>
</body>
</html>`;
  return new Response(html, {
    status: error ? 401 : 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY" }
  });
}

function methods(env) {
  return {
    passwordOn: Boolean(env.GITHUB_TOKEN) && parseUsers(env.ADMIN_USERS).length > 0,
    githubOn: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET)
  };
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const on = methods(env);
  if (url.searchParams.get("method") === "github" && on.githubOn) return githubRedirect(url, env);
  // Keep scope/provider so the GitHub button can pass them on
  const query = url.search.replace(/([?&])method=[^&]*&?/, "$1").replace(/[?&]$/, "");
  return loginPage({ ...on, query });
}

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  const on = methods(env);
  if (!on.passwordOn) return loginPage({ ...on, error: "Password login is not set up." });

  // Only accept the form from this site's own login page
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return new Response("Forbidden", { status: 403 });

  const form = await request.formData();
  const username = String(form.get("username") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");

  let ok = false;
  for (const user of parseUsers(env.ADMIN_USERS)) {
    // Check every account so the response time doesn't reveal which usernames exist
    const match = (await same(username, user.name)) & (await same(password, user.password));
    if (match) ok = true;
  }

  if (!ok) {
    await new Promise((r) => setTimeout(r, 1200)); // slow down password guessing
    return loginPage({ ...on, error: "That username and password don't match.", username, query: url.search });
  }
  return reply(url.origin, "success", { token: env.GITHUB_TOKEN, provider: "github" });
}
