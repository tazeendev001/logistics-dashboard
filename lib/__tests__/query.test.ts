import { describe, expect, it } from "vitest";
import {
  DEFAULT_QUERY,
  applyQuery,
  countByStatus,
  filterShipments,
  matchesSearch,
  parseQuery,
  serializeQuery,
  sortShipments,
} from "@/lib/query";
import { shipments, type Shipment } from "@/lib/shipments";

const ids = (list: Shipment[]) => list.map(item => item.id);

describe("matchesSearch", () => {
  const sample = shipments.find(item => item.id === "DEMO-1048")!;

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
    expect(ids(filterShipments(shipments, "Delayed", ""))).toEqual(["DEMO-1050", "DEMO-1046"]);
    expect(filterShipments(shipments, "Delivered", "").every(item => item.status === "Delivered")).toBe(true);
  });

  it("combines status and search", () => {
    expect(ids(filterShipments(shipments, "In transit", "london"))).toEqual(["DEMO-1048", "DEMO-1043", "DEMO-1041"]);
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
    expect(countByStatus(shipments)).toEqual({ "In transit": 6, Delayed: 2, Delivered: 4 });
    expect(countByStatus([])).toEqual({ "In transit": 0, Delayed: 0, Delivered: 0 });
  });
});

describe("sortShipments", () => {
  it("orders by arrival and always puts a missing ETA last", () => {
    const asc = ids(sortShipments(shipments, "eta", "asc"));
    expect(asc.slice(0, 2)).toEqual(["DEMO-1042", "DEMO-1049"]);
    expect(asc.at(-1)).toBe("DEMO-1046");
    const desc = ids(sortShipments(shipments, "eta", "desc"));
    expect(desc[0]).toBe("DEMO-1050");
    expect(desc.at(-1)).toBe("DEMO-1046");
  });

  it("ranks status by urgency and breaks ties by shipment ID", () => {
    expect(ids(sortShipments(shipments, "status", "asc")).slice(0, 3)).toEqual(["DEMO-1046", "DEMO-1050", "DEMO-1041"]);
    expect(ids(sortShipments(shipments, "status", "desc")).slice(0, 2)).toEqual(["DEMO-1042", "DEMO-1044"]);
  });

  it("sorts by progress, route and id", () => {
    expect(sortShipments(shipments, "progress", "asc")[0].id).toBe("DEMO-1052");
    expect(sortShipments(shipments, "route", "asc")[0].origin).toBe("Birmingham");
    expect(ids(sortShipments(shipments, "id", "desc"))[0]).toBe("DEMO-1052");
  });

  it("returns a new array", () => {
    const sorted = sortShipments(shipments, "id", "asc");
    expect(sorted).not.toBe(shipments);
    expect(shipments[0].id).toBe("DEMO-1052");
  });
});

describe("URL query", () => {
  it("parses known values", () => {
    const params = new URLSearchParams("q=leeds&status=in-transit&sort=progress&dir=desc");
    expect(parseQuery(params)).toEqual({ q: "leeds", status: "In transit", sort: "progress", dir: "desc" });
  });

  it("falls back to defaults for missing or unknown values", () => {
    expect(parseQuery(new URLSearchParams())).toEqual(DEFAULT_QUERY);
    expect(parseQuery(new URLSearchParams("status=lost&sort=weight&dir=sideways"))).toEqual(DEFAULT_QUERY);
  });

  it("omits defaults and trims search when serializing", () => {
    expect(serializeQuery(DEFAULT_QUERY)).toBe("");
    expect(serializeQuery({ q: "  south ", status: "Delayed", sort: "eta", dir: "desc" })).toBe("q=south&status=delayed&dir=desc");
  });

  it("round-trips through the URL", () => {
    const query = { q: "freight b", status: "Delivered", sort: "route", dir: "asc" } as const;
    expect(parseQuery(new URLSearchParams(serializeQuery(query)))).toEqual(query);
  });

  it("applies filter and sort together", () => {
    expect(ids(applyQuery(shipments, { q: "london", status: "all", sort: "progress", dir: "desc" }))).toEqual([
      "DEMO-1048",
      "DEMO-1041",
      "DEMO-1046",
      "DEMO-1043",
    ]);
  });
});
