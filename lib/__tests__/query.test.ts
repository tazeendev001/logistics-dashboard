import { describe, expect, it } from "vitest";
import { countByStatus, filterShipments, matchesSearch } from "@/lib/query";
import { shipments, type Shipment } from "@/lib/shipments";

const ids = (list: Shipment[]) => list.map(item => item.id);

describe("matchesSearch", () => {
  const sample = shipments[0];

  it("matches id, origin, destination and carrier case-insensitively", () => {
    expect(matchesSearch(sample, "demo-1048")).toBe(true);
    expect(matchesSearch(sample, "BRISTOL")).toBe(true);
    expect(matchesSearch(sample, "lond")).toBe(true);
    expect(matchesSearch(sample, "freight a")).toBe(true);
  });

  it("ignores surrounding whitespace and treats blank input as a match", () => {
    expect(matchesSearch(sample, "  bristol ")).toBe(true);
    expect(matchesSearch(sample, "   ")).toBe(true);
  });

  it("rejects text that appears in no searchable field", () => {
    expect(matchesSearch(sample, "Glasgow")).toBe(false);
    expect(matchesSearch(sample, "In transit")).toBe(false);
  });
});

describe("filterShipments", () => {
  it("returns everything for status all with no search", () => {
    expect(filterShipments(shipments, "all", "")).toHaveLength(shipments.length);
  });

  it("narrows by status", () => {
    expect(ids(filterShipments(shipments, "Delayed", ""))).toEqual(["DEMO-1046"]);
    expect(filterShipments(shipments, "Delivered", "").every(item => item.status === "Delivered")).toBe(true);
  });

  it("combines status and search", () => {
    expect(ids(filterShipments(shipments, "In transit", "london"))).toEqual(["DEMO-1048", "DEMO-1043"]);
    expect(filterShipments(shipments, "Delivered", "london")).toEqual([]);
  });

  it("does not mutate the source list", () => {
    const before = ids([...shipments]);
    filterShipments(shipments, "Delayed", "x");
    expect(ids([...shipments])).toEqual(before);
  });
});

describe("countByStatus", () => {
  it("counts every status, including zeroes", () => {
    expect(countByStatus(shipments)).toEqual({ "In transit": 3, Delayed: 1, Delivered: 2 });
    expect(countByStatus([])).toEqual({ "In transit": 0, Delayed: 0, Delivered: 0 });
  });
});
