// Cloudflare Worker entry: handles the admin login routes; everything else is the static site in dist/.

import { onRequestGet as auth } from "./functions/api/auth.js";
import { onRequestGet as callback } from "./functions/api/callback.js";

const routes = { "/api/auth": auth, "/api/callback": callback };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.svaranstillness.com" || url.protocol === "http:") {
      url.hostname = url.hostname.replace(/^www\./, "");
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    const handler = routes[url.pathname];
    if (handler && request.method === "GET") return handler({ request, env });
    return env.ASSETS.fetch(request);
  }
};
