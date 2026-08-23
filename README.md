# The Smythe Report

An old-web news &amp; markets aggregator — dense, link-heavy, no-frills — in the
spirit of drudgereport.com and refdesk.com. Plain HTML/CSS/JS, a real
`<table>` for the layout grid (on purpose), default browser link colors,
serif masthead, and a scrolling LED-style stock ticker.

No build step, no framework. Open `index.html` in a browser and it works
(once you add a free API key).

---

## 1. Get it running locally

1. **Get a free rss2json API key** — [rss2json.com/register](https://rss2json.com/register). Powers every news box on the page — this is the only key you strictly need.
2. **(Optional) Get a free Finnhub API key** — [finnhub.io/register](https://finnhub.io/register). Powers the scrolling market ticker strip only. Skip it and the ticker just hides itself; everything else still works.
3. Open `js/config.js` and paste your key(s) in:
   ```js
   RSS2JSON_API_KEY: "your_real_key_here",
   FINNHUB_API_KEY: "your_real_key_here", // optional
   ```
4. Serve it locally (recommended over double-clicking the file, to avoid browser file:// quirks):
   ```bash
   cd smythereport
   python3 -m http.server 8080
   # visit http://localhost:8080
   ```

### Free-tier limits
- rss2json: 10,000 requests/month on the free plan. This site caches each
  feed for 10 minutes client-side, so normal browsing won't come close.
- Finnhub: 60 requests/minute — the ticker's 8 symbols refresh well within that.

---

## 2. Customizing the sections

Everything about the news grid is controlled by the `FEEDS` array in
`js/config.js` — no HTML editing required to change sources:

```js
{
  id: "business",
  label: "BUSINESS & MARKETS",
  feedUrl: "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml",
  count: 8,        // headlines shown
  column: 2,        // which of the 3 layout columns (1, 2, or 3)
  barColor: "#0b3d0b", // header bar color for this box
}
```

Swap `feedUrl` for **any public RSS or Atom feed** — your local paper, a
subreddit's RSS, a YouTube channel feed, a blog — and it'll show up as its
own box. Add or remove entries from the array freely; the page lays them
out automatically.

To change which stocks scroll in the ticker, edit `MARKET_TICKER_SYMBOLS`
in the same file.

---

## 3. Where to put the source code

GitHub (or GitLab/Bitbucket) — same as any project you want versioned and
redeployable:

```bash
cd smythereport
git init
git add .
git commit -m "Initial commit"
gh repo create smythereport --private --source=. --push
```

Keep the repo private, or use environment-injected keys at deploy time, if
you don't want your API key visible in a public repo's source (see note
below).

---

## 4. Where to host it

Static site, so any static host works — same options as any project like
this:

| Host | Cost | Notes |
|---|---|---|
| **Netlify** | Free tier | Easiest git-connected deploys, auto-redeploy on push |
| **Cloudflare Pages** | Free | Fastest CDN |
| **GitHub Pages** | Free | Simplest if the repo's already on GitHub |

**Netlify, quick version:**
1. Push to GitHub (above).
2. [app.netlify.com](https://app.netlify.com) → Add new site → Import an existing project → pick the repo.
3. Build command: blank. Publish directory: `.`
4. Deploy. Future `git push`es auto-redeploy.

**GitHub Pages, quick version:**
1. Push to GitHub.
2. Repo → Settings → Pages → Source: "Deploy from a branch" → `main` / `/ (root)` → Save.
3. Live in a minute or two at `https://YOUR_USERNAME.github.io/smythereport/`.

To connect a custom domain (e.g. from GoDaddy) afterward, point the
domain's DNS at your host — each host's dashboard walks you through the
exact records once you add the domain there.

---

## 5. A note on the API key being visible

Like any static/client-side site, your rss2json key ships in the browser's
view-source. That's expected and fine on the free tier for personal use.
If you want to hide it for a public production deployment, put the fetch
calls in `js/api.js` behind a small serverless function (Netlify Functions,
Cloudflare Workers, Vercel Functions all have free tiers) that attaches the
real key server-side.

---

## Project structure

```
smythereport/
├── index.html          The whole page: masthead, ticker, headline, grid, footer
├── README.md
├── css/
│   └── style.css        Old-web styling — fonts, colors, the table-grid layout
└── js/
    ├── config.js          YOUR API KEYS + the list of news sections go here
    ├── api.js              rss2json + Finnhub request wrappers, caching
    └── app.js               Clock, ticker, headline, and grid rendering logic
```

## Notes

- The layout is intentionally fixed-width and table-based, like the sites
  it's modeled on — it doesn't reflow for mobile. That's a deliberate
  period-accurate choice, not an oversight.
- Headline HTML (bold tags, etc. that some feeds include in titles) is
  stripped automatically so headlines render as plain text.
- If a particular feed URL goes stale or a publisher changes their RSS
  path, that one box will show a small inline error — the rest of the page
  keeps working normally.
