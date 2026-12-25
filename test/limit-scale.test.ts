import { test } from "node:test";
import assert from "node:assert/strict";
import { gbScale } from "../src/settings/limitScale";

const GB = 2 ** 30;

test("a limit slider runs in whole steps of gigabytes and ends in no limit", () => {
  const s = gbScale(10, 2000, 10);
  assert.equal(s.max, 2010);
  assert.equal(s.toBytes(100), 100 * GB);
  assert.equal(s.toBytes(s.max), 0);
  assert.equal(s.noLimit(s.max), true);
  assert.equal(s.noLimit(2000), false);
});

test("a saved limit lands on the nearest step, and none sits at the far end", () => {
  const s = gbScale(10, 2000, 10);
  assert.equal(s.toPosition(0), s.max);
  assert.equal(s.toPosition(104 * GB), 100);
  assert.equal(s.toPosition(3 * GB), 10);
  assert.equal(s.toPosition(5000 * GB), 2000);
});
