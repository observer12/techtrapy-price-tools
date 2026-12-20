# techtrapy-price-tools

Zero-dependency JavaScript library for **PC component price history analysis**:
price change %, 90-day low, an explainable buy/wait signal, and price-per-GB
ranking for SSD/RAM. Built by [Techtrapy](https://pc-graph.techtrapy.com),
where PC prices are checked daily across 7 countries.

No network calls, no scraping, no tracking. You bring your own price history;
this library does the maths, clearly and testably.

## Install

```sh
npm install techtrapy-price-tools
```

Or copy `src/index.js` — it has no dependencies (Node 18+ / any modern browser).

## Quick start

```js
import { buyWaitSignal, rankByPricePerGB, formatPrice } from "techtrapy-price-tools";

const ramHistory = [
  { date: "2026-09-21", price: 10700 },
  { date: "2026-11-01", price: 9500 },
  { date: "2026-12-19", price: 7999 },
];

buyWaitSignal(ramHistory);
// { signal: "buy", reason: "Latest price is the 90-day low.", latest: 7999, ... }

rankByPricePerGB([
  { name: "512GB NVMe", price: 6000, capacityGB: 512 },
  { name: "1TB NVMe", price: 9500, capacityGB: 1000 },
]);
// cheapest per GB first

formatPrice(7999); // ৳7,999 (BDT default; any currency supported)
```

Run the example: `npm run example`. Run tests: `npm test`.

## API

| Function | What it does |
|---|---|
| `percentChange(from, to)` | % change; `null` when `from` is 0 |
| `lowestInWindow(series, days=90)` | Lowest price in the last N days |
| `isWindowLow(series, days=90)` | Is the latest price the window low? |
| `buyWaitSignal(series, {days})` | `buy` / `consider` / `neutral` / `wait` with a plain reason |
| `pricePerGB(price, capacityGB)` | Value metric for SSD/RAM |
| `rankByPricePerGB(offers)` | Offers sorted cheapest per GB first |
| `formatPrice(amount, opts)` | Currency formatting via `Intl.NumberFormat` |
| `summarise(series)` | First, latest, change, low, high, average |

A *series* is `[{date: "YYYY-MM-DD", price: number}, ...]` in any single currency.

## Honest limits

The buy/wait signal only describes where today's price sits versus its own
recent history. It is not financial advice and cannot predict future prices.
Always confirm the final price at the shop before paying.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security reports: [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
