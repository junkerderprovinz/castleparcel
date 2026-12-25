import { test } from "node:test";
import assert from "node:assert/strict";
import { allowedExpiryOptions, clampExpiry, EXPIRY_OPTIONS, tighterCap } from "../lib/expiry";

const values = (max: string) => allowedExpiryOptions(max).map((o) => o.value);

test("no cap (empty / never / invalid) offers every option", () => {
  assert.deepEqual(values(""), EXPIRY_OPTIONS.map((o) => o.value));
  assert.deepEqual(values("never"), EXPIRY_OPTIONS.map((o) => o.value));
  assert.deepEqual(values("13d"), EXPIRY_OPTIONS.map((o) => o.value));
});

test("a finite cap cuts the list after the cap (and drops 'never')", () => {
  assert.deepEqual(values("1d"), ["1h", "6h", "1d"]);
  assert.deepEqual(values("30d"), ["1h", "6h", "1d", "7d", "30d"]);
  assert.deepEqual(values("1h"), ["1h"]);
});

test("clampExpiry keeps allowed values and clamps the rest to the cap", () => {
  assert.equal(clampExpiry("6h", "1d"), "6h");
  assert.equal(clampExpiry("30d", "1d"), "1d");
  assert.equal(clampExpiry("never", "7d"), "7d");
  assert.equal(clampExpiry("never", ""), "never");
  assert.equal(clampExpiry("bogus", "1d"), "1d");
  assert.equal(clampExpiry("bogus", ""), "30d"); // the longest finite option
});

test("the tighter of two caps wins, and an empty one sets none", () => {
  assert.equal(tighterCap("30d", "7d"), "7d");
  assert.equal(tighterCap("1d", "7d"), "1d");
  assert.equal(tighterCap("", "7d"), "7d");
  assert.equal(tighterCap("never", "1h"), "1h");
  assert.equal(tighterCap("1d", ""), "1d");
});
