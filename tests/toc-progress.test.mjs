import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeReadingProgress,
  computeRingDashOffset,
  RING_CIRCUMFERENCE,
} from "../packages/starlight-theme-folio/lib/toc-progress.ts";

describe("computeReadingProgress", () => {
  it("正常区间线性映射并精确到达 0 与 1", () => {
    assert.equal(computeReadingProgress(0, 0, 1000), 0);
    assert.equal(computeReadingProgress(250, 0, 1000), 0.25);
    assert.equal(computeReadingProgress(1000, 0, 1000), 1);
  });

  it("正文起点前与滚过正文末尾都夹在 [0, 1]", () => {
    assert.equal(computeReadingProgress(-500, 100, 1000), 0);
    assert.equal(computeReadingProgress(0, 100, 1000), 0);
    assert.equal(computeReadingProgress(1500, 100, 1000), 1);
    assert.equal(computeReadingProgress(99999, 100, 1000), 1);
  });

  it("正文不足一屏（scrollable <= 0）不除零产生 NaN", () => {
    assert.equal(computeReadingProgress(50, 100, 0), 0);
    assert.equal(computeReadingProgress(100, 100, 0), 1);
    assert.equal(computeReadingProgress(200, 100, -20), 1);
    assert.ok(!Number.isNaN(computeReadingProgress(50, 100, 0)));
  });

  it("非法输入不产出 NaN", () => {
    assert.equal(computeReadingProgress(NaN, 0, 100), 0);
    assert.equal(computeReadingProgress(0, NaN, 100), 0);
    assert.equal(computeReadingProgress(10, 0, Infinity), 0);
  });
});

describe("computeRingDashOffset", () => {
  it("0% 为满周长，100% 精确为 0 且不产生 -0", () => {
    const atZero = computeRingDashOffset(0);
    assert.equal(atZero, RING_CIRCUMFERENCE);
    const atFull = computeRingDashOffset(1);
    assert.equal(atFull, 0);
    assert.ok(!Object.is(atFull, -0));
  });

  it("越界进度先夹紧到 [0, 1]，结果始终在 [0, circumference]", () => {
    assert.equal(computeRingDashOffset(-0.2), RING_CIRCUMFERENCE);
    assert.equal(computeRingDashOffset(1.5), 0);
  });

  it("量化到 0.001px，单调不减弧长（dashoffset 单调不增）", () => {
    let prev = computeRingDashOffset(0);
    for (let i = 1; i <= 1000; i++) {
      const cur = computeRingDashOffset(i / 1000);
      assert.ok(cur <= prev, `dashoffset 应随进度单调不增：i=${i} ${cur} > ${prev}`);
      assert.equal(cur, Math.round(cur * 1000) / 1000);
      prev = cur;
    }
  });
});
