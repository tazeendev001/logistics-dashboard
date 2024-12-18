import { describe, expect, it } from "vitest";
import { shipments } from "@/lib/shipments";
import { summarize } from "@/lib/stats";

describe("summarize", () => {
  it("summarises the full sample", () => {
    const summary = summarize(shipments);
    expect(summary.total).toBe(12);
    expect(summary.counts).toEqual({ "In transit": 6, Delayed: 2, Delivered: 4 });
    expect(summary.openProgress).toBe(50);
    expect(summary.delayedWithoutEta).toBe(1);
    expect(summary.nextArrival?.id).toBe("DEMO-1051");
  });

  it("handles a view with only delivered shipments", () => {
    const summary = summarize(shipments.filter(item => item.status === "Delivered"));
    expect(summary.openProgress).toBeNull();
    expect(summary.nextArrival).toBeNull();
    expect(summary.delayedWithoutEta).toBe(0);
  });

  it("handles an empty view", () => {
    expect(summarize([])).toEqual({
      total: 0,
      counts: { "In transit": 0, Delayed: 0, Delivered: 0 },
      openProgress: null,
      delayedWithoutEta: 0,
      nextArrival: null,
    });
  });
});
