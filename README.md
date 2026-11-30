# EUROYoung website

Website of [EUROYoung](https://euroyoung.eu), the EURO Forum for early-stage researchers in
Operational Research. Built with [Astro](https://astro.build): almost everything you may want
to change is a YAML file in `src/data/`, editable directly on GitHub.

## Where things are

| What | File |
| --- | --- |
| Workshops and PhD schools (dates, venue, plenary speakers, committees, sponsors, photos) | `src/data/workshops.yaml` |
| Programme and other long sections of a workshop page | `src/content/workshops/<id>.md` |
| Panels and sessions (Activities page) | `src/data/activities.yaml` |
| News (home page, News page, RSS feed) | `src/data/news.yaml` |
| Positions, schools and courses | `src/data/opportunities.yaml` |
| Board | `src/data/board.yaml` |
| Email, social links, join form, key numbers | `src/data/site.yaml` |
| Members and countries on the home page (refreshed every night) | `src/data/member-stats.json` |
| Countries of the EURO member societies (map and About page) | `src/data/countries.yaml` |
| Images and PDFs | `public/assets/` (served at `/assets/...`) |
| Look and feel | `src/styles/global.css`, `src/styles/euroyoung.css` |

### Add a workshop

1. Add an entry to `src/data/workshops.yaml` (copy the previous one). `lat` and `lon` place the
   city on the animated map of the home page; `upcoming: true` marks the next edition.
2. Optional: create `src/content/workshops/<id>.md` with the programme (see the other files for
   the format) and put the photos in `public/assets/images/<folder>/`, then set `photos: <folder>`.
3. A plenary speaker needs only `name`; add `affiliation`, `photo`, `title`, `abstract`, `bio`,
   `website` and `slides` when you have them. Without a photo the initials are shown.

### Add a news item or an opportunity

Add an entry at the top of `src/data/news.yaml` or under `open:` in `src/data/opportunities.yaml`.
Expired opportunities go under `past:`.

## Member numbers

The "Members" and "Countries" figures on the home page come from `src/data/member-stats.json`.
Every night the publishing workflow refreshes that file from a small Google Apps Script web app,
`scripts/member-stats.gs`, which publishes only two numbers (no names, no emails): the members
of the Google Group and the different countries in the "Affiliation(s)" answers of the
membership form. Visitors of the site never contact Google.

One-time setup, by someone who owns the membership form and manages the Google Group:

1. Open the spreadsheet with the answers of the membership form, then **Extensions → Apps Script**.
   Paste the content of `scripts/member-stats.gs` and set `RESPONSES_SHEET_ID` (the long code in
   the address of the spreadsheet).
2. Run `computeStats` once from the editor, authorise it, and check the numbers in the log.
   Google lists only group members who have a Google account: if the members number is too low,
   set `MEMBERS_SOURCE = 'form'` to count the registrations in the form instead.
3. **Deploy → New deployment → Web app**, "Execute as: Me", "Who has access: Anyone". Copy the
   web app address.
4. On GitHub: **Settings → Secrets and variables → Actions → Variables → New repository
   variable**, name `MEMBER_STATS_URL`, value the web app address.
5. **Actions → Deploy to GitHub Pages → Run workflow** to update the site now (otherwise it
   happens at the next nightly run).

Without the variable, or if Google does not answer, the site keeps the numbers in
`src/data/member-stats.json`, which can also be edited by hand.

## Run it on your computer

Node.js 22 or later:

```sh
npm install
npm run dev      # http://localhost:4321, reloads when you edit a file
npm run build    # the site in dist/
```

## Publishing

- **Live site**: every push to `master` is built and published on GitHub Pages by
  `.github/workflows/deploy.yml` (Settings → Pages → Source must be "GitHub Actions").
  The custom domain is in `public/CNAME`.
- **Draft previews**: Cloudflare Pages builds the `draft` branch of the preview repository with
  `npm run build` (output `dist`). There pages get a `noindex` tag and a "Draft preview" label,
  and files over 25 MB (a Cloudflare limit) are left out.

Old addresses of the previous Jekyll site (`/naples2025/`, `/lugano2026/`, `/pastworkshops/`,
`/_pages/workshop22/`, ...) redirect to the new pages; the list is in `astro.config.mjs`.

## The old website

The previous Jekyll site (Minimal Mistakes theme), as it was online until November 2026, is kept
unchanged in the branch [`old-site-jekyll`](https://github.com/EUROYoung/euroyoung.github.io/tree/old-site-jekyll)
and in the tag `jekyll-site-final`. Nothing there is deleted: any page, image or document of the
old site can be recovered from it.
