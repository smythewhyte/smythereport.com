/**
 * config.js
 * -----------------------------------------------------------------------
 * TWO free API keys power this site:
 *
 *   RSS2JSON  -> turns any news site's RSS feed into JSON your browser can
 *                read directly (plain RSS can't be fetched client-side —
 *                most sites don't allow it — rss2json solves that).
 *                Get a free key: https://rss2json.com/register
 *                Free tier: 10,000 requests/month.
 *
 *   FINNHUB   -> powers the small stock ticker strip. Optional — if you
 *                skip it, the ticker just won't render, everything else
 *                still works.
 *                Get a free key: https://finnhub.io/register
 *
 * Paste your keys below. That's the only file you need to edit.
 * -----------------------------------------------------------------------
 */

const CONFIG = {
  RSS2JSON_API_KEY: "s8bplkndoqpifkih8r1kifwexpigst8a7njo9tyt",
  RSS2JSON_BASE_URL: "https://api.rss2json.com/v1/api.json",

  FINNHUB_API_KEY: "d9vokb9r01qgk75pbh1gd9vokb9r01qgk75pbh20",
  FINNHUB_BASE_URL: "https://finnhub.io/api/v1",

  SITE_NAME: "The Smythe Report",
  SITE_TAGLINE: "News &amp; Markets — Straight Off The Wire",

  // Symbols in the scrolling market ticker strip (needs FINNHUB_API_KEY)
  MARKET_TICKER_SYMBOLS: ["SPY", "DIA", "QQQ", "AAPL", "MSFT", "NVDA", "TSLA", "AMZN"],

  /**
   * Each entry is one dense "category box" on the page.
   *   id       - unique key
   *   label    - header shown on the box
   *   feedUrl  - the RSS/Atom feed to pull from
   *   count    - how many headlines to show
   *   column   - which of the 3 layout columns it lands in (1, 2, or 3)
   *   barColor - CSS color for the header bar (keeps sections visually distinct,
   *              the way old directory sites color-coded categories)
   *
   * Swap any feedUrl for one you prefer — any public RSS/Atom feed works.
   */
  FEEDS: [
    {
      id: "top",
      label: "TOP STORIES",
      feedUrl: "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml",
      count: 9,
      column: 1,
      barColor: "#b30000",
    },
    {
      id: "world",
      label: "WORLD",
      feedUrl: "https://feeds.bbci.co.uk/news/world/rss.xml",
      count: 7,
      column: 1,
      barColor: "#1a2a52",
    },
    {
      id: "politics",
      label: "POLITICS",
      feedUrl: "https://rss.nytimes.com/services/xml/rss/nyt/Politics.xml",
      count: 7,
      column: 1,
      barColor: "#4a1a1a",
    },
    {
      id: "business",
      label: "BUSINESS &amp; MARKETS",
      feedUrl: "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml",
      count: 8,
      column: 2,
      barColor: "#0b3d0b",
    },
    {
      id: "technology",
      label: "TECHNOLOGY",
      feedUrl: "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml",
      count: 7,
      column: 2,
      barColor: "#264d73",
    },
    {
      id: "science",
      label: "SCIENCE &amp; THE WIRE",
      feedUrl: "https://rss.nytimes.com/services/xml/rss/nyt/Science.xml",
      count: 7,
      column: 2,
      barColor: "#4d3319",
    },
    {
      id: "sports",
      label: "SPORTS",
      feedUrl: "https://www.cbssports.com/rss/headlines/",
      count: 8,
      column: 3,
      barColor: "#003366",
    },
    {
      id: "opinion",
      label: "OPINION",
      feedUrl: "https://rss.nytimes.com/services/xml/rss/nyt/Opinion.xml",
      count: 7,
      column: 3,
      barColor: "#5c1a33",
    },
  ],
};
