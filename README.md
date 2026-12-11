# Shadab Alam — Portfolio

A single-page portfolio built with React 18 and Webpack 5, deployed to GitHub
Pages.

**Live:** https://sha1am.github.io/portfo1io/

## Features

- **Sticky navigation** with scroll-progress bar, active-section highlighting
  driven by scroll position, and a slide-down menu below 900px.
- **Light and dark themes.** The choice is persisted in `localStorage` and
  applied by an inline script in `<head>` before first paint, so the page never
  flashes the wrong theme.
- **Design token system.** Colour, type scale, spacing, radii and motion are all
  CSS custom properties defined once in `src/features/portfolio/portfolio.css`;
  the light theme re-declares the same names.
- **Accessible by default.** Skip link, visible focus rings, labelled controls,
  Escape-to-close and scroll-lock on the mobile menu, and a full
  `prefers-reduced-motion` path that disables every animation.
- **Content-driven.** The checked-in content provides defaults; after the
  one-time Supabase setup, portfolio changes can be published from `/admin`.
- **Owner editor.** Sign in with `shadab.connect17@gmail.com` to update copy,
  projects, work history, links, résumé, and profile photo. Database policies
  restrict writes and image uploads to that Google account.
- **Self-updating coding stats.** LeetCode and Codeforces solved counts are
  pulled from each platform's API at build time and refreshed daily by CI.

## Easter egg

A small egg sits in the bottom-left corner. Leave the page open for ~22 seconds
and it hatches into a ship that chases your cursor and shoots at it. Press
**W A S D** to take the controls, **Space** to fire, **Esc** to dismiss.
Shots knock headings and chips out of place; they spring back on their own.

To hatch it again at any time, click the small egg in the footer, next to
"Built with React and Webpack".

It is built to stay out of the way of anyone who is actually here to read the
site:

- Arrow keys and Space keep scrolling the page until you press WASD to opt into
  piloting. Hijacking them by default would silently break scrolling.
- Dismissing it pauses the *automatic* hatch for 7 days rather than switching
  it off. The footer trigger keeps working throughout, so there is always a way
  back in.
- It never runs on touch devices, narrow screens, or for visitors with
  `prefers-reduced-motion: reduce`.
- The canvas takes no pointer events, so every link stays clickable, and hits
  displace text with `transform` only - layout can never be disturbed, and every
  displacement is reverted on a timer and on teardown.

Timings live in `src/features/spaceship/constants.js`.

## Getting started

```bash
npm install
npm start          # dev server on http://localhost:3000
npm run build      # production build into dist/
```

## Project structure

```
src/
├── app/                      App root and CSS reset
├── shared/
│   ├── constants/            Theme, storage keys, a11y labels
│   ├── hooks/                useTheme, useActiveSection, useScrollState, useReveal
│   ├── services/             Supabase client and shared portfolio content
│   └── utils/                Google Drive URL helpers
├── features/portfolio/
│   ├── PortfolioPage.js      Public page composition
│   ├── AdminPage.js          Owner-only content editor
│   ├── portfolio.css         Design tokens + all component styles
│   ├── components/           Header, hero, timeline, cards, footer, icons
│   └── data/content.js       All site content
└── assets/images/

supabase/schema.sql           Supabase table, image bucket, and RLS policies
```

## Updating content

After setup, use the **Owner login** link in the footer or open `/admin`.
Publishing saves directly to Supabase, so routine content changes do not need a
code edit or redeploy.

| What | Where |
| --- | --- |
| First-run/default content | matching export in `src/features/portfolio/data/content.js` |
| Résumé, profile photo, intro, About text | Admin → Profile & links / About |
| Projects and experience | Admin → Projects / Experience (JSON editors) |
| Skills, stats, achievements, social and contact links | Admin → Skills & contact (JSON editor) |
| Coding-profile counts | automatic — see below |
| Navigation items | `navigationItems` in `data/content.js` |

## Admin setup (free Supabase project)

The portfolio is a static GitHub Pages site. Supabase provides the database,
Google sign-in, and public image storage. The site uses only the Supabase
publishable/anon key; Row Level Security allows public reads of the website's
content and restricts writes to the owner.

1. Create a Supabase project on the Free plan.
2. In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql). It
   creates the content table, profile image bucket, and owner-only write
   policies. The owner email is `shadab.connect17@gmail.com` in the SQL and app
   config.
3. In **Project Settings → API**, copy the Project URL and publishable key (or
   legacy anon key) into `supabaseUrl` and `supabaseAnonKey` in
   `public/site-config.js`. These browser keys are public by design; never put
   a `service_role` or secret key in that file.
4. In **Authentication → Providers → Google**, enable Google and add a Web
   OAuth client ID and secret. In Google Cloud, add the origins
   `https://sha1am.github.io` and `http://localhost:3000`; set Google's
   authorized redirect URI to the callback URL shown by Supabase (usually
   `https://<project-ref>.supabase.co/auth/v1/callback`).
5. In **Authentication → URL Configuration**, set the Site URL to
   `https://sha1am.github.io/portfo1io/` and add redirect URLs
   `https://sha1am.github.io/portfo1io/admin` and
   `http://localhost:3000/admin`.
6. Run `npm start`, open `http://localhost:3000/admin`, and sign in with
   `shadab.connect17@gmail.com`. Commit and push `public/site-config.js` with
   the public Supabase URL/key filled in so the deployed site connects to the
   project too.

Supabase's Free projects can pause after a week of low activity; resume the
project in its dashboard if the site falls back to its checked-in content.
See the [project pausing policy](https://supabase.com/docs/guides/platform/free-project-pausing)
for the current behavior. For provider setup, see the
[Google sign-in guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
and the [Row Level Security guide](https://supabase.com/docs/guides/database/postgres/row-level-security).

The content table contains public website copy. Image uploads are limited to
5 MB and the supported image types. Supabase policies enforce owner-only writes
even if someone bypasses the admin screen.

## Coding-profile counts

The LeetCode and Codeforces counts refresh themselves. `scripts/fetch-coding-stats.mjs`
calls each platform's API and writes `src/features/portfolio/data/coding-stats.json`,
which the bundle imports.

```bash
npm run stats     # refresh the counts locally
npm test          # unit-test the response parsers
```

**Why this runs at build time rather than in the browser.** LeetCode's GraphQL
endpoint sends no CORS headers, so a `fetch` from the deployed page is blocked
before it reaches the server — and it needs a `Referer` header, which browsers
will not let JavaScript set. An earlier version of this site shipped exactly
that request; it failed on every page load, logged an error, and fell back to
hardcoded numbers. From Node there is no such restriction.

The deploy workflow runs on a daily cron (and on demand via *Run workflow* in
the Actions tab), so the published site is never more than a day stale without
anyone touching the repo.

**Failure behaviour.** The script never fails the build and never publishes a
worse number than it started with. If a platform errors, times out, or returns
a count *lower* than the committed one — which would mean the API changed shape
or returned partial history — that platform keeps its last known value and the
build carries on.

**StrataScratch** has no public API, so its count is the one genuinely manual
number: update `PROFILE_FALLBACKS.stratascratch` in `data/content.js`.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and
publishes `dist/` to GitHub Pages. `vercel.json` is included for Vercel
deployments.

---

Built by Shadab Alam.
