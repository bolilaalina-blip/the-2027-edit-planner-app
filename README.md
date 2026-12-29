# The 2027 Edit

A private, offline planner for the year 2027, by HerPlanToBloom. It is a static website: no server, no accounts, no
analytics, no requests to other sites. Everything a reader writes stays in their own browser.

## Start

Node.js 22 or newer.

    npm install
    npm run dev        # work on it, http://localhost:5173
    npm run build      # the finished site, in dist/
    npm run preview    # look at the finished site, http://localhost:4173

## Put it online

Upload the contents of `dist/` to any static host. Step by step, in Russian: [docs/DEPLOY.md](docs/DEPLOY.md).

Choose the final address **before the first sale**. A browser keeps entries per address, so moving the planner later leaves
every reader with an empty one until they restore a backup.

## Change it

| What | Where |
|---|---|
| How fast flowers grow | `src/growth.config.ts` |
| XP, levels, daily limits | `src/gamification.config.ts` |
| Quests, challenges, seals, unlocks | `src/data/{quests,challenges,badges,decor}.ts` |
| Month texts, flowers, habit templates | `src/data/{months,flowers,habitTemplates}.ts` |
| Public holidays | `src/data/holidays.ts` |
| Colours of every look | `src/styles/themes.css` |
| Drawings and layout of the banners | `src/components/art/Scenes.tsx`, `src/components/Banner.tsx` |
| Suggested rituals | `RITUALS` in `src/lib/model.ts` |
| What is saved, and its shape | `src/lib/model.ts` |
| Version shown in Settings | `version` in `package.json` |

Colours, type and components are shown together at `#/kit`. The page has no link in the planner. `PLAN.md` explains the
decisions behind the design.

After publishing a new edition, readers see "An updated planner is ready" and choose when to refresh. Their entries stay.
A new field in `src/lib/model.ts` needs a default value, so that older entries and backup files still open.

## Test

    npm test                          # dates, growth, limits, money, backups
    npm run build && npm run e2e      # a real browser: offline, print, accessibility, backups, layout

Stop `npm run preview` before the browser tests. On a new computer run `npx playwright install chromium` once.
Results and open points: [docs/QA.md](docs/QA.md).

## Pictures for the shop

    npm run build && npm run shots

Opens the planner with the demo year in `shop/demo-year.json` and writes plain screenshots to `shop/out/screens` and
finished 3000 x 2250 listing pictures to `shop/out/listing`. Texts and layouts are in `shop/listing.mjs`.

## The PDF for buyers and the listing text

    npm run build && npm run shots && npm run buyer-pdf -- https://2027.example.com/

Use the final address. The result is `shop/out/The-2027-Edit.pdf`, with a link and a QR code. Without an address the command
makes a draft. The listing text, tags and alt texts are in [shop/LISTING.md](shop/LISTING.md).

## Good to know

- **No sync.** Each browser keeps its own planner. A backup file moves it.
- **The link is the product.** Anyone who has the address can open the planner. There is no login by design. Search
  engines are asked not to list it (`noindex` in `index.html`).
- **Private windows** forget entries when they close.
- Fonts: Gloock, Figtree and Caveat, all under the SIL Open Font License, bundled with the site; the licence travels along as `font-licenses.txt`.
