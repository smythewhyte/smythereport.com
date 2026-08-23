/**
 * app.js — The Smythe Report
 */

// ---- Clock + date --------------------------------------------------------
function tickClock() {
  const now = new Date();
  document.getElementById("clock").textContent = now.toLocaleTimeString("en-US");
}
function renderToday() {
  const now = new Date();
  document.getElementById("today").textContent = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// ---- Fake persistent hit counter (localStorage, just for old-web charm) --
function renderHitCounter() {
  const key = "smythereport_hits";
  let hits = parseInt(localStorage.getItem(key) || "48213", 10);
  hits += 1;
  localStorage.setItem(key, String(hits));
  document.getElementById("hitcounter").textContent = String(hits).padStart(6, "0");
}

// ---- Config banner (shown until both/either API key is set) --------------
function renderConfigBanner() {
  const el = document.getElementById("configBanner");
  const missing = [];
  if (!API.rssKeyConfigured()) missing.push("RSS2JSON_API_KEY (for news)");
  if (!API.finnhubKeyConfigured()) missing.push("FINNHUB_API_KEY (for the market ticker, optional)");
  if (!missing.length) return;
  el.innerHTML = `
    <div class="config-banner">
      <strong>Heads up:</strong> add the following in <code>js/config.js</code> to go live:
      ${missing.join(" &middot; ")}. See README.md for free signup links.
    </div>`;
}

// ---- Market ticker ---------------------------------------------------------
async function renderTicker() {
  const track = document.getElementById("tickerTrack");
  if (!API.finnhubKeyConfigured()) {
    document.getElementById("tickerbar").style.display = "none";
    return;
  }
  try {
    const quotes = await API.getQuotes(CONFIG.MARKET_TICKER_SYMBOLS);
    if (!quotes.length) throw new Error("no data");
    const items = quotes
      .map((q) => {
        const cls = q.change >= 0 ? "tick-up" : "tick-down";
        const arrow = q.change >= 0 ? "▲" : "▼";
        return `<span class="${cls}">${q.symbol} ${q.price.toFixed(2)} ${arrow}${Math.abs(q.changePercent).toFixed(2)}%</span>`;
      })
      .join("&nbsp;&nbsp;&nbsp;&bull;&nbsp;&nbsp;&nbsp;");
    track.innerHTML = items + "&nbsp;&nbsp;&nbsp;&bull;&nbsp;&nbsp;&nbsp;" + items;
  } catch (e) {
    track.textContent = "Market data unavailable — check FINNHUB_API_KEY in js/config.js";
  }
}

// ---- Top banner headline ---------------------------------------------------
async function renderBannerHeadline() {
  const link = document.getElementById("bannerLink");
  if (!API.rssKeyConfigured()) {
    link.textContent = "Add RSS2JSON_API_KEY in js/config.js to load headlines.";
    return;
  }
  const topFeed = CONFIG.FEEDS.find((f) => f.id === "top") || CONFIG.FEEDS[0];
  try {
    const items = await API.getFeed(topFeed);
    if (!items.length) throw new Error("no items");
    link.textContent = items[0].title;
    link.href = items[0].link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } catch (e) {
    link.textContent = `Couldn't load top story: ${e.message}`;
  }
}

// ---- Category boxes, distributed into the 3 table columns -----------------
function timeAgo(pubDate) {
  if (!pubDate) return "";
  const then = new Date(pubDate.replace(" ", "T") + (pubDate.includes("Z") ? "" : "Z"));
  const diffMs = Date.now() - then.getTime();
  if (Number.isNaN(diffMs)) return "";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

async function renderCategoryBoxes() {
  const columns = { 1: document.getElementById("col1"), 2: document.getElementById("col2"), 3: document.getElementById("col3") };

  // Render an empty shell for every box immediately so the layout doesn't jump
  CONFIG.FEEDS.forEach((feed) => {
    const col = columns[feed.column] || columns[1];
    const box = document.createElement("div");
    box.className = "catbox";
    box.id = `catbox-${feed.id}`;
    box.innerHTML = `
      <div class="catbox-header" style="background:${feed.barColor}">${feed.label}</div>
      <div class="catbox-body"><div class="state-msg">Loading…</div></div>`;
    col.appendChild(box);
  });

  if (!API.rssKeyConfigured()) {
    CONFIG.FEEDS.forEach((feed) => {
      document.querySelector(`#catbox-${feed.id} .catbox-body`).innerHTML =
        `<div class="state-msg">Add RSS2JSON_API_KEY in js/config.js to load this feed.</div>`;
    });
    return;
  }

  // Fetch all feeds in parallel, fill each box as its data arrives
  CONFIG.FEEDS.forEach(async (feed) => {
    const body = document.querySelector(`#catbox-${feed.id} .catbox-body`);
    try {
      const items = await API.getFeed(feed);
      if (!items.length) {
        body.innerHTML = `<div class="state-msg">No headlines available right now.</div>`;
        return;
      }
      body.innerHTML = `<ul>${items
        .map(
          (n) => `
          <li>
            <a href="${n.link}" target="_blank" rel="noopener noreferrer">${escapeHtml(n.title)}</a>
            <span class="meta">${escapeHtml(n.source)} &middot; ${timeAgo(n.pubDate)}</span>
          </li>`
        )
        .join("")}</ul>`;
    } catch (e) {
      body.innerHTML = `<div class="state-msg error">Couldn't load: ${escapeHtml(e.message)}</div>`;
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("year").textContent = new Date().getFullYear();
  tickClock();
  setInterval(tickClock, 1000);
  renderToday();
  renderHitCounter();
  renderConfigBanner();
  renderTicker();
  renderBannerHeadline();
  renderCategoryBoxes();
});
