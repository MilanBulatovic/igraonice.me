# igraonice.me

A directory of children's playrooms in Montenegro. Parents find location, contact details, amenities, opening hours, and reviews in one place, and owners can list their playroom for free.

The site is at [igraonice.me](https://igraonice.me). The interface is available in Serbian (Latin) and English.

## What it does

- **Search.** Filter by city and neighborhood, search by name, and switch between a grid and a map.
- **Playroom profile.** Address, phone, price, capacity, age range, opening hours, photos, and video. Reviews come from Google Places and refresh periodically.
- **Favorites.** Signed-in users can save playrooms and open them again from their account.
- **Add a playroom.** Owners fill in a form (details, images, hours, prices). A listing stays pending until an administrator approves it, then it appears publicly.
- **Admin.** Review pending playrooms (approve or reject) and show or hide listings on the site.
- **Other pages.** About the platform, FAQ, contact, news, terms of use, and privacy policy.

Search, browsing, and adding a listing are free.

## Stack

- React 19 and React Router 7 (SSR)
- Tailwind CSS
- Neon (Postgres)
- Google Maps / Places
- Cloudinary for images and video
- Stack Auth and JWT for accounts
- i18n: `src/locales/sr.json` and `src/locales/en.json`

Requires Node.js 22 or newer.

## Run locally

```bash
npm install
npm run dev
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Local server |
| `npm run build` | Production build |
| `npm start` | Serves the build |
| `npm run typecheck` | Type check |

## Environment

The app reads configuration from environment variables. Without them, only the parts that do not depend on the database, maps, or email will work.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection |
| `AUTH_SECRET` | JWT signing secret |
| `VITE_PUBLIC_GOOGLE_MAPS_API_KEY` | Map and addresses |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image and video uploads |
| `NEXT_PUBLIC_STACK_PROJECT_ID`, `NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY`, `STACK_SECRET_SERVER_KEY` | Stack Auth |
| `PROTON_SMTP_USER`, `PROTON_SMTP_TOKEN` | Email (pending playroom, contact form) |
| `VITE_PUBLIC_RECAPTCHA_SITE_KEY` | reCAPTCHA on the contact form |

## Main routes

| Path | Page |
| --- | --- |
| `/` | Playroom list (grid and map) |
| `/igraonica/:slug` | A single playroom |
| `/dodaj-igraonicu` | Owner listing form |
| `/account/favorites` | Saved playrooms |
| `/account/admin` | Listing approval |
| `/o-platformi` | About the platform |
| `/faq` | FAQ |
| `/kontakt` | Contact form |
