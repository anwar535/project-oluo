import { test } from "node:test";
import assert from "node:assert/strict";
import { contentBounds } from "./plan-upload";

test("crops content below threshold 245 with 24px padding", () => {
  const pixels = new Uint8ClampedArray(100 * 100 * 4).fill(255);
  const index = (50 * 100 + 50) * 4;
  pixels[index] = 244;
  assert.deepEqual(contentBounds(pixels, 100, 100), { x: 26, y: 26, width: 49, height: 49 });
});
test("retains a white page and ignores pixels at threshold 245", () => {
  const pixels = new Uint8ClampedArray(100 * 100 * 4).fill(255);
  pixels[(50 * 100 + 50) * 4] = 245;
  assert.deepEqual(contentBounds(pixels, 100, 100), { x: 0, y: 0, width: 100, height: 100 });
});
test("clips crop padding to the image edges", () => {
  const pixels = new Uint8ClampedArray(50 * 50 * 4).fill(255);
  pixels[0] = 0;
  assert.deepEqual(contentBounds(pixels, 50, 50), { x: 0, y: 0, width: 25, height: 25 });
});