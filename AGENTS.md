# AGENTS.md — maschnetwork.github.io

Personal blog of Maximilian Schellhorn. **Astro 6** static site (originally the
[smallworld](https://github.com/anaxite/astro-smallworld) theme) styled with
[Pico CSS](https://picocss.com/). Deployed to **GitHub Pages** at the custom domain
<https://maxschellhorn.at> (`maschnetwork.github.io` redirects there).

## Stack

- **Astro 6**: static output, zero client JS by default.
- **Pico CSS** (`@picocss/pico`) + SCSS (`sass`), all custom styles in `src/styles/main.scss`.
- **TypeScript** (strict). Path aliases in `tsconfig.json`: `~/*`, `@components/*`, `@layouts/*`, `@styles/*`, `@utils/*`.
- `@astrojs/sitemap` (sitemap on build), `@astrojs/rss` (`/rss.xml`), `sharp` (image optimization + OG card rendering).
- Node **22+** (CI uses Node 22; local verified on Node 24).

## Layout

```
src/
  settings.ts        Single source of truth: title, description, domain, locale,
                     author {name, role, summary, sameAs}, og {image, imageAlt, tagline}
  content.config.ts  Blog schema: title, description, pubDate (required); tags, cover (optional)
  content/blog/      One .md per post
  pages/
    index.astro      Home (includes SiteSchema JSON-LD)
    work.astro       Talks/articles/videos (was /featured, renamed). Hand-edited list, not a
                     collection: one `.section-label` per year (newest first), each entry an
                     `<li>` in `.work-list` with the link and a `.meta` span ("Talk · Event").
    blog/            Blog index + [...id].astro post route
    tags/            Tag index + per-tag pages
    about.astro      Uses src/assets/profile.png
    imprint.astro    Austrian legal disclosure (see Conventions)
    og/[id].png.ts   Build-time per-post OG card (one PNG per post)
    og-default.png.ts  Build-time default OG card for all non-post pages (same layout A):
                     "BLOG" kicker, `title` wordmark, `og.tagline` subline. No full name
                     on the card (user's choice).
    llms.txt.ts      Build-time llms.txt from settings + blog collection
    rss.xml.js, 404.astro
  components/        PageHead (meta/OG/Twitter), PageHeader/Footer, RecentPosts,
                     SiteSchema (Person + WebSite JSON-LD), TagList, TagLink, ...
  layouts/           Base.astro (GoatCounter script, PROD only), BlogPost.astro (BlogPosting JSON-LD)
  utils/og.ts        SVG -> PNG OG card renderer
  assets/            profile.png (imported, must be committed), fonts/ (Liberation Sans for OG cards)
  types/             opentype.d.ts (minimal types; opentype.js ships none)
public/              favicon.svg, robots.txt
scripts/pre-commit   gitleaks secret-scan hook (see Setup)
```

- **New post**: add a Markdown file under `src/content/blog/` with valid front-matter. Tag pages, RSS, sitemap, `llms.txt` and the post's OG card are all generated automatically.

  ```yaml
  ---
  title: Tenets for Writing This Blog
  description: One sentence for link previews, RSS and the OG card.
  pubDate: 2026-04-19
  tags: [meta, writing]
  ---
  ```

  The post page does **not** render `description`; it only feeds meta tags, the OG card, RSS and
  `llms.txt`. The post opens with its own first paragraph, so the two should not repeat each other.
- **Identity/description changes**: edit `src/settings.ts`. It feeds meta tags, JSON-LD, `llms.txt` and the OG card brand.

## Setup and run

```bash
npm install                                         # first time (node_modules is gitignored)
cp scripts/pre-commit .git/hooks/pre-commit         # install secret-scan hook (needs: brew install gitleaks)
npm run dev                                         # http://localhost:4321, hot reload
```

- `npm run build`: `astro check` + `astro build` -> `dist/` (exactly what CI runs).
- `npm run preview`: serve `dist/`, closest to production. Use it to verify routing, RSS, sitemap, `/og/*.png`.
- `npm run check`: type-check only. `npm run format`: Prettier over `src/`.
- Add `-- --host` to dev/preview to expose on the LAN.
- Pico SCSS deprecation warnings during build are harmless.

## Deploy

`.github/workflows/deploy.yml`: every push to `main` (or manual `workflow_dispatch`) runs
`npm ci && npm run build` on Ubuntu and deploys `dist/` to GitHub Pages. No manual step.
Do not push without the user's go-ahead.

## Conventions

- **Design voice**: humble, content-first, minimal chrome (reference: allthingsdistributed.com).
  No page `<h1>` titles on list pages; use the quiet uppercase `.section-label` instead.
  Lists use `.post-list` (whole row is one `<a>`: title left, date right) or `.tag-cloud`.
- **Pico bullets**: Pico sets `ul li { list-style: square }`. Any custom list needs an explicit
  `.your-list li { list-style: none }`; `none` on the `ul` alone is not enough.
- **Description line** (`description`, the meta description) follows the "[Name] on [what he builds]"
  pattern: "Maximilian Schellhorn on AI agents and the systems around them". Avoid buzzword stacks
  and the phrase "building with Agentic AI" (the user rejected it).
- **Tagline** (`og.tagline`) is a separate line used only as the subline of the default OG card:
  "Clarity through writing, verified through building" (from tenets 1 and 2). Changing one does
  not change the other.
- **Naming**: visible page text says "Max Schellhorn" (About, Work). Meta tags, JSON-LD, `llms.txt`
  and the imprint use "Maximilian Schellhorn". The default OG card shows the `maxschellhorn`
  wordmark and no full name (user's choice).
- **OG card** (`src/utils/og.ts`): editorial layout "A", approved by the user. Positions are fixed and
  top-anchored (kicker y=150, title lines y=300/390, description 80px below the last line,
  footer y=585 with domain left and post date right). Don't reintroduce vertical centering.
  All card text is converted to SVG paths with `opentype.js` from the bundled Liberation Sans
  (`src/assets/fonts/`, OFL), so sharp never looks up a system font and the card is identical
  locally and on CI. Don't switch back to SVG `<text>`: sharp's librsvg ignores `FONTCONFIG_FILE`
  on macOS, and CI has no Helvetica/Arial.
- **Imprint** (`/imprint`): § 25 MedienG small disclosure (name, Innsbruck Austria, site purpose)
  plus a GoatCounter privacy note. Must stay linked in the footer. If the site ever gets ads,
  affiliate links or sponsored posts, ECG § 5 applies and a postal address + email are required.
- **Analytics**: GoatCounter (`maschnetwork.goatcounter.com`), cookieless, loaded only in PROD.
- **RSS**: no XSLT stylesheet (Chrome is removing XSLT); readers don't need it.

## Gotchas

- `dist/` and `.astro/` are generated and gitignored. Never edit by hand.
- `note.md` is a personal scratch file (gitignored).
- `site` in `astro.config.mjs` drives canonical URLs, sitemap, RSS and `llms.txt` links.
  It must match the live domain (`https://maxschellhorn.at`), as must the sitemap URL in
  `public/robots.txt`.
- **Custom domain**: set in repo Settings -> Pages (apex `maxschellhorn.at`, Enforce HTTPS).
  DNS at Dynadot: 4 GitHub `A` + 4 `AAAA` records on the apex, `www` CNAME to
  `maschnetwork.github.io`, plus the `_github-pages-challenge-maschnetwork` TXT for
  verification. No `public/CNAME` file: Actions deploys ignore it.
- **Redirect loop between apex and `www`**: GitHub's CDN once cached stale 301s for the gzip
  variant only, so curl looked fine while browsers looped. Test with
  `curl -sI -H 'Accept-Encoding: gzip' https://maxschellhorn.at/`. A redeploy purges the cache.
- The job title appears in **three** places: `author.role` and `author.summary` in `settings.ts`,
  and a hardcoded sentence in `src/pages/about.astro`.

## Open items

- [ ] Optional: BlogPost polish (heading anchors, "Back to blog" link, restyle `TagList`),
      `og:image:width/height` for generated cards, `https://` for the GoatCounter script URL.
