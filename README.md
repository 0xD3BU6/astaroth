# devlog — a PERN blog

A dark, monospace developer's blog: a **React** SPA backed by an **Express + Postgres**
API (the **PERN** stack: Postgres, Express, React, Node — with **Prisma** as the ORM),
so posts, tags, view counts, search, and stats are all data-driven rather than baked in
at build time.

The visual design — warm-plum palette, monospace type, tilt cards, hero header,
scrolling ticker, tag knowledge map — is modelled on the layout of
[crow.rip](https://www.crow.rip/). All markup, styles, and content here are written
from scratch; nothing is copied from that site.

> **Renaming the site:** everything identity-related (name, tagline, nav, socials,
> ticker text) lives in `client/src/config/site.js`. Change it there once.

## Stack

| Layer     | Tech                                                              |
|-----------|------------------------------------------------------------------|
| Front end | React 18, React Router 6, Vite 6, `marked` + `DOMPurify` for posts |
| API       | Express 4, Prisma 6, Helmet, CORS, compression, rate limiting    |
| Database  | PostgreSQL (posts, tags, view counts, contact messages)          |

## Features

- **Home** shows a single featured post — the pinned one, or the newest if none is
  pinned — centred in the viewport, with a link through to the full archive
- **All posts / Projects** listings with pagination and sort (newest, oldest, most-read, A–Z)
- **Post page** with hero, reading-time + word count, a live server-side **view counter**,
  auto-generated **table of contents** with scroll-spy, reading-progress bar,
  prev/next navigation, share-to-clipboard, and repo/stack metadata on project posts
- **Markdown** rendering with syntax-friendly styling, sanitised with DOMPurify
- **Tags** page with a tag cloud and an SVG **knowledge map** (no chart library —
  a tiny force simulation built from tag co-occurrence)
- **Search** — Postgres full-text search (`to_tsvector`/`websearch_to_tsquery`)
  with an `ILIKE` fallback, debounced, with highlighted snippets
- **Stats** dashboard — totals, posts-per-year, top tags, most-read, all live
- **Contact** form persisted to Postgres, with a honeypot + rate limiting
- **Admin panel** at `/admin` — write, edit, publish, pin and delete posts in a
  markdown editor with live preview, plus a contact-message inbox
- Responsive down to mobile; sticky header with animated ticker

## Motion & personality

The point is that the site feels *alive*, not merely dark.

- **Holographic cards** — three stacked layers: a blurred conic rainbow bloom behind
  the card, a prismatic wash anchored to the pointer, and a diagonal shine that sweeps
  across on hover. Cards also tilt toward the cursor in 3D.
  Tilt and scroll-reveal share one CSS transform so neither overrides the other, and
  pointer updates are batched into a `requestAnimationFrame`.
- **CRT mode** — the pill bottom-left toggles scanlines, a rolling band, vignette and a
  slow flicker, with a "power on" flash when you switch it on. Persists in `localStorage`.
- **Film grain** — a faint animated noise layer over the whole page.
- **The Ant King** — an insectoid monarch guards the bottom-right corner. Poking him
  cycles his mood: **idle** (slow menacing hover, violet aura) → **jolly** (springy
  bounce, eyes curve up, hearts) → **angry** (furious vibration, eyes turn to red
  slits, mandibles flare) → **roar** (rears back, lunges, and shakes the whole page).
  Each mood has its own aura colour, particles and dialogue. Original character design.
- **Konami code** (`↑↑↓↓←→←→BA`) — party mode: the page cycles hue and confetti falls.
  `Esc` or the code again to stop. Ignored while typing in an input.
- **Playful chrome** — nav icons pop and wiggle on hover with tooltip labels, the logo
  bobs (and spins if you click it five times), cards stagger in, pages fade on route change.
- Everything is disabled under `prefers-reduced-motion`.

## Admin panel

Go to **`/admin`** and enter the `ADMIN_KEY` from `server/.env`. The key is stored in
`localStorage` and sent as an `x-admin-key` header on every admin request.

| What | Where |
|------|-------|
| Post list with live/draft status, views, word counts | `/admin` |
| Write a new post | `/admin/new` |
| Edit an existing one | `/admin/edit/:slug` |
| Contact inbox (mark handled / delete) | `/admin` → messages tab |

The editor gives you a markdown textarea with a formatting toolbar, a live preview
toggle, auto-slug from the title, tag chips, thumbnail preview, publish/pin switches,
and project-only fields (repo, stack, status) when the category is `project`.
`Ctrl`/`Cmd`+`S` saves. Read time, word count and the table of contents are computed
server-side on save.

> **On the auth model:** this is a single shared secret, not user accounts — deliberate
> for a one-author blog. It means anyone with the key has full write access, so serve the
> site over HTTPS and use a long random `ADMIN_KEY`. If you ever want multiple authors or
> sessions that can be revoked, that's the point to swap in real auth.

## Project layout

```
astaroth/
├── package.json          # root scripts (concurrently runs both)
├── server/               # Express API
│   ├── prisma/
│   │   └── schema.prisma     # Post + Message models (Postgres)
│   └── src/
│       ├── index.js          # app entry
│       ├── config/db.js      # Prisma client singleton
│       ├── controllers/      # post + meta (tags/search/stats/contact)
│       ├── routes/           # /api router
│       ├── middleware/       # errors, admin key, asyncHandler
│       ├── utils/            # text.js (slug/read-time/TOC) + post.js (serialize)
│       └── seed/             # seed.js + posts.js
└── client/               # React + Vite SPA
    └── src/
        ├── api/client.js     # fetch wrapper
        ├── config/site.js    # site name, tagline, nav, socials  <- edit to rebrand
        ├── components/       # Header, PostCard, Markdown, KnowledgeMap, …
        ├── pages/            # Home, Post, Projects, Tags, Search, Stats, Contact, …
        ├── hooks/            # useApi, useDebounced
        └── styles/           # theme + component + page CSS
```

## Prerequisites

- **Node.js ≥ 18** (developed on 24)
- **PostgreSQL** running locally (developed against a `astaroth` database).
  Create it once, e.g. `createdb astaroth`, and point `DATABASE_URL` at it —
  or just use Docker (below), which stands it up on `localhost:5432` for you.

## Postgres via Docker (easiest)

`docker-compose.yml` provides Postgres 16 on **localhost:5432** with the exact
credentials already in `server/.env` (`postgres` / `postgres`, database `astaroth`):

```bash
docker compose up -d            # starts Postgres on localhost:5432
npm run install:all             # deps + prisma client
npm run db:setup                # migrate + seed
npm run dev                     # app on the host, talking to the container DB
```

Data persists in the `astaroth_pgdata` volume across restarts. Two optional add-ons:

```bash
# run the API + client in containers too, not just the DB
docker compose --profile full up --build      # API :1050, client :5173

# a web UI to browse the database
docker compose --profile tools up -d adminer  # http://localhost:8080
```

Stop everything with `docker compose down` (add `-v` to also wipe the data volume).

## Setup

```bash
# 1. install deps for root + server + client, and generate the Prisma client
npm run install:all

# 2. configure the server env — edit DATABASE_URL to match your Postgres
#    (server/.env is already created; update the user/password/db name)
$EDITOR server/.env

# 3. create the tables (runs the Prisma migration) and seed sample posts
npm run db:setup

# 4. run API (:1050) and client (:5173) together
npm run dev
```

> `db:setup` runs `prisma migrate dev` (which creates the migration + tables) then
> the seed. To reseed later without touching schema, just `npm run seed`. Handy
> extras: `npm --prefix server run prisma:studio` opens a data browser, and
> `npm --prefix server run db:reset` drops and recreates everything.

**If you already migrated an earlier version of the schema**, the project columns
replaced the old ones, so run a fresh migration before seeding:

```bash
npm run db:migrate    # prisma migrate dev — writes a new migration
npm run seed
```

Nothing of value is lost — the affected columns only ever held seed data. If Prisma
would rather start clean, `npm --prefix server run db:reset` drops and rebuilds.

Then open **http://localhost:5173**. Vite proxies `/api/*` to the Express server,
so there's nothing else to configure in development.

## Production build

```bash
npm run build          # builds client into client/dist
NODE_ENV=production npm start   # Express serves the API + the built SPA on :1050
```

## Deploying (Docker Postgres + PM2 + static dist)

One Node process serves both the API and the built SPA, so the only public
surface is that process, sitting behind nginx.

```
nginx :443  ──►  PM2 · astaroth-api :1050  ──►  Docker · postgres 127.0.0.1:5432
                   └── also serves client/dist
```

### 1. Database

```bash
cp .env.example .env          # then set a real POSTGRES_PASSWORD
npm run db:up                 # docker compose up -d db
```

Postgres binds to **127.0.0.1 only** — it is never published to the internet.
Data lives in the `astaroth_pgdata` volume and survives `docker compose down`.

### 2. Server config

Set the real values in `server/.env`:

```ini
NODE_ENV=production
PORT=1050
CLIENT_ORIGIN=https://astaroth.wtf
DATABASE_URL="postgresql://astaroth:<password>@localhost:5432/astaroth?schema=public"
ADMIN_KEY=<openssl rand -hex 32>
```

### 3. Build, migrate, run

```bash
npm run install:prod     # npm ci everywhere + prisma generate
npm run build            # client/dist
npm run migrate:deploy   # prisma migrate deploy — NOT migrate dev
npm run pm2:start        # pm2 start ecosystem.config.cjs --env production
pm2 save && pm2 startup  # survive reboots
```

Later deploys are one command — `npm run deploy` — which reinstalls, rebuilds,
migrates and `pm2 reload`s (zero-downtime).

Handy: `npm run pm2:logs`, `npm run pm2:status`, `npm run pm2:stop`.

### 4. Apache + TLS

`deploy/apache.conf.example` is a working vhost. It's a **name-based vhost**, so
it sits alongside whatever else Apache is already serving — other sites keep
answering on their own domains, untouched.

```bash
sudo a2enmod proxy proxy_http headers deflate ssl
sudo cp deploy/apache.conf.example /etc/apache2/sites-available/astaroth.wtf.conf
sudo a2ensite astaroth.wtf
sudo apache2ctl configtest && sudo systemctl reload apache2
sudo certbot --apache -d astaroth.wtf -d www.astaroth.wtf
```

It proxies to `:1050`, caches fingerprinted `/assets/` for a year, never caches
`index.html`, and sets `X-Forwarded-Proto` (Apache sets `X-Forwarded-For`
itself, which is what the API's `trust proxy` reads for real client IPs).

> `deploy/nginx.conf.example` is the equivalent for nginx, if this ever moves.

### Notes

- **PM2 runs one fork instance on purpose.** Rate-limit counters live in process
  memory, so N instances would multiply every limit by N. Move the limiter to
  Redis before switching to cluster mode.
- **Never run `npm run seed` on production.** It begins with `deleteMany({})` on
  posts and messages — it will wipe real content. It is a local-only command.
- `logs/` and `.env` are gitignored; the root `.env` is only read by compose,
  the API reads `server/.env`.

## API reference

| Method | Route                     | Purpose                              |
|--------|---------------------------|--------------------------------------|
| GET    | `/api/posts`              | list (query: `page,limit,tag,category,q,sort`) |
| GET    | `/api/posts/:slug`        | full post + TOC + prev/next + related |
| POST   | `/api/posts/:slug/view`   | increment view counter (rate-limited) |
| GET    | `/api/tags`               | tag counts + co-occurrence edges     |
| GET    | `/api/search?q=`          | text search with snippets            |
| GET    | `/api/stats`              | aggregate dashboard data             |
| POST   | `/api/contact`            | store a message (honeypot + limited) |
| POST/PUT/DELETE | `/api/posts[...]`| write ops, gated by `x-admin-key`    |

Admin-only routes (all require the `x-admin-key` header):

| Method | Route                        | Purpose                          |
|--------|------------------------------|----------------------------------|
| GET    | `/api/admin/verify`          | check a key + counts for the login screen |
| GET    | `/api/admin/posts`           | every post, **drafts included**   |
| GET    | `/api/admin/posts/:slug`     | full record for the editor        |
| GET    | `/api/admin/messages`        | contact submissions               |
| PATCH  | `/api/admin/messages/:id`    | mark handled / unhandled          |
| DELETE | `/api/admin/messages/:id`    | delete a message                  |

Write endpoints require the `x-admin-key` header to match `ADMIN_KEY` in `.env`.

## Notes

- The view counter is server-authoritative (a Postgres `views + 1` via Prisma's
  atomic `increment`), so it can't be inflated by a client refresh loop alone.
- `tags` is a native Postgres `text[]` column with a GIN index; tag filtering
  uses array containment and the knowledge-map/stats aggregates use `unnest`.
- Posts have two categories: `post` (the default) and `project`. Project posts get
  the extra `project` metadata block — repo link, stack, status — shown in the hero.
- Rebranding is a one-file change: `client/src/config/site.js`.
