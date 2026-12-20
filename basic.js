import { buyWaitSignal, rankByPricePerGB, formatPrice, summarise } from "../src/index.js";

// Example data only — bring your own price history.
const ramHistory = [
  { date: "2026-09-21", price: 10700 },
  { date: "2026-11-01", price: 9500 },
  { date: "2026-12-19", price: 7999 },
];

console.log("RAM summary:", summarise(ramHistory));
console.log("Signal:", buyWaitSignal(ramHistory));
console.log("Latest:", formatPrice(7999));

console.log("SSD value ranking:", rankByPricePerGB([
  { name: "512GB NVMe", price: 6000, capacityGB: 512 },
  { name: "1TB NVMe", price: 9500, capacityGB: 1000 },
  { name: "2TB NVMe", price: 17500, capacityGB: 2000 },
]));
