# Svara and Stillness website guide

The site is hosted on **Cloudflare Workers** (free, commercial use allowed). Text and photos are edited at **`/admin`**.
Each time the admin clicks **Publish**, the change is saved to GitHub, and Cloudflare rebuilds the site in about a minute.

## How it fits together

| Folder or file | What it is |
| --- | --- |
| `content/*.json` | All the wording, photo paths and contact details. The admin panel edits these. |
| `src/page.mjs` | The page layout. It turns the content into HTML. |
| `build.mjs` | Builds the finished site into `dist/` (run `node build.mjs`). |
| `admin/` | The admin panel (Decap CMS). `config.yml` lists the editable fields. |
| `worker.js`, `wrangler.jsonc` | Cloudflare settings. They serve the site and route the admin login. |
| `functions/api/` | The GitHub login for the admin panel. |
| `images/` | All site photos, including ones uploaded through the admin panel. |

## One-time setup

### 1. Put the site on Cloudflare
1. Push this repo to GitHub (`svaranstillness/svara_and_stillness`).
2. Sign up free at dash.cloudflare.com, then go to **Workers & Pages → Create → Import a repository** and pick the repo.
3. Settings: **Build command** `node build.mjs`, **Deploy command** `npx wrangler deploy`. Leave everything else as it is.
4. Deploy. The site goes live at `https://svara-and-stillness.<account>.workers.dev`.

### 2. Turn on the admin login
1. On GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Homepage URL: `https://svaranstillness.com`
   - Authorization callback URL: `https://svaranstillness.com/api/callback`
     (Use the `workers.dev` address instead until the domain is connected. You can edit this later.)
2. Copy the **Client ID**, then generate a **Client secret**.
3. In Cloudflare: open the Worker, go to **Settings → Variables and Secrets**, and add both as type **Secret**:
   - `GITHUB_CLIENT_ID`: the client ID
   - `GITHUB_CLIENT_SECRET`: the secret
4. Click **Deploy**. Secrets take effect straight away.

### 3. Give someone admin access
There are two ways to log in. You can switch on either one, or both.

**Username and password (no GitHub account needed)**
1. Logged in to GitHub as `svaranstillness`, create a key:
   - Go to **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
   - Name: `Website admin`.
   - Expiration: the longest offered. Set a reminder to renew it.
   - Repository access: **Only select repositories** → `svara_and_stillness`.
   - Permissions → Repository permissions → **Contents: Read and write**.
   - Click **Generate token** and copy it.
2. In Cloudflare, open the Worker → **Settings → Variables and Secrets** and add both as type **Secret**:
   - `GITHUB_TOKEN`: the token from step 1.
   - `ADMIN_USERS`: each admin as `username:password`, separated by `;`.
     Example: `priya:long-secret-phrase-1; rahul:another-long-phrase`.
     Passwords must be at least 10 characters and must not contain `;`.
3. To add or remove an admin, or change a password, edit `ADMIN_USERS` and click **Deploy**.

Changes saved this way show in GitHub history under the `svaranstillness` account.

**GitHub account**
The person needs a free GitHub account. In the GitHub repo, go to **Settings → Collaborators → Add people**.
Only people with write access to the repo can save changes.

### 4. Connect your own domain (svaranstillness.com)
**Move DNS to Cloudflare.** Keep the domain registered at GoDaddy.
1. In Cloudflare, go to **Add a domain**, enter `svaranstillness.com`, and choose the Free plan.
2. Cloudflare shows two nameservers. In GoDaddy, go to **My Products → Domain → DNS → Nameservers → Change → "I'll use my own nameservers"** and paste them in.
3. Once it's active (minutes to a few hours), open the Worker, go to **Settings → Domains & Routes → Add → Custom domain**, and add `svaranstillness.com`. Do the same for `www.svaranstillness.com`.
4. HTTPS is set up automatically.

Custom domains on Workers need the domain's DNS on Cloudflare, so you must use these steps (moving DNS to Cloudflare).

After the domain works, update the GitHub OAuth App callback URL to `https://svaranstillness.com/api/callback`.
You can then cancel GoDaddy *hosting*. Keep the domain registration.

## Using the admin panel
1. Go to `https://svaranstillness.com/admin` and click **Log in**. Then use your username and password, or **Continue with GitHub**.
2. Pick a section, for example **3. Sessions**.
3. Edit the text. Leave a blank line between paragraphs.
4. To replace a photo, click the photo field, then **Choose different image → Upload**.
5. Click **Publish → Publish now**. The live site updates in about a minute.

Every change is kept in GitHub history, so you can undo anything.

**To add an upcoming session:** go to **Upcoming sessions → New Session**. Fill in the title, date and time (India time), length, venue, price and photo, then click **Publish**.
- It appears on `/upcoming/`. The next three sessions also show on the home page.
- Once a session has finished, it disappears from the site by itself.
- Set **Availability** to show "Few spots left", "Fully booked" (adds a waitlist button) or "Cancelled".
- Untick **Show on website** to hide a session without deleting it.
- **Reserve a spot** opens WhatsApp with the session name filled in. If you add a **Booking link** (for example, a payment link), the button opens that instead.
- When no sessions are scheduled, the page shows a "New dates coming soon" message.

**To download a photo:** click **Media** in the top bar, select the photo, then click **Download**.
The same screen also lets you upload new photos and delete unused ones.
Don't delete a photo that is still shown on the site.

## Enquiry form
Sign up free at web3forms.com with info@svaranstillness.com. Then paste the access key in the admin panel under **9. Contact details and SEO → Web3Forms access key**.
Until you do, the form opens WhatsApp with the visitor's details filled in.

## Developer notes
- Preview locally: `node build.mjs`, then serve `dist/` (for example `python -m http.server -d dist`).
- After changing `css/styles.css` or `js/main.js`, bump the `?v=` number in `src/page.mjs`.
- Don't edit `dist/`. It is rebuilt on every deploy.
