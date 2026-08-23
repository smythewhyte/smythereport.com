/**
 * api.js
 * -----------------------------------------------------------------------
 * Two data sources:
 *   - rss2json.com: converts RSS feeds to JSON (feeds can't be fetched
 *     directly from a browser — no CORS headers on most news sites)
 *   - Finnhub: stock quotes for the market ticker strip
 * Both are cached client-side to stay well within free-tier limits.
 * -----------------------------------------------------------------------
 */

const API = (() => {
  const cache = new Map();
  const FEED_CACHE_TTL_MS = 10 * 60 * 1000; // 10 min — news doesn't need second-by-second freshness
  const QUOTE_CACHE_TTL_MS = 30 * 1000;

  async function cachedFetch(url, ttl) {
    const hit = cache.get(url);
    if (hit && Date.now() - hit.time < ttl) return hit.data;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    const data = await res.json();
    cache.set(url, { data, time: Date.now() });
    return data;
  }

  function rssKeyConfigured() {
    return CONFIG.RSS2JSON_API_KEY && CONFIG.RSS2JSON_API_KEY !== "YOUR_RSS2JSON_API_KEY_HERE";
  }

  function finnhubKeyConfigured() {
    return CONFIG.FINNHUB_API_KEY && CONFIG.FINNHUB_API_KEY !== "YOUR_FINNHUB_API_KEY_HERE";
  }

  // ---- rss2json: fetch + normalize a single feed -------------------------
  async function getFeed(feedConfig) {
    const url =
      `${CONFIG.RSS2JSON_BASE_URL}?rss_url=${encodeURIComponent(feedConfig.feedUrl)}` +
      `&api_key=${CONFIG.RSS2JSON_API_KEY}&count=${feedConfig.count || 8}`;
    const data = await cachedFetch(url, FEED_CACHE_TTL_MS);
    if (data.status !== "ok") throw new Error(data.message || "Feed unavailable");
    return (data.items || []).map((item) => ({
      title: stripHtml(item.title),
      link: item.link,
      pubDate: item.pubDate,
      source: data.feed?.title || feedConfig.label,
    }));
  }

  function stripHtml(str) {
    const div = document.createElement("div");
    div.innerHTML = str || "";
    return div.textContent || div.innerText || "";
  }

  // ---- Finnhub: quotes for the market ticker ------------------------------
  async function getQuote(symbol) {
    const url = `${CONFIG.FINNHUB_BASE_URL}/quote?symbol=${encodeURIComponent(symbol)}&token=${CONFIG.FINNHUB_API_KEY}`;
    const q = await cachedFetch(url, QUOTE_CACHE_TTL_MS);
    if (q.c === 0 && q.pc === 0) throw new Error(`No quote data for "${symbol}"`);
    return { symbol, price: q.c, change: q.d, changePercent: q.dp };
  }

  async function getQuotes(symbols) {
    const settled = await Promise.allSettled(symbols.map(getQuote));
    return settled.map((r) => (r.status === "fulfilled" ? r.value : null)).filter(Boolean);
  }

  return {
    rssKeyConfigured,
    finnhubKeyConfigured,
    getFeed,
    getQuote,
    getQuotes,
  };
})();
