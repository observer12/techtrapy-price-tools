import { test } from "node:test";
import assert from "node:assert/strict";
import {
  percentChange, lowestInWindow, isWindowLow, buyWaitSignal,
  pricePerGB, rankByPricePerGB, formatPrice, summarise,
} from "../src/index.js";

const ram = [
  { date: "2026-09-21", price: 10700 },
  { date: "2026-11-01", price: 9500 },
  { date: "2026-12-19", price: 7999 },
];

test("percentChange", () => {
  assert.equal(Math.round(percentChange(10700, 7999)), -25);
  assert.equal(percentChange(0, 100), null);
  assert.throws(() => percentChange("x", 1), TypeError);
});

test("lowestInWindow and isWindowLow", () => {
  assert.equal(lowestInWindow(ram, 90).price, 7999);
  assert.equal(isWindowLow(ram, 90), true);
  assert.equal(lowestInWindow(ram, 10).points, 1);
});

test("buyWaitSignal: falling to low = buy", () => {
  const r = buyWaitSignal(ram);
  assert.equal(r.signal, "buy");
  assert.equal(r.latest, 7999);
});

test("buyWaitSignal: sharp rise = wait", () => {
  const r = buyWaitSignal([
    { date: "2026-10-01", price: 100 },
    { date: "2026-12-01", price: 130 },
  ]);
  assert.equal(r.signal, "wait");
});

test("buyWaitSignal: flat = neutral", () => {
  const r = buyWaitSignal([
    { date: "2026-10-01", price: 100 },
    { date: "2026-11-01", price: 98 },
    { date: "2026-12-01", price: 101 },
  ]);
  assert.equal(r.signal, "neutral");
});

test("pricePerGB and ranking", () => {
  assert.equal(pricePerGB(8000, 1000), 8);
  assert.throws(() => pricePerGB(8000, 0), TypeError);
  const ranked = rankByPricePerGB([
    { name: "512GB SSD", price: 6000, capacityGB: 512 },
    { name: "1TB SSD", price: 9500, capacityGB: 1000 },
  ]);
  assert.equal(ranked[0].name, "1TB SSD");
});

test("formatPrice", () => {
  assert.match(formatPrice(7999), /7,999/);
  assert.match(formatPrice(499, { currency: "USD", locale: "en-US" }), /\$499/);
});

test("summarise", () => {
  const s = summarise(ram);
  assert.equal(s.points, 3);
  assert.equal(s.low, 7999);
  assert.equal(s.high, 10700);
  assert.equal(Math.round(s.changePercent), -25);
});

test("invalid series throws", () => {
  assert.throws(() => summarise([]), TypeError);
  assert.throws(() => summarise([{ date: "nope", price: 1 }]), TypeError);
  assert.throws(() => summarise([{ date: "2026-01-01", price: -5 }]), TypeError);
});
