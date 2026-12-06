// Renders /upcoming/ from content/upcoming.json and content/events/*.json.

import { esc, paras, wa, jsonLd, renderHead, renderHeader, renderFooter } from "./layout.mjs";
import { renderEventCard, eventSchema } from "./events.mjs";

export function renderUpcoming(c, events) {
  const s = c.settings;
  const u = c.upcoming;
  const instagram = `https://www.instagram.com/${s.instagramHandle}/`;

  return `${renderHead(s, {
    title: `${u.heading} | Svara and Stillness`,
    description: u.metaDescription,
    path: "/upcoming/",
    extra: events.map((e) => `  ${jsonLd(eventSchema(e, s))}`).join("\n")
  })}
<body class="page page--upcoming">
${renderHeader("/", "upcoming")}

  <main id="main">
    <section class="page-head" id="top">
      <div class="container">
        <p class="eyebrow">${esc(u.eyebrow)}</p>
        <h1 class="page-head__title">${esc(u.heading)}</h1>
        <div class="page-head__intro">${paras(u.intro)}</div>
      </div>
    </section>

    <section class="events" aria-label="${esc(u.heading)}">
      <div class="container">
        <div class="event-list" data-events>${events.map((e) => renderEventCard(e, s)).join("")}
        </div>

        <div class="events-empty"${events.length ? " hidden" : ""} data-events-empty>
          <h2>${esc(u.emptyHeading)}</h2>
          ${paras(u.emptyText)}
          <div class="events-empty__actions">
            <a class="button" href="${esc(wa(s.whatsappNumber, "Hi, please let me know when your next group sound bath is announced."))}" target="_blank" rel="noopener">Notify me on WhatsApp</a>
            <a class="link" href="${esc(instagram)}" target="_blank" rel="noopener">Follow @${esc(s.instagramHandle)}</a>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-band">
      <div class="container cta-band__inner">
        <div>
          <h2>${esc(u.privateHeading)}</h2>
          ${paras(u.privateText)}
        </div>
        <a class="button" href="/#book">Book a private session</a>
      </div>
    </section>
  </main>
${renderFooter(s, "/")}`;
}
