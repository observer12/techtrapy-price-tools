// techtrapy-price-tools — zero-dependency PC component price history analysis.
// Prices are plain numbers in any single currency. Dates are ISO strings
// (YYYY-MM-DD) or Date objects. No network, no scraping, no tracking.

function toTime(date) {
  const t = date instanceof Date ? date.getTime() : Date.parse(date);
  if (!Number.isFinite(t)) throw new TypeError(`Invalid date: ${date}`);
  return t;
}

function cleanSeries(series) {
  if (!Array.isArray(series) || series.length === 0) {
    throw new TypeError("series must be a non-empty array of {date, price}");
  }
  return series
    .map((p) => {
      const price = Number(p.price);
      if (!Number.isFinite(price) || price < 0) {
        throw new TypeError(`Invalid price: ${p.price}`);
      }
      return { date: p.date, time: toTime(p.date), price };
    })
    .sort((a, b) => a.time - b.time);
}

/** Percentage change from `from` to `to`. Returns null when `from` is 0. */
export function percentChange(from, to) {
  const a = Number(from), b = Number(to);
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new TypeError("prices must be numbers");
  if (a === 0) return null;
  return ((b - a) / a) * 100;
}

/** Lowest price in the last `days` days (default 90), relative to the latest point. */
export function lowestInWindow(series, days = 90) {
  const pts = cleanSeries(series);
  const latest = pts[pts.length - 1].time;
  const cutoff = latest - days * 86400000;
  const inWindow = pts.filter((p) => p.time >= cutoff);
  const low = inWindow.reduce((m, p) => (p.price < m.price ? p : m), inWindow[0]);
  return { price: low.price, date: low.date, points: inWindow.length };
}

/** Is the latest price the lowest in the window? */
export function isWindowLow(series, days = 90) {
  const pts = cleanSeries(series);
  const latest = pts[pts.length - 1];
  return latest.price <= lowestInWindow(pts, days).price;
}

/**
 * Simple, explainable buy/wait signal from price history alone.
 * This is not financial advice; it only describes where today's price
 * sits versus its own recent history.
 */
export function buyWaitSignal(series, { days = 90 } = {}) {
  const pts = cleanSeries(series);
  const latest = pts[pts.length - 1];
  const low = lowestInWindow(pts, days);
  const first = pts[0];
  const change = percentChange(first.price, latest.price);
  const aboveLow = percentChange(low.price, latest.price);

  let signal, reason;
  if (latest.price <= low.price) {
    signal = "buy";
    reason = `Latest price is the ${days}-day low.`;
  } else if (aboveLow !== null && aboveLow <= 3) {
    signal = "buy";
    reason = `Latest price is within 3% of the ${days}-day low.`;
  } else if (change !== null && change <= -10) {
    signal = "consider";
    reason = "Price has fallen more than 10% over the tracked period but is not near its low.";
  } else if (change !== null && change >= 10) {
    signal = "wait";
    reason = "Price has risen more than 10% over the tracked period; waiting may help if you can.";
  } else {
    signal = "neutral";
    reason = "Price is broadly flat versus its recent history.";
  }
  return { signal, reason, latest: latest.price, windowLow: low.price, changePercent: change, aboveLowPercent: aboveLow };
}

/** Price per GB for SSD/RAM. capacityGB must be > 0. */
export function pricePerGB(price, capacityGB) {
  const p = Number(price), c = Number(capacityGB);
  if (!Number.isFinite(p) || p < 0) throw new TypeError("price must be a non-negative number");
  if (!Number.isFinite(c) || c <= 0) throw new TypeError("capacityGB must be > 0");
  return p / c;
}

/** Rank offers by price per GB, cheapest first. Offers: {name, price, capacityGB}. */
export function rankByPricePerGB(offers) {
  if (!Array.isArray(offers)) throw new TypeError("offers must be an array");
  return offers
    .map((o) => ({ ...o, perGB: pricePerGB(o.price, o.capacityGB) }))
    .sort((a, b) => a.perGB - b.perGB);
}

/** Format a price with Intl.NumberFormat. Default BDT, no decimals. */
export function formatPrice(amount, { currency = "BDT", locale = "en-BD", decimals = 0 } = {}) {
  const n = Number(amount);
  if (!Number.isFinite(n)) throw new TypeError("amount must be a number");
  return new Intl.NumberFormat(locale, {
    style: "currency", currency,
    minimumFractionDigits: decimals, maximumFractionDigits: decimals,
  }).format(n);
}

/** Summarise a series: first, latest, change, low, high, average. */
export function summarise(series) {
  const pts = cleanSeries(series);
  const prices = pts.map((p) => p.price);
  const first = pts[0], latest = pts[pts.length - 1];
  return {
    points: pts.length,
    first: { date: first.date, price: first.price },
    latest: { date: latest.date, price: latest.price },
    changePercent: percentChange(first.price, latest.price),
    low: Math.min(...prices),
    high: Math.max(...prices),
    average: prices.reduce((s, p) => s + p, 0) / prices.length,
  };
}
