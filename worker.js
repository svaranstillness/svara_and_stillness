// Cloudflare Worker entry: handles the admin login routes; everything else is the static site in dist/.

import * as auth from "./functions/api/auth.js";
import * as callback from "./functions/api/callback.js";

const routes = { "/api/auth": auth, "/api/callback": callback };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.svaranstillness.com" || url.protocol === "http:") {
      url.hostname = url.hostname.replace(/^www\./, "");
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    const route = routes[url.pathname];
    if (route) {
      const handler = request.method === "GET" ? route.onRequestGet : request.method === "POST" ? route.onRequestPost : null;
      return handler ? handler({ request, env }) : new Response("Method not allowed", { status: 405 });
    }
    return env.ASSETS.fetch(request);
  }
};
