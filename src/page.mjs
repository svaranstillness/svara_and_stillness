// Renders the home page from the JSON files in content/.
// Edit wording and photos through /admin (or the JSON files), not here.

import { esc, paras, noWidow, wa, img, absolute, jsonLd, SITE_URL, BRAND_PATH, renderHead, renderHeader, renderFooter } from "./layout.mjs";
import { renderEventCard } from "./events.mjs";

export function renderPage(c, events = []) {
  const s = c.settings;
  const tel = "+" + s.whatsappNumber.replace(/\D/g, "");
  const instagram = `https://www.instagram.com/${s.instagramHandle}/`;

  const org = {
    "@context": "https://schema.org",
    "@type": "HealthAndBeautyBusiness",
    name: "Svara and Stillness",
    slogan: s.tagline,
    description: s.shareDescription,
    url: SITE_URL + "/",
    email: s.email,
    telephone: s.phoneDisplay,
    address: { "@type": "PostalAddress", addressLocality: s.city, addressRegion: s.region, addressCountry: "IN" },
    image: absolute(s.shareImage),
    sameAs: [instagram]
  };

  const sessions = c.sessions.items.map((item) => `
            <li class="session">
              ${img(item.image, item.imageAlt, 1200, 900, "session__photo")}
              <div class="session__body">
                <h3 class="session__name">${esc(item.name)}</h3>${(item.details || []).length ? `
                <ul class="session__meta" role="list">
                  ${item.details.map((d) => `<li>${esc(d)}</li>`).join("\n                  ")}
                </ul>` : ""}
                ${paras(item.body)}${item.tagline ? `
                <p class="session__tagline">${esc(item.tagline)}</p>` : ""}
                <a class="link" href="${esc(wa(s.whatsappNumber, item.whatsappMessage))}" target="_blank" rel="noopener">${esc(item.linkText)}</a>
              </div>
            </li>`).join("");

  const steps = c.visit.steps.map((step, i) => `
            <li class="step">
              <span class="step__dot" aria-hidden="true"></span>
              <span class="step__num">${String(i + 1).padStart(2, "0")}</span>
              <h3>${esc(step.title)}</h3>
              ${paras(step.body)}
            </li>`).join("");

  const instruments = c.instruments.items.map((item) => `
          <figure class="instrument${item.wide ? " instrument--wide" : ""}">
            ${img(item.image, item.imageAlt, 1200, 800)}
            <figcaption>
              <h3>${esc(item.name)}</h3>
              <p>${esc(item.description)}</p>
            </figcaption>
          </figure>`).join("");

  const faq = c.faq.items.map((item) => `
          <details class="faq__item">
            <summary>${esc(item.question)}</summary>
            <div class="faq__body">${paras(item.answer)}</div>
          </details>`).join("");

  const sessionOptions = [...c.sessions.items.map((i) => i.name), "Not sure yet"]
    .map((name) => `<option>${esc(name)}</option>`)
    .join("\n                  ");

  return `${renderHead(s, { title: s.siteTitle, description: s.metaDescription, shareDescription: s.shareDescription, extra: `  ${jsonLd(org)}` })}
<body>
${renderHeader("", "")}

  <main id="main">

    <!-- Hero -->
    <section class="hero" id="top">
      <div class="container hero__inner">
        <div class="hero__text">
          <h1 class="hero__title">${noWidow(c.hero.title)}</h1>
          <p class="hero__lede">${esc(c.hero.lede)}</p>
          <p class="hero__sub">${esc(c.hero.sub)}</p>
          <div class="hero__actions">
            <a class="button" href="#book">${esc(c.hero.primaryButton)}</a>
            <a class="link" href="#sessions">${esc(c.hero.secondaryLink)}</a>
          </div>
        </div>

        <div class="hero__art">
          <div class="hero__stage">
            <svg class="hero__mark" viewBox="430 180 450 250" aria-hidden="true" data-hero-mark>
              <path class="hero__line" pathLength="1" d="${BRAND_PATH}"/>
              <g class="hero__ripples" data-ripples></g>
            </svg>
            <button class="bowl" type="button" data-bowl aria-label="Strike a singing bowl (plays a soft tone)">
              <span class="bowl__halo" aria-hidden="true"></span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- About sound healing -->
    <section class="about" id="about">
      <div class="container about__inner">
        <figure class="about__figure">
          ${img(c.about.image, c.about.imageAlt, 1024, 1280)}
        </figure>
        <div class="about__text">
          <h2>${esc(c.about.heading)}</h2>
          <p class="about__lede">${esc(c.about.lede)}</p>
          ${paras(c.about.body)}
          ${c.about.mantra ? `<p class="about__mantra">${esc(c.about.mantra)}</p>` : ""}
          <dl class="facts">
            ${(c.about.facts || []).map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join("\n            ")}
          </dl>
        </div>
      </div>
    </section>

    <!-- Sessions -->
    <section class="sessions" id="sessions">
      <div class="container">
        <div class="section-head">
          <h2>${esc(c.sessions.heading)}</h2>
          ${paras(c.sessions.intro)}
        </div>

        <div class="sessions__layout">

          <ol class="session-list" role="list">${sessions}
          </ol>
        </div>
      </div>
    </section>

${events.length ? `
    <!-- Upcoming sessions preview (hidden by main.js once they have all passed) -->
    <section class="upcoming-teaser" data-events-teaser>
      <div class="container">
        <div class="upcoming-teaser__head">
          <div>
            <h2>${esc(c.upcoming.homeHeading)}</h2>
            ${paras(c.upcoming.homeIntro)}
          </div>
          <a class="link" href="/upcoming/">See all upcoming sessions</a>
        </div>
        <div class="event-list event-list--compact" data-events>${events.slice(0, 3).map((e) => renderEventCard(e, s, { compact: true })).join("")}
        </div>
      </div>
    </section>
` : ""}
    <!-- What happens in a session -->
    <section class="visit" id="visit">
      <div class="container">
        <div class="section-head section-head--light">
          <h2>${esc(c.visit.heading)}</h2>
          ${paras(c.visit.intro)}
        </div>

        <div class="steps" data-steps>
          <svg class="steps__wave" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength="1" d="M0 40Q62.5 0 125 40T250 40T375 40T500 40T625 40T750 40T875 40T1000 40"/>
          </svg>
          <ol class="steps__list" role="list">${steps}
          </ol>
        </div>
      </div>
    </section>

    <!-- Facilitator -->
    <section class="facilitator" id="facilitator">
      <div class="container facilitator__inner">
        <div class="facilitator__text">
          <h2>${esc(c.facilitator.heading)}</h2>
          <p class="facilitator__lede">${esc(c.facilitator.lede)}</p>
          ${paras(c.facilitator.body)}${c.facilitator.quote ? `
          <blockquote class="quote">
            <p>${esc(c.facilitator.quote)}</p>
          </blockquote>` : ""}
        </div>
        <figure class="facilitator__figure">
          ${img(c.facilitator.image, c.facilitator.imageAlt, 1024, 1280)}
        </figure>
      </div>
    </section>

    <!-- Instruments -->
    <section class="instruments" id="instruments">
      <div class="container">
        <div class="section-head">
          ${c.instruments.eyebrow ? `<p class="eyebrow">${esc(c.instruments.eyebrow)}</p>` : ""}
          <h2>${esc(c.instruments.heading)}</h2>
          ${paras(c.instruments.intro)}
        </div>
        <div class="instruments__grid">${instruments}
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="questions" id="questions">
      <div class="container questions__inner">
        <div class="questions__head">
          <h2>${esc(c.faq.heading)}</h2>
          ${paras(c.faq.intro)}
        </div>
        <div class="faq" data-faq>${faq}
        </div>
      </div>
    </section>

    <!-- Book -->
    <section class="book" id="book">
      <div class="container book__inner">
        <div class="book__intro">
          <h2>${esc(c.book.heading)}</h2>
          ${paras(c.book.intro)}

          <ul class="contact" role="list">
            <li>
              <a class="contact__item" href="${esc(wa(s.whatsappNumber, c.book.whatsappMessage))}" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a4.5 4.5 0 0 1-2.3-2.3l.8-1-1-2L9.5 8"/></svg>
                <span><span class="contact__label">WhatsApp</span><span class="contact__value">Message us</span></span>
              </a>
            </li>
            <li>
              <a class="contact__item" href="tel:${esc(tel)}">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3.5l1.5 4.5-2 1.5a11 11 0 0 0 6 6l1.5-2L20 15.5V19a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/></svg>
                <span><span class="contact__label">Call</span><span class="contact__value">${esc(s.phoneDisplay)}</span></span>
              </a>
            </li>
            <li>
              <a class="contact__item" href="mailto:${esc(s.email)}?subject=Session%20enquiry">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>
                <span><span class="contact__label">Email</span><span class="contact__value">${esc(s.email)}</span></span>
              </a>
            </li>
            <li>
              <a class="contact__item" href="${esc(instagram)}" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.6"/></svg>
                <span><span class="contact__label">Instagram</span><span class="contact__value">@${esc(s.instagramHandle)}</span></span>
              </a>
            </li>
            <li>
              <div class="contact__item">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>
                <span><span class="contact__label">Location</span><span class="contact__value">${esc(s.city)}, ${esc(s.region)}</span></span>
              </div>
            </li>
          </ul>
        </div>

        <form class="form" data-form data-whatsapp="${esc(s.whatsappNumber)}" novalidate>
          <input type="hidden" name="access_key" value="${esc(s.web3formsKey)}">
          <input type="hidden" name="subject" value="New session enquiry from svaranstillness.com">
          <input type="hidden" name="from_name" value="Svara and Stillness website">
          <input type="checkbox" name="botcheck" class="visually-hidden" tabindex="-1" autocomplete="off">

          <h3 class="form__title">${esc(c.book.formTitle)}</h3>

          <div class="field">
            <label for="f-name">Your name</label>
            <input id="f-name" name="name" type="text" autocomplete="name" required>
            <p class="field__error" id="f-name-error">Enter your name so we know who to reply to.</p>
          </div>
          <div class="form__row">
            <div class="field">
              <label for="f-phone">Phone or WhatsApp</label>
              <input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required>
              <p class="field__error" id="f-phone-error">Enter a phone number we can reach you on.</p>
            </div>
            <div class="field">
              <label for="f-email">Email <span class="field__optional">(optional)</span></label>
              <input id="f-email" name="email" type="email" autocomplete="email">
              <p class="field__error" id="f-email-error">Enter a valid email address, or leave this blank.</p>
            </div>
          </div>
          <div class="form__row">
            <div class="field">
              <label for="f-session">Session</label>
              <div class="select">
                <select id="f-session" name="session">
                  ${sessionOptions}
                </select>
              </div>
            </div>
            <div class="field">
              <label for="f-date">Preferred date <span class="field__optional">(optional)</span></label>
              <input id="f-date" name="preferred_date" type="date">
            </div>
          </div>
          <div class="field">
            <label for="f-message">Anything we should know? <span class="field__optional">(optional)</span></label>
            <textarea id="f-message" name="message" rows="4"></textarea>
          </div>

          <button class="button button--full" type="submit" data-submit>
            <span class="button__text">Send enquiry</span>
          </button>
          <p class="form__status" role="status" aria-live="polite" data-status></p>
        </form>
      </div>
    </section>
  </main>

${renderFooter(s, "")}`;
}
