// Upcoming sessions: loading, sorting and formatting. Times are entered and shown in India time.

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { esc, img, wa, absolute, SITE_URL } from "./layout.mjs";

const TZ = "Asia/Kolkata";
const OFFSET = "+05:30";

export const STATUS = {
  open: { label: "", schema: "InStock" },
  few: { label: "Few spots left", schema: "LimitedAvailability" },
  full: { label: "Fully booked", schema: "SoldOut" },
  cancelled: { label: "Cancelled", schema: "SoldOut" }
};

/* Published events that haven't finished yet, soonest first */
export function loadEvents(dir, now = new Date()) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => ({ slug: f.slice(0, -5), ...JSON.parse(readFileSync(join(dir, f), "utf8")) }))
    .filter((e) => e.published !== false && e.title && e.start)
    .map((e) => {
      const start = new Date(`${e.start.slice(0, 16)}:00${OFFSET}`);
      const end = new Date(start.getTime() + (Number(e.durationMinutes) || 60) * 60000);
      return { ...e, startDate: start, endDate: end, status: STATUS[e.status] ? e.status : "open" };
    })
    .filter((e) => !isNaN(e.startDate) && e.endDate > now)
    .sort((a, b) => a.startDate - b.startDate);
}

const fmt = (opts) => new Intl.DateTimeFormat("en-IN", { timeZone: TZ, ...opts });
const time = (d) => fmt({ hour: "numeric", minute: "2-digit", hour12: true }).format(d).replace(/\s?([ap])\.?m\.?/i, " $1m").toLowerCase();

export function dateParts(e) {
  return {
    month: fmt({ month: "short" }).format(e.startDate),
    day: fmt({ day: "numeric" }).format(e.startDate),
    weekday: fmt({ weekday: "short" }).format(e.startDate),
    long: fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(e.startDate),
    time: `${time(e.startDate)} – ${time(e.endDate)}`
  };
}

/* Compact UTC timestamp for calendar files, e.g. 20261219T130000Z */
const icsTime = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const isoLocal = (d) => new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 19) + OFFSET;

function reserveHref(e, s, when) {
  if (e.bookingLink) return e.bookingLink;
  return wa(s.whatsappNumber, `Hi, I'd like to reserve a spot for ${e.title} on ${when}.`);
}

export function renderEventCard(e, s, { compact = false } = {}) {
  const d = dateParts(e);
  const status = STATUS[e.status];
  const place = [e.venue, e.address].filter(Boolean).join(", ");
  const external = /^https?:/.test(reserveHref(e, s, d.long));
  const target = external ? ' target="_blank" rel="noopener"' : "";

  let action;
  if (e.status === "cancelled") {
    action = "";
  } else if (e.status === "full") {
    action = `<a class="button button--small button--ghost" href="${esc(wa(s.whatsappNumber, `Hi, ${e.title} on ${d.long} is fully booked. Please add me to the waitlist.`))}" target="_blank" rel="noopener">Join the waitlist</a>`;
  } else {
    action = `<a class="button button--small" href="${esc(reserveHref(e, s, d.long))}"${target}>Reserve a spot</a>`;
  }

  return `
          <article class="event${compact ? " event--compact" : ""}${e.status === "cancelled" ? " is-cancelled" : ""}" data-event-end="${e.endDate.toISOString()}">
            <p class="event__date" aria-hidden="true">
              <span class="event__month">${esc(d.month)}</span>
              <span class="event__day">${esc(d.day)}</span>
              <span class="event__weekday">${esc(d.weekday)}</span>
            </p>
            ${!compact && e.image ? img(e.image, e.imageAlt || "", 1200, 900, "event__photo") : ""}
            <div class="event__body">
              <h3 class="event__title">${esc(e.title)}</h3>
              ${status.label ? `<p class="event__status event__status--${e.status}">${esc(status.label)}</p>` : ""}
              <ul class="event__meta" role="list">
                <li><span class="visually-hidden">When: </span><time datetime="${isoLocal(e.startDate)}">${compact ? `<span class="visually-hidden">${esc(d.long)}, </span>` : `${esc(d.long)}, `}</time>${esc(d.time)}</li>
                ${compact ? (e.venue ? `<li>${esc(e.venue)}</li>` : "") : place ? `<li><span class="visually-hidden">Where: </span>${e.mapLink ? `<a href="${esc(e.mapLink)}" target="_blank" rel="noopener">${esc(place)}</a>` : esc(place)}</li>` : ""}
                ${e.price ? `<li><span class="visually-hidden">Price: </span>${esc(e.price)}</li>` : ""}
              </ul>
              ${!compact && e.summary ? `<p class="event__summary">${esc(e.summary).replace(/\n+/g, "<br>")}</p>` : ""}
              ${action || !compact ? `<div class="event__actions">
                ${action}
                ${compact || e.status === "cancelled" ? "" : `<button class="link event__cal" type="button" data-ics
                  data-title="${esc(e.title)}" data-start="${icsTime(e.startDate)}" data-end="${icsTime(e.endDate)}"
                  data-location="${esc(place)}" data-url="${SITE_URL}/upcoming/">Add to calendar</button>`}
              </div>` : ""}
            </div>
          </article>`;
}

export function eventSchema(e, s) {
  const offer = e.price && e.status !== "cancelled" ? {
    "@type": "Offer",
    url: `${SITE_URL}/upcoming/`,
    availability: `https://schema.org/${STATUS[e.status].schema}`,
    priceCurrency: "INR",
    ...(/\d/.test(e.price) ? { price: e.price.replace(/[^\d.]/g, "") } : {})
  } : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    startDate: isoLocal(e.startDate),
    endDate: isoLocal(e.endDate),
    eventStatus: `https://schema.org/${e.status === "cancelled" ? "EventCancelled" : "EventScheduled"}`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: e.venue || `${s.city}, ${s.region}`,
      address: { "@type": "PostalAddress", streetAddress: e.address || undefined, addressLocality: s.city, addressRegion: s.region, addressCountry: "IN" }
    },
    image: e.image ? [absolute(e.image)] : undefined,
    description: e.summary || undefined,
    offers: offer,
    organizer: { "@type": "Organization", name: "Svara and Stillness", url: SITE_URL }
  };
}
